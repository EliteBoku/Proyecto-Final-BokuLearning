package com.elitelms.lms.model;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;

public final class CursoSpecifications {

    private CursoSpecifications(){}

    public static Specification<Curso> hasCategory(String category) {
        return (root, query, cb) -> {
            if (category == null || category.isBlank()) return null;
            return cb.equal(root.get("category"), category);
        };
    }

    public static Specification<Curso> textInTitleOrSubtitleOrInstructor(String text) {
        return (root, query, cb) -> {
            if (text == null || text.isBlank()) return null;
            String like = "%" + text.toLowerCase().trim() + "%";
            // join instructors (many-to-many) to search by instructor name/email optionally
            Join<Object, Object> instr = root.join("instructores", JoinType.LEFT);
            return cb.or(
                    cb.like(cb.lower(root.get("title")), like),
                    cb.like(cb.lower(root.get("subtitle")), like),
                    cb.like(cb.lower(instr.get("nombreCompleto")), like),
                    cb.like(cb.lower(instr.get("email")), like)
            );
        };
    }
}

