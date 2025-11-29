package com.elitelms.lms.service.impl;

import com.elitelms.lms.dto.DailySalesDTO;
import com.elitelms.lms.dto.SalesSummaryDTO;
import com.elitelms.lms.dto.TopCourseDTO;
import com.elitelms.lms.dto.VentaDTO;
import com.elitelms.lms.model.*;
import com.elitelms.lms.model.Enum.VentaStatus;
import com.elitelms.lms.repository.*;
import com.elitelms.lms.service.VentaService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class VentaServiceImpl implements VentaService {

    private final VentaRepository ventaRepository;
    private final UsuarioRepository usuarioRepository;
    private final CursoRepository cursoRepository;
    private final InscripcionRepository inscripcionRepository;

    public VentaServiceImpl(VentaRepository ventaRepository,
                            UsuarioRepository usuarioRepository,
                            CursoRepository cursoRepository,
                            InscripcionRepository inscripcionRepository) {
        this.ventaRepository = ventaRepository;
        this.usuarioRepository = usuarioRepository;
        this.cursoRepository = cursoRepository;
        this.inscripcionRepository = inscripcionRepository;
    }

    @Override
    @Transactional
    public VentaDTO purchaseCourse(Long userId, Long courseId, Double amount) {
        Usuario user = usuarioRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Curso curso = cursoRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        double amt = amount == null ? (curso.getPrice() == null ? 0.0 : curso.getPrice()) : amount;

        // 1) Crear Venta (aquí simulamos compra inmediata => COMPLETED)
        Venta v = Venta.builder()
                .usuario(user)
                .curso(curso)
                .amount(amt)
                .status(VentaStatus.COMPLETED)
                .createdAt(OffsetDateTime.now())
                .build();
        Venta savedVenta = ventaRepository.save(v);

        // 2) Crear Inscripcion si no existe
        Optional<Inscripcion> maybe = inscripcionRepository.findByUsuarioIdAndCursoId(userId, courseId);
        Inscripcion ins;
        if (maybe.isPresent()) {
            ins = maybe.get();
            // asociar venta si quieres
            ins.setPrecioPagado(amt); // opcional actualizar precio
            ins.setVenta(savedVenta);
            inscripcionRepository.save(ins);
        } else {
            ins = Inscripcion.builder()
                    .usuario(user)
                    .curso(curso)
                    .fechaCompra(OffsetDateTime.now())
                    .precioPagado(amt)
                    .estado(com.elitelms.lms.model.Enum.EstadoInscripcion.PAID)
                    .progreso(0)
                    .createdAt(OffsetDateTime.now())
                    .build();
            ins.setVenta(savedVenta);
            ins = inscripcionRepository.save(ins);
        }

        return VentaDTO.builder()
                .id(savedVenta.getId())
                .usuarioId(userId)
                .cursoId(courseId)
                .amount(savedVenta.getAmount())
                .status(savedVenta.getStatus().name())
                .createdAt(savedVenta.getCreatedAt())
                .inscripcionId(ins.getId())
                .build();
    }

    @Override
    public SalesSummaryDTO getSalesSummary() {
        Long count = ventaRepository.countAllVentas();
        Double total = ventaRepository.sumAllAmount();
        return SalesSummaryDTO.builder()
                .totalSalesCount(count == null ? 0L : count)
                .totalAmount(total == null ? 0.0 : total)
                .build();
    }

    @Override
    public List<DailySalesDTO> getDailySales(int daysBack) {
        // calculamos fromDate (start of day) usando OffsetDateTime
        ZoneId zone = ZoneId.systemDefault();
        LocalDate today = LocalDate.now(zone);
        LocalDate from = today.minusDays(daysBack - 1); // inclusive
        OffsetDateTime fromDateTime = from.atStartOfDay(zone).toOffsetDateTime();

        List<Object[]> rows = ventaRepository.aggregateDailySince(fromDateTime);
        // Mapear Object[]: [0]=DATE, [1]=cnt, [2]=total
        List<DailySalesDTO> result = new ArrayList<>();
        for (Object[] r : rows) {
            // r[0] puede venir como java.sql.Date o String dependiendo DB driver
            LocalDate day;
            if (r[0] instanceof java.sql.Date) {
                day = ((java.sql.Date) r[0]).toLocalDate();
            } else if (r[0] instanceof java.time.LocalDate) {
                day = (LocalDate) r[0];
            } else {
                day = LocalDate.parse(String.valueOf(r[0]));
            }
            Long cnt = r[1] == null ? 0L : ((Number) r[1]).longValue();
            Double tot = r[2] == null ? 0.0 : ((Number) r[2]).doubleValue();
            result.add(DailySalesDTO.builder().day(day).count(cnt).total(tot).build());
        }

        // Asegurarnos que la serie contenga todos los días desde 'from' hasta hoy (llenar 0 donde falte)
        List<DailySalesDTO> full = new ArrayList<>();
        for (int i = 0; i < daysBack; i++) {
            LocalDate d = from.plusDays(i);
            // buscar en result
            DailySalesDTO found = result.stream().filter(x -> x.getDay().equals(d)).findFirst().orElse(null);
            if (found != null) full.add(found);
            else full.add(DailySalesDTO.builder().day(d).count(0L).total(0.0).build());
        }
        return full;
    }

    @Override
    @Transactional(readOnly = true)
    public List<TopCourseDTO> getTopCourses(int daysBack, int limit) {
        if (daysBack <= 0) daysBack = 30;
        if (limit <= 0) limit = 10;

        ZoneId zone = ZoneId.systemDefault();
        LocalDate from = LocalDate.now(zone).minusDays(daysBack - 1);
        OffsetDateTime fromDt = from.atStartOfDay(zone).toOffsetDateTime();

        List<Object[]> rows = ventaRepository.aggregateTopCoursesSince(fromDt, limit);

        List<TopCourseDTO> out = new ArrayList<>();
        for (Object[] r : rows) {
            // r[0]=cursoId, r[1]=title, r[2]=cnt, r[3]=total
            Long cursoId = r[0] == null ? null : ((Number) r[0]).longValue();
            String title = r[1] == null ? "—" : String.valueOf(r[1]);
            Long cnt = r[2] == null ? 0L : ((Number) r[2]).longValue();
            Double tot = r[3] == null ? 0.0 : ((Number) r[3]).doubleValue();
            out.add(TopCourseDTO.builder()
                    .cursoId(cursoId)
                    .title(title)
                    .count(cnt)
                    .totalAmount(tot)
                    .build());
        }
        return out;
    }
}
