package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import jakarta.validation.constraints.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Item de lección para listas")
public class LecturaListDTO {

    @Schema(example = "101")
    private Long id;

    @Schema(description = "Posición en el curso", example = "1")
    private int number;

    @Schema(example = "Introducción")
    @NotBlank
    private String title;

    @Schema(description = "Título formateado", example = "Lección 1 - Introducción")
    private String displayTitle;
}