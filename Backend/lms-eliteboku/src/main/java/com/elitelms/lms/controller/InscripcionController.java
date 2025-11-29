package com.elitelms.lms.controller;

import com.elitelms.lms.dto.InscripcionDTO;
import com.elitelms.lms.security.UsuarioDetailsImpl;
import com.elitelms.lms.service.InscripcionService;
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
@RequestMapping("/api/inscripciones")
@Tag(name = "Inscripciones y Progreso", description = "Gestión de matrículas y seguimiento del avance del estudiante.")
public class InscripcionController {

    private final InscripcionService inscripcionService;

    public InscripcionController(InscripcionService inscripcionService) {
        this.inscripcionService = inscripcionService;
    }

    @Operation(summary = "Mis inscripciones", description = "Devuelve la lista de cursos en los que el usuario actual está inscrito.")
    @GetMapping("/me")
    public ResponseEntity<List<InscripcionDTO>> myEnrollments(Authentication auth) {
        Long userId = ((UsuarioDetailsImpl) auth.getPrincipal()).getId();
        return ResponseEntity.ok(inscripcionService.listMyEnrollments(userId));
    }

    @Operation(summary = "Inscribirse a un curso (Gratis/Admin)", description = "Inscripción directa sin pasarela de pago. Para cursos de pago usar el endpoint de Ventas.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Inscrito correctamente."),
            @ApiResponse(responseCode = "400", description = "El usuario ya está inscrito.")
    })
    @PostMapping("/courses/{courseId}/enroll")
    public ResponseEntity<InscripcionDTO> enroll(
            @Parameter(description = "ID del curso") @PathVariable Long courseId,
            Authentication auth) {
        Long userId = ((UsuarioDetailsImpl) auth.getPrincipal()).getId();
        InscripcionDTO out = inscripcionService.enroll(courseId, userId, null);
        return ResponseEntity.status(HttpStatus.CREATED).body(out);
    }

    @Operation(summary = "Alternar lección (Visto/No visto)", description = "Marca una lección como completada o incompleta (toggle).")
    @PatchMapping("/{inscripcionId}/lectures/{lectureId}/toggle")
    public ResponseEntity<Void> toggleLecture(
            @Parameter(description = "ID de la inscripción") @PathVariable Long inscripcionId,
            @Parameter(description = "ID de la lección") @PathVariable Long lectureId,
            Authentication auth) {
        inscripcionService.toggleLectureCompletion(inscripcionId, lectureId);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Completar todo el curso", description = "Marca todas las lecciones de la inscripción como completadas o pendientes.")
    @PatchMapping("/{inscripcionId}/complete-all")
    public ResponseEntity<Void> toggleAll(
            @Parameter(description = "ID de la inscripción") @PathVariable Long inscripcionId,
            @Parameter(description = "true para completar todo, false para reiniciar") @RequestParam boolean setComplete) {
        inscripcionService.toggleCompleteAll(inscripcionId, setComplete);
        return ResponseEntity.noContent().build();
    }
}