package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import jakarta.validation.constraints.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Datos para editar información básica de lección")
public class UpdateLectureDTO {
    @Schema(example = "Nuevo título de la lección")
    @NotBlank
    private String title;

    @Schema(description = "Cambiar si es gratis", example = "false")
    private Boolean isFree;
}