package com.elitelms.lms.model;

import com.elitelms.lms.model.Enum.EstadoInscripcion;
import jakarta.persistence.*;
import lombok.*;

import java.time.OffsetDateTime;

@Entity
@Table(name = "inscripciones",
        uniqueConstraints = @UniqueConstraint(columnNames = {"usuario_id","curso_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Inscripcion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // estudiante (usuario)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    // curso
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "curso_id", nullable = false)
    private Curso curso;

    @Column(name = "fecha_compra", nullable = false)
    private OffsetDateTime fechaCompra = OffsetDateTime.now();

    @Column(name = "precio_pagado")
    private Double precioPagado;

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private EstadoInscripcion estado = EstadoInscripcion.PAID;

    private Integer progreso = 0;

    // en Inscripcion.java
    @OneToOne(mappedBy = "inscripcion", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private Venta venta;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();
}
