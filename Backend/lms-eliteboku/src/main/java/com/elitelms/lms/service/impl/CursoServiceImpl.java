// src/main/java/com/elitelms/lms/service/impl/CursoServiceImpl.java
package com.elitelms.lms.service.impl;

import com.elitelms.lms.dto.*;
import com.elitelms.lms.exception.ResourceNotFoundException;
import com.elitelms.lms.model.*;
import com.elitelms.lms.model.Enum.CourseStatus;
import com.elitelms.lms.model.Enum.EstadoInscripcion;
import com.elitelms.lms.repository.*;
import com.elitelms.lms.repository.projection.CourseListProjection;
import com.elitelms.lms.service.CursoService;
import com.elitelms.lms.service.FileStorageService;
import com.elitelms.lms.service.FileStorageServiceVideo;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import org.springframework.data.jpa.domain.Specification;

import java.io.IOException;
import java.time.OffsetDateTime;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.data.domain.*;

@Service
@Transactional
public class CursoServiceImpl implements CursoService {

    private final CursoRepository courseRepository;
    private final LecturaRepository lectureRepository;
    private final FileStorageService fileStorageService;
    private final FileStorageServiceVideo fileStorageServiceVideo;
    private final UsuarioRepository usuarioRepository;
    private final CursoRepository cursoRepository;
    private InscripcionRepository inscripcionRepository;

    public CursoServiceImpl(CursoRepository courseRepository,
                            LecturaRepository lectureRepository,
                            FileStorageService fileStorageService,
                            FileStorageServiceVideo fileStorageServiceVideo,
                            UsuarioRepository usuarioRepository,
                            InscripcionRepository inscripcionRepository, CursoRepository cursoRepository) {
        this.courseRepository = courseRepository;
        this.lectureRepository = lectureRepository;
        this.fileStorageService = fileStorageService;
        this.usuarioRepository = usuarioRepository;
        this.fileStorageServiceVideo = fileStorageServiceVideo;
        this.inscripcionRepository = inscripcionRepository;
        this.cursoRepository = cursoRepository;
    }

    @Override
    public CursoDTO createCourse(CreateCursoDTO dto) {
        if(cursoRepository.existsByTitle(dto.getTitle())) {
            throw  new RuntimeException("El titulo del curso ya existe, por favor ingrese otro");
        }
        Curso c = Curso.builder()
                .title(dto.getTitle().trim())
                .category(dto.getCategory() == null ? null : dto.getCategory().trim())
                .status(CourseStatus.DRAFT)
                .createdAt(OffsetDateTime.now())
                .build();

        Curso saved = courseRepository.save(c);
        return toDto(saved);
    }

    @Override
    public CursoDTO updateCourse(Long courseId, UpdateCursoDTO dto) {
        Curso c = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        c.setTitle(dto.getTitle().trim());
        c.setSubtitle(dto.getSubtitle() == null ? null : dto.getSubtitle().trim());
        c.setDescription(dto.getDescription() == null ? null : dto.getDescription().trim());
        c.setCategory(dto.getCategory() == null ? null : dto.getCategory().trim());
        c.setCourseLevel(dto.getCourseLevel() == null ? null : dto.getCourseLevel().trim());
        c.setPrice(dto.getPrice());
        // No tocamos thumbnailPath aquí (se maneja en updateCourseThumbnail)
        if (dto.getStatus() != null) {
            c.setStatus(dto.getStatus());
        }
        c.setUpdatedAt(java.time.OffsetDateTime.now());
        Curso saved = courseRepository.save(c);
        return toDto(saved);
    }

    @Override
    public void deleteCourse(Long courseId) {
        Curso c = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        courseRepository.delete(c);
    }

    @Override
    @Transactional(readOnly = true)
    public CursoDTO getCourse(Long courseId) {
        Curso c = courseRepository.findByIdWithLectures(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        return toDto(c);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CursoDTO> listCourses(Pageable pageable, String search, String category) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean canViewAll = false;

        if(auth != null && auth.isAuthenticated()) {
            canViewAll = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_INSTRUCTOR"));
        }

        Specification<Curso> spec = null;

        if(!canViewAll) {
            spec = (root, query, cb) -> cb.equal(root.get("status"), "PUBLISHED");
        }

        // añadir spec de categoría si aplica
        if (category != null && !category.isBlank()) {
            Specification<Curso> catSpec = CursoSpecifications.hasCategory(category);
            spec = (spec == null) ? catSpec : spec.and(catSpec);
        }

        // añadir spec de búsqueda si aplica
        if (search != null && !search.isBlank()) {
            Specification<Curso> textSpec = CursoSpecifications.textInTitleOrSubtitleOrInstructor(search);
            spec = (spec == null) ? textSpec : spec.and(textSpec);
        }

        // si no hay filtros, usar findAll(pageable) para evitar pasar null
        if (spec == null) {
            return courseRepository.findAll(pageable).map(this::toDto);
        }

        return courseRepository.findAll(spec, pageable).map(this::toDto);
    }



    @Override
    public Page<CourseListDto> listCoursesAdmin(String search, Pageable pageable) {
        Page<CourseListProjection> page;
        if (search == null || search.trim().isEmpty()) {
            page = courseRepository.findAllBy(pageable);
        } else {
            page = courseRepository.findByTitleContainingIgnoreCase(search.trim(), pageable);
        }

        return page.map(p -> new CourseListDto(
                p.getId(),
                p.getTitle(),
                p.getSubtitle(),
                buildThumbnailUrl(p.getThumbnailPath()),
                p.getPrice() == null ? 299.0 : p.getPrice(),
                p.getStatus()
        ));
    }

    private String buildThumbnailUrl(String path) {
        if (path == null || path.isBlank()) return null;
        String trimmed = path.trim();
        if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
            return trimmed;
        }
        return ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/files/")
                .path(trimmed)
                .toUriString();
    }

    @Transactional
    public CursoDTO publishCourse(Long courseId, Long userId) {
        Curso c = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        Usuario u = usuarioRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // marcar como publicado
        c.setStatus(CourseStatus.PUBLISHED);
        c.setUpdatedAt(OffsetDateTime.now());

        // registrar quien publicó
        c.setPublishedBy(u);
        c.setPublishedAt(OffsetDateTime.now());

        // añadir al publicador como instructor (helper evita duplicados)
        c.addInstructor(u);

        Curso saved = courseRepository.save(c);

        // --- AUTO-INSCRIPCIONES ---
        // 1) Inscribir al publicador como estudiante (si no lo está)
        Optional<Inscripcion> maybePublisherIns = inscripcionRepository
                .findByUsuarioIdAndCursoId(u.getId(), saved.getId());

        if (maybePublisherIns.isEmpty()) {
            Inscripcion insPub = Inscripcion.builder()
                    .usuario(u)
                    .curso(saved)
                    .precioPagado(saved.getPrice() == null ? 0.0 : saved.getPrice())
                    .estado(EstadoInscripcion.PAID)
                    .progreso(0)
                    .fechaCompra(OffsetDateTime.now())
                    .createdAt(OffsetDateTime.now())
                    .build();
            inscripcionRepository.save(insPub);
        }

        // 2) Inscribir a todos los administradores (si se desea)
        List<Usuario> admins = usuarioRepository.findByRoleName("ROLE_ADMIN");
        if (admins != null && !admins.isEmpty()) {
            for (Usuario admin : admins) {
                // evita pasar entidades "no gestionadas": usamos IDs
                Optional<Inscripcion> maybe = inscripcionRepository
                        .findByUsuarioIdAndCursoId(admin.getId(), saved.getId());
                if (maybe.isEmpty()) {
                    Inscripcion insAdmin = Inscripcion.builder()
                            .usuario(admin)
                            .curso(saved)
                            .precioPagado(0.0)
                            .estado(EstadoInscripcion.PAID)
                            .progreso(0)
                            .fechaCompra(OffsetDateTime.now())
                            .createdAt(OffsetDateTime.now())
                            .build();
                    inscripcionRepository.save(insAdmin);
                }
            }
        }
        // --------------------------

        return toDto(saved);
    }



    @Override
    public LecturaDTO addLecture(Long courseId, CreateLectureDTO lectureDto) {
        Curso c = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        // Si tu builder soporta course:
        Lectura lec = Lectura.builder()
                .title(lectureDto.getTitle())
                .curso(c)           // <- asigna el curso en el dueño de la relación
                .build();

        Lectura saved = lectureRepository.save(lec);

        // Mantén el lado inverso consistente (opcional si no necesitas que la colección esté actualizada en memoria)
        c.getLectures().add(saved);
        // No es estrictamente necesario hacer courseRepository.save(c) si la relación se guarda por el owner y la transacción está abierta.
        // Si quieres asegurarlo, puedes quitar el comentario:
        // courseRepository.save(c);

        return toLectureDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public LecturaDTO getLecturaById(Long courseId, Long lectureId) {
        // 1. Buscar la lectura
        Lectura lectura = lectureRepository.findById(lectureId)
                .orElseThrow(() -> new ResourceNotFoundException("Lectura no encontrada con id: " + lectureId));

        // 2. Verificar que pertenece al curso indicado (Seguridad)
        if (!lectura.getCurso().getId().equals(courseId)) {
            throw new RuntimeException("La lectura no pertenece al curso indicado.");
        }

        // 3. Convertir a DTO (puedes usar un Mapper si tienes, o hacerlo manual)
        return toLectureDto(lectura);
    }

    @Override
    @Transactional
    public LecturaDTO updateLecture(Long courseId, Long lectureId, UpdateLectureDTO dto, MultipartFile video) throws Exception {
        Lectura lec = lectureRepository.findById(lectureId)
                .orElseThrow(() -> new RuntimeException("Lecture not found"));

        if (!lec.getCurso().getId().equals(courseId)) {
            throw new RuntimeException("Lecture does not belong to course");
        }

        lec.setTitle(dto.getTitle());
        lec.setFree(dto.getIsFree() != null ? dto.getIsFree() : false);

        if (video != null && !video.isEmpty()) {
            // borrar anterior video si existía
            if (lec.getVideoPath() != null) {
                try { fileStorageServiceVideo.delete(lec.getVideoPath()); } catch (Exception ignored) {}
            }
            // guardar archivo y persistir en videoPath
            String storedRelPath = fileStorageServiceVideo.storeFile(video, "lectures/" + courseId);
            lec.setVideoPath(storedRelPath);
            lec.setVideoName(video.getOriginalFilename());
            lec.setVideoContentType(video.getContentType());
            lec.setVideoSize(video.getSize());
        }

        Lectura saved = lectureRepository.save(lec);

        return LecturaDTO.builder()
                .id(saved.getId())
                .title(saved.getTitle())
                .videoPath(saved.getVideoPath())
                .videoUrl(saved.getVideoPath() != null
                        ? ServletUriComponentsBuilder.fromCurrentContextPath().path("/files/").path(saved.getVideoPath()).toUriString()
                        : null)
                .isFree(saved.isFree())
                .thumbnailUrl(saved.getThumbnailPath() != null
                        ? ServletUriComponentsBuilder.fromCurrentContextPath().path("/files/").path(saved.getThumbnailPath()).toUriString()
                        : "/mnt/data/e88c611f-a612-4010-ac6b-561c255e9cf7.jpg")
                .build();
    }


    @Override
    public void removeLecture(Long courseId, Long lectureId) throws Exception {
        Lectura lec = lectureRepository.findById(lectureId)
                .orElseThrow(() -> new RuntimeException("Lecture not found"));

        // validar pertenencia al curso si aplica...

        if (lec.getVideoPath() != null) {
            fileStorageServiceVideo.delete(lec.getVideoPath());
        }
        lectureRepository.delete(lec);
    }


    @Override
    public CursoDTO updateCourseThumbnail(Long courseId, MultipartFile file) {
        Curso c = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        if (file == null || file.isEmpty()) {
            throw new RuntimeException("No file provided");
        }

        try {
            String filename = fileStorageService.store(file);
            c.setThumbnailPath(filename);
            c.setUpdatedAt(OffsetDateTime.now());
            Curso saved = courseRepository.save(c);
            return toDto(saved);
        } catch (IOException ex) {
            throw new RuntimeException("Failed to store file: " + ex.getMessage(), ex);
        }
    }

    @Override
    public List<LecturaListDTO> listLectures(Long courseId) {
        Curso c = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        List<Lectura> lectures = new ArrayList<>(c.getLectures());
        List<LecturaListDTO> result = new ArrayList<>();

        for (int i = 0; i < lectures.size(); i++) {
            Lectura l = lectures.get(i);
            result.add(toLecturaListDto(i + 1, l));
        }

        return result;
    }

    private LecturaListDTO toLecturaListDto(int index, Lectura l) {
        return LecturaListDTO.builder()
                .id(l.getId())
                .number(index)
                .title(l.getTitle())
                .displayTitle(String.format("Lectura %d - %s", index, l.getTitle()))
                .build();
    }

    // mappers
    private CursoDTO toDto(Curso c) {
        List<LecturaDTO> lectures = Optional.ofNullable(c.getLectures())
                .orElseGet(Collections::emptyList)
                .stream()
                .map(this::toLectureDto)
                .collect(Collectors.toList());

        // Obtén video principal (por ejemplo, primera lecture que tenga videoPath)
        String courseVideoPath = null;
        String courseVideoUrl = null;
        for (LecturaDTO l : lectures) {
            if (l.getVideoPath() != null && !l.getVideoPath().isBlank()) {
                courseVideoPath = l.getVideoPath();
                courseVideoUrl = l.getVideoUrl();
                break;
            }
        }

        CursoDTO cursoDto = CursoDTO.builder()
                .id(c.getId())
                .title(c.getTitle())
                .subtitle(c.getSubtitle())
                .description(c.getDescription())
                .category(c.getCategory())
                .courseLevel(c.getCourseLevel())
                .price(c.getPrice())
                .thumbnailPath(c.getThumbnailPath())
                .thumbnailUrl(
                        c.getThumbnailPath() != null
                                ? ServletUriComponentsBuilder.fromCurrentContextPath().path("/files/").path(c.getThumbnailPath()).toUriString()
                                : null
                )
                .videoPath(courseVideoPath)   // <-- nuevo
                .videoUrl(courseVideoUrl)     // <-- nuevo
                .status(c.getStatus())
                .lectures(lectures)
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt())
                .build();
        try {
            long cnt = inscripcionRepository.countByCursoId(c.getId());
            cursoDto.setEnrolledCount((int) cnt);
        } catch (Exception ex) {
            // fallback a 0 si algo falla (no romper mapeo)
            cursoDto.setEnrolledCount(0);
        }

        if (c.getPublishedBy() != null) {
            cursoDto.setPublishedByName(c.getPublishedBy().getNombreCompleto());
        }

        return cursoDto;
    }


    private LecturaDTO toLectureDto(Lectura l) {
        return LecturaDTO.builder()
                .id(l.getId())
                .title(l.getTitle())
                .videoPath(l.getVideoPath())
                .videoUrl(l.getVideoPath() != null
                        ? ServletUriComponentsBuilder.fromCurrentContextPath().path("/files/").path(l.getVideoPath()).toUriString()
                        : null)
                .isFree(l.isFree())
                .thumbnailUrl(l.getThumbnailPath() != null
                        ? ServletUriComponentsBuilder.fromCurrentContextPath().path("/files/").path(l.getThumbnailPath()).toUriString()
                        : null)
                .build();
    }

}
