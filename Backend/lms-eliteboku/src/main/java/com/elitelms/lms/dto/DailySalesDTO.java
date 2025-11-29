package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Reporte de ventas diarias")
public class DailySalesDTO {

    @Schema(description = "Fecha de venta", example = "2023-11-26")
    private LocalDate day;

    @Schema(description = "Cantidad de cursos vendidos", example = "5")
    private Long count;

    @Schema(description = "Total recaudado ese día", example = "150.00")
    private Double total;

    public DailySalesDTO(java.sql.Date d, Long count, Double total) {
        this.day = d.toLocalDate();
        this.count = count;
        this.total = total;
    }
}