package com.elitelms.lms.model;

import com.elitelms.lms.model.Enum.CourseStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "courses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Curso {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 250)
    @Column(unique = true)
    private String title;

    @Size(max = 300)
    private String subtitle;

    @Lob
    private String description;

    @Size(max = 100)
    private String category;

    @Size(max = 50)
    private String courseLevel; // e.g. "Beginner", "Intermediate", "Advanced"

    private Double price;

    @Column(name = "thumbnail_path")
    private String thumbnailPath; // ruta o url del thumbnail

    @Enumerated(EnumType.STRING)
    private CourseStatus status = CourseStatus.DRAFT;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    @Builder.Default
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "course_instructors",
            joinColumns = @JoinColumn(name = "curso_id"),
            inverseJoinColumns = @JoinColumn(name = "usuario_id"))
    private List<Usuario> instructores = new ArrayList<>();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "published_by")
    private Usuario publishedBy;

    @Column(name = "published_at")
    private OffsetDateTime publishedAt;

    // Helpers
    public void addInstructor(Usuario u) {
        if (u == null) return;
        if (this.instructores.stream().noneMatch(i -> i.getId().equals(u.getId()))) {
            this.instructores.add(u);
        }
    }

    public void removeInstructor(Usuario u) {
        this.instructores.removeIf(i -> i.getId().equals(u.getId()));
    }

    // -------- Inscripciones (estudiantes / compras) --------
    // OneToMany hacia la entidad Inscripcion (bridge con datos).
    @Builder.Default
    @OneToMany(mappedBy = "curso", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Inscripcion> inscripciones = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "curso", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<Lectura> lectures = new ArrayList<>();

}
