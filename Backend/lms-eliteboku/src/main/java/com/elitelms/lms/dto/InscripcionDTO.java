package com.elitelms.lms.dto;

import lombok.*;

import java.time.OffsetDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InscripcionDTO {
    private Long id;
    private Long usuarioId;
    private Long cursoId;
    private Double precioPagado;
    private String estado; // PAID, PENDING...
    private Integer progreso; // 0..100 o número de lecciones completadas
    private List<Long> completedLectureIds;
    private OffsetDateTime fechaCompra;// opcional
}