package com.elitelms.lms.repository;

import com.elitelms.lms.model.Curso;
import com.elitelms.lms.model.Enum.CourseStatus;
import com.elitelms.lms.repository.projection.CourseListProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CursoRepository extends JpaRepository<Curso, Long>, JpaSpecificationExecutor<Curso> {
    Page<Curso> findByCategory(String category, Pageable pageable);
    Page<Curso> findByStatus(CourseStatus status, Pageable pageable);
    boolean existsByTitle(String title);
    Page<CourseListProjection> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    Page<CourseListProjection> findAllBy(Pageable pageable);
    @Query("select c from Curso c left join fetch c.lectures l where c.id = :id")
    Optional<Curso> findByIdWithLectures(@Param("id") Long id);
}
