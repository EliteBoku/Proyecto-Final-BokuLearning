package com.elitelms.lms.repository;
import com.elitelms.lms.dto.DailySalesDTO;
import com.elitelms.lms.model.Venta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.List;

public interface VentaRepository extends JpaRepository<Venta, Long> {
    @Query("select count(v) from Venta v")
    Long countAllVentas();

    @Query("select coalesce(sum(v.amount),0) from Venta v")
    Double sumAllAmount();

    @Query(value = "SELECT DATE(created_at) AS day, COUNT(*) AS cnt, COALESCE(SUM(amount),0) AS total " +
            "FROM ventas v " +
            "WHERE v.created_at >= :fromDate " +
            "GROUP BY DATE(created_at) " +
            "ORDER BY DATE(created_at) ASC",
            nativeQuery = true)
    List<Object[]> aggregateDailySince(@Param("fromDate") OffsetDateTime fromDate);

    /**
     * Devuelve: curso_id, curso_title, count, sum(amount)
     * Nota: nativeQuery — sintaxis de DATE() y LIMIT funciona en MySQL/Postgres (ajusta si usas otra BD).
     */
    @Query(value = "SELECT v.curso_id AS cursoId, c.title AS title, COUNT(*) AS cnt, COALESCE(SUM(v.amount),0) AS total " +
            "FROM ventas v " +
            "JOIN courses c ON c.id = v.curso_id " +
            "WHERE v.created_at >= :fromDate " +
            "GROUP BY v.curso_id, c.title " +
            "ORDER BY cnt DESC " +
            "LIMIT :limit",
            nativeQuery = true)
    List<Object[]> aggregateTopCoursesSince(@Param("fromDate") OffsetDateTime fromDate, @Param("limit") int limit);
}