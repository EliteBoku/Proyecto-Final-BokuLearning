package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import jakarta.validation.constraints.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Datos requeridos para crear un borrador de curso")
public class CreateCursoDTO {

    @Schema(description = "Título del curso", example = "Introducción a React Native")
    @NotBlank(message = "El título es obligatorio")
    @Size(max = 250)
    private String title;

    @Schema(description = "Categoría principal", example = "Desarrollo Móvil")
    @NotBlank(message = "La categoría es obligatoria")
    @Size(max = 100)
    private String category;
}