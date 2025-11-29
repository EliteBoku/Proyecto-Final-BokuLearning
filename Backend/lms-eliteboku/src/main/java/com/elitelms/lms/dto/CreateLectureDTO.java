package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import jakarta.validation.constraints.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Datos para crear una lección vacía")
public class CreateLectureDTO {

    @Schema(description = "Título de la lección", example = "Instalación del entorno")
    @NotBlank
    private String title;
}