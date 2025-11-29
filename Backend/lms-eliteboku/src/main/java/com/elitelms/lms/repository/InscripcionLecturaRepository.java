package com.elitelms.lms.repository;

import com.elitelms.lms.model.InscripcionLectura;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InscripcionLecturaRepository extends JpaRepository<InscripcionLectura, Long> {
    List<InscripcionLectura> findByInscripcionId(Long inscripcionId);
    Optional<InscripcionLectura> findByInscripcionIdAndLectureId(Long inscripcionId, Long lectureId);
    void deleteByInscripcionId(Long inscripcionId);
}
