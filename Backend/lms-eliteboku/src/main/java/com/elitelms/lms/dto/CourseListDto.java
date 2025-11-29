package com.elitelms.lms.dto;

import com.elitelms.lms.model.Enum.CourseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Resumen ligero de curso para listados administrativos")
public class CourseListDto {
    @Schema(description = "ID del curso", example = "10")
    private Long id;

    @Schema(description = "Título del curso", example = "Mastering Docker: From Beginner to Pro")
    private String title;

    @Schema(description = "Subtítulo corto", example = "Aprende contenedores desde cero")
    private String subtitle;

    @Schema(description = "URL completa de la imagen", example = "http://localhost:8080/files/docker-thumb.jpg")
    private String thumbnailUrl;

    @Schema(description = "Precio actual", example = "19.99")
    private Double price;

    @Schema(description = "Estado actual", example = "PUBLISHED")
    private CourseStatus status;
}