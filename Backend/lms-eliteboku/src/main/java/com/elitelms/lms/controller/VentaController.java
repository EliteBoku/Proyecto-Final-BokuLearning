package com.elitelms.lms.controller;

import com.elitelms.lms.dto.DailySalesDTO;
import com.elitelms.lms.dto.SalesSummaryDTO;
import com.elitelms.lms.dto.TopCourseDTO;
import com.elitelms.lms.dto.VentaDTO;
import com.elitelms.lms.security.UsuarioDetailsImpl;
import com.elitelms.lms.service.VentaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ventas")
@Tag(name = "Ventas y Analítica", description = "Proceso de compra y dashboard de ingresos (Solo Admin/Instructor).")
public class VentaController {

    private final VentaService ventaService;

    public VentaController(VentaService ventaService) {
        this.ventaService = ventaService;
    }

    @Operation(summary = "Comprar curso", description = "Simula el proceso de compra. Registra la venta e inscribe al usuario en el curso.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Compra exitosa."),
            @ApiResponse(responseCode = "400", description = "Error en la compra (saldo insuficiente o ya comprado).")
    })
    @PostMapping("/purchase-course/{courseId}")
    public ResponseEntity<VentaDTO> purchaseCourse(
            @Parameter(description = "ID del curso a comprar") @PathVariable Long courseId,
            Authentication auth) {
        Long userId = ((UsuarioDetailsImpl) auth.getPrincipal()).getId();
        VentaDTO v = ventaService.purchaseCourse(userId, courseId, null);
        return ResponseEntity.status(HttpStatus.CREATED).body(v);
    }

    // Solo admin puede ver analytics
    @Operation(summary = "Resumen total (Admin)", description = "Obtiene los totales históricos de ventas e ingresos.")
    @GetMapping("/analytics/summary")
    public ResponseEntity<SalesSummaryDTO> getSummary() {
        return ResponseEntity.ok(ventaService.getSalesSummary());
    }

    @Operation(summary = "Ventas diarias (Admin)", description = "Devuelve los datos para el gráfico de ventas por día.")
    @GetMapping("/analytics/daily")
    public ResponseEntity<List<DailySalesDTO>> getDaily(
            @Parameter(description = "Días hacia atrás a consultar (max 90)") @RequestParam(name = "days", defaultValue = "14") int days) {
        if (days <= 0) days = 14;
        if (days > 90) days = 90; // tope razonable
        return ResponseEntity.ok(ventaService.getDailySales(days));
    }

    @Operation(summary = "Cursos Top (Admin)", description = "Devuelve el ranking de cursos con más ingresos.")
    @GetMapping("/analytics/top-courses")
    public ResponseEntity<List<TopCourseDTO>> getTopCourses(
            @Parameter(description = "Rango de días") @RequestParam(name = "days", defaultValue = "30") int days,
            @Parameter(description = "Cantidad de cursos a mostrar") @RequestParam(name = "limit", defaultValue = "6") int limit) {
        return ResponseEntity.ok(ventaService.getTopCourses(days, limit));
    }
}