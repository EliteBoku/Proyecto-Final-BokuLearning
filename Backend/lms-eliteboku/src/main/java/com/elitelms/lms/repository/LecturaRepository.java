package com.elitelms.lms.repository;

import com.elitelms.lms.model.Lectura;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LecturaRepository extends JpaRepository<Lectura, Long> {
    //Opciona para encontrar lectura por cuusoid
    Optional<Lectura> findByIdAndCursoId(Long id, Long cursoId);
}
