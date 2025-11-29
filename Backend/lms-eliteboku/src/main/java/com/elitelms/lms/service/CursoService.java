package com.elitelms.lms.service;
import com.elitelms.lms.dto.*;
import org.springframework.data.domain.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface CursoService {
    CursoDTO createCourse(CreateCursoDTO dto);
    CursoDTO updateCourse(Long courseId, UpdateCursoDTO dto);
    CursoDTO updateCourseThumbnail(Long courseId, MultipartFile file);
    void deleteCourse(Long courseId);
    CursoDTO getCourse(Long courseId);
    Page<CursoDTO> listCourses(Pageable pageable, String search, String category);
    Page<CourseListDto> listCoursesAdmin(String search, Pageable pageable);
    CursoDTO publishCourse(Long courseId, Long userId);
    LecturaDTO addLecture(Long courseId, CreateLectureDTO lectureDto);
    LecturaDTO getLecturaById(Long courseId, Long lectureId);
    LecturaDTO updateLecture(Long courseId, Long lectureId, UpdateLectureDTO dto, MultipartFile video) throws Exception;
    void removeLecture(Long courseId, Long lectureId) throws Exception;
    List<LecturaListDTO> listLectures(Long courseId);
}
