package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Resumen total de ventas históricas")
public class SalesSummaryDTO {
    @Schema(description = "Total cursos vendidos", example = "1200")
    private Long totalSalesCount;

    @Schema(description = "Ingresos totales históricos", example = "25000.50")
    private Double totalAmount;
}