package com.elitelms.lms.dto;

import lombok.*;

import java.time.OffsetDateTime;

@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VentaDTO {
    private Long id;
    private Long usuarioId;
    private Long cursoId;
    private Double amount;
    private String status;
    private OffsetDateTime createdAt;
    private Long inscripcionId;
}
