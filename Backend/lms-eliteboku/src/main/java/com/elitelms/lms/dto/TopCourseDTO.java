package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Curso más vendido")
public class TopCourseDTO {
    @Schema(example = "1")
    private Long cursoId;

    @Schema(example = "Python para Data Science")
    private String title;

    @Schema(description = "Cantidad vendida", example = "500")
    private Long count;

    @Schema(description = "Total generado por este curso", example = "5000.00")
    private Double totalAmount;
}