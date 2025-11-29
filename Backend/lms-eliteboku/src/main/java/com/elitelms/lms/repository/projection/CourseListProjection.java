package com.elitelms.lms.repository.projection;
import com.elitelms.lms.model.Enum.CourseStatus;
public interface CourseListProjection {
        Long getId();
        String getTitle();
        String getSubtitle();
        String getThumbnailPath(); // coincide con la propiedad de la entidad Curso
        Double getPrice();         // Si en la entidad price es Double
        CourseStatus getStatus();
}
