package com.elitelms.lms.repository;

import com.elitelms.lms.model.Inscripcion;
import com.elitelms.lms.model.Curso;
import com.elitelms.lms.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface InscripcionRepository extends JpaRepository<Inscripcion, Long> {
    Optional<Inscripcion> findByUsuarioIdAndCursoId(Long usuarioId, Long cursoId);

    List<Inscripcion> findByUsuarioId(Long usuarioId);

    long countByCursoId(Long cursoId);

    // opcional: borrar inscripciones por curso
    void deleteByCursoId(Long cursoId);
}