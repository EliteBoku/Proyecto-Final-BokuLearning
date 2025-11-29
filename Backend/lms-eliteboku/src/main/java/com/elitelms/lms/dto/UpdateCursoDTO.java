package com.elitelms.lms.dto;

import com.elitelms.lms.model.Enum.CourseStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Datos para actualizar un curso existente")
public class UpdateCursoDTO {

    @Schema(description = "Nuevo título", example = "Java Avanzado")
    @NotBlank(message = "El título es obligatorio")
    @Size(max = 250)
    private String title;

    @Schema(description = "Nuevo subtítulo", example = "Profundizando en la JVM")
    @Size(max = 500)
    private String subtitle;

    @Schema(description = "Descripción actualizada")
    private String description;

    @Schema(example = "Backend")
    @NotBlank(message = "La categoría es obligatoria")
    @Size(max = 100)
    private String category;

    @Schema(example = "Avanzado")
    @Size(max = 50)
    private String courseLevel;

    @Schema(description = "Precio actualizado", example = "49.99")
    @DecimalMin(value = "0.0", inclusive = true, message = "El precio no puede ser negativo")
    private Double price;

    @Schema(description = "Path de imagen (enviar null si no cambia)", nullable = true)
    @Size(max = 1024)
    private String thumbnailPath;

    @Schema(description = "Cambiar estado (opcional)", example = "ARCHIVED", nullable = true)
    private CourseStatus status;
}