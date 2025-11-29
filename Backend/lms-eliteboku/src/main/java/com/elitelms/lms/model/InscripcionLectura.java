package com.elitelms.lms.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.OffsetDateTime;

@Entity
@Table(name = "inscripcion_lecturas",
        uniqueConstraints = {@UniqueConstraint(columnNames = {"inscripcion_id","lecture_id"})})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InscripcionLectura {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "inscripcion_id", nullable = false)
    private Inscripcion inscripcion;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lecture_id", nullable = false)
    private Lectura lecture;

    @Column(name = "completed_at")
    private OffsetDateTime completedAt;

    public boolean isCompleted() {
        return completedAt != null;
    }
}
