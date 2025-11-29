package com.elitelms.lms.service;

import com.elitelms.lms.dto.InscripcionDTO;

import java.util.List;
import java.util.Optional;

public interface InscripcionService {
    List<InscripcionDTO> listMyEnrollments(Long userId);
    InscripcionDTO enroll(Long courseId, Long userId, Double precioPagado);
    void toggleLectureCompletion(Long inscripcionId, Long lectureId);
    void toggleCompleteAll(Long inscripcionId, boolean setComplete);
}