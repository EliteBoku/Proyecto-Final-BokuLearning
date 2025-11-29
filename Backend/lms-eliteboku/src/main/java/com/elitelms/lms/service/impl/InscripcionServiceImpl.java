package com.elitelms.lms.service.impl;

import com.elitelms.lms.dto.InscripcionDTO;
import com.elitelms.lms.model.*;
import com.elitelms.lms.repository.*;
import com.elitelms.lms.service.InscripcionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class InscripcionServiceImpl implements InscripcionService {

    private final InscripcionRepository inscripcionRepository;
    private final InscripcionLecturaRepository inscripcionLecturaRepository;
    private final UsuarioRepository usuarioRepository;
    private final CursoRepository cursoRepository;
    private final LecturaRepository lecturaRepository;

    public InscripcionServiceImpl(InscripcionRepository inscripcionRepository,
                                  InscripcionLecturaRepository inscripcionLecturaRepository,
                                  UsuarioRepository usuarioRepository,
                                  CursoRepository cursoRepository,
                                  LecturaRepository lecturaRepository) {
        this.inscripcionRepository = inscripcionRepository;
        this.inscripcionLecturaRepository = inscripcionLecturaRepository;
        this.usuarioRepository = usuarioRepository;
        this.cursoRepository = cursoRepository;
        this.lecturaRepository = lecturaRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<InscripcionDTO> listMyEnrollments(Long userId) {
        List<Inscripcion> ins = inscripcionRepository.findByUsuarioId(userId);
        return ins.stream().map(this::toDtoWithCompleted).collect(Collectors.toList());
    }

    @Override
    public InscripcionDTO enroll(Long courseId, Long userId, Double precioPagado) {
        // validar existencia
        Usuario u = usuarioRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Curso c = cursoRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        // si ya existe inscripción, devolverla
        Optional<Inscripcion> exists = inscripcionRepository.findByUsuarioIdAndCursoId(userId, courseId);
        if (exists.isPresent()) {
            return toDtoWithCompleted(exists.get());
        }

        Inscripcion i = Inscripcion.builder()
                .usuario(u)
                .curso(c)
                .fechaCompra(OffsetDateTime.now())
                .precioPagado(precioPagado)
                .estado(com.elitelms.lms.model.Enum.EstadoInscripcion.PAID)
                .progreso(0)
                .build();

        Inscripcion saved = inscripcionRepository.save(i);

        // opcional: crear registros de inscripcion_lectura vacíos no es necesario; se crean al completar
        return toDtoWithCompleted(saved);
    }

    @Override
    public void toggleLectureCompletion(Long inscripcionId, Long lectureId) {
        Inscripcion ins = inscripcionRepository.findById(inscripcionId)
                .orElseThrow(() -> new RuntimeException("Inscripcion not found"));
        Lectura lec = lecturaRepository.findById(lectureId)
                .orElseThrow(() -> new RuntimeException("Lecture not found"));

        // validar pertenencia (la lecture pertenece al curso de la inscripción)
        if (!lec.getCurso().getId().equals(ins.getCurso().getId())) {
            throw new RuntimeException("Lecture does not belong to inscripcion's course");
        }

        Optional<InscripcionLectura> opt = inscripcionLecturaRepository.findByInscripcionIdAndLectureId(inscripcionId, lectureId);
        if (opt.isPresent()) {
            // ya estaba completada -> desmarcar (eliminar registro)
            inscripcionLecturaRepository.delete(opt.get());
        } else {
            // crear registro de completado
            InscripcionLectura il = InscripcionLectura.builder()
                    .inscripcion(ins)
                    .lecture(lec)
                    .completedAt(OffsetDateTime.now())
                    .build();
            inscripcionLecturaRepository.save(il);
        }

        // actualizar progreso (ej: porcentaje o número)
        updateProgreso(inscripcionId);
    }

    @Override
    public void toggleCompleteAll(Long inscripcionId, boolean setComplete) {
        Inscripcion ins = inscripcionRepository.findById(inscripcionId)
                .orElseThrow(() -> new RuntimeException("Inscripcion not found"));

        List<Lectura> lectures = new ArrayList<>(ins.getCurso().getLectures()); // asegúrate fetch sea LAZY/initializado
        if (setComplete) {
            // marcar todas: crear registros para cada lecture que no tenga uno
            for (Lectura lec : lectures) {
                Optional<InscripcionLectura> existing =
                        inscripcionLecturaRepository.findByInscripcionIdAndLectureId(inscripcionId, lec.getId());
                if (existing.isEmpty()) {
                    InscripcionLectura il = InscripcionLectura.builder()
                            .inscripcion(ins)
                            .lecture(lec)
                            .completedAt(OffsetDateTime.now())
                            .build();
                    inscripcionLecturaRepository.save(il);
                }
            }
        } else {
            // desmarcar todas: eliminar registros
            inscripcionLecturaRepository.deleteByInscripcionId(inscripcionId);
        }

        updateProgreso(inscripcionId);
    }

    // helper para calcular y persistir progreso (puedes adaptarlo: % o # lecturas)
    private void updateProgreso(Long inscripcionId) {
        Inscripcion ins = inscripcionRepository.findById(inscripcionId).orElseThrow();
        int total = ins.getCurso().getLectures() == null ? 0 : ins.getCurso().getLectures().size();
        int completed = inscripcionLecturaRepository.findByInscripcionId(inscripcionId).size();
        int progreso = (total == 0) ? 0 : Math.round((completed * 100f) / total);
        ins.setProgreso(progreso);
        inscripcionRepository.save(ins);
    }

    private InscripcionDTO toDtoWithCompleted(Inscripcion ins) {
        List<Long> completedIds = inscripcionLecturaRepository.findByInscripcionId(ins.getId())
                .stream().map(il -> il.getLecture().getId()).collect(Collectors.toList());

        return InscripcionDTO.builder()
                .id(ins.getId())
                .usuarioId(ins.getUsuario().getId())
                .cursoId(ins.getCurso().getId())
                .fechaCompra(ins.getFechaCompra())
                .precioPagado(ins.getPrecioPagado())
                .estado(ins.getEstado().name())
                .progreso(ins.getProgreso())
                .completedLectureIds(completedIds)
                .build();
    }
}
