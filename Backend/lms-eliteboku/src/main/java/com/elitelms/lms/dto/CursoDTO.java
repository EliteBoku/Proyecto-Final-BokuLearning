package com.elitelms.lms.dto;

import com.elitelms.lms.model.Enum.CourseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.OffsetDateTime;
import java.util.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Información completa y detallada de un curso")
public class CursoDTO {
    @Schema(example = "1")
    private Long id;

    @Schema(example = "Curso Profesional de Java")
    private String title;

    @Schema(example = "Domina el backend")
    private String subtitle;

    @Schema(description = "Descripción en texto plano o HTML", example = "Aprenderás Spring Boot...")
    private String description;

    @Schema(example = "Programación")
    private String category;

    @Schema(example = "Intermedio")
    private String courseLevel;

    @Schema(description = "Precio (0.0 para gratis)", example = "29.99")
    private Double price;

    @Schema(description = "Ruta relativa del archivo", example = "xyz-123.jpg")
    private String thumbnailPath;

    @Schema(description = "URL pública completa", example = "http://api.com/files/xyz-123.jpg")
    private String thumbnailUrl;

    @Schema(description = "Ruta relativa del video promo")
    private String videoPath;

    @Schema(description = "URL pública del video promo")
    private String videoUrl;

    @Schema(example = "PUBLISHED")
    private CourseStatus status;

    @Schema(description = "Nombre del instructor creador", example = "Juan Pérez")
    private String publishedByName;

    @Schema(description = "Total de estudiantes inscritos", example = "150")
    private Integer enrolledCount;

    private List<LecturaDTO> lectures;

    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}

