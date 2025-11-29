package com.elitelms.lms.controller;

import com.elitelms.lms.dto.*;
import com.elitelms.lms.security.UsuarioDetailsImpl;
import com.elitelms.lms.service.CursoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.validation.annotation.Validated;
import org.springframework.data.domain.*;
import jakarta.validation.Valid;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.access.AccessDeniedException;
import java.util.List;

@RestController
@RequestMapping("/api/courses")
@Validated
@Tag(name = "Gestión de Cursos", description = "Endpoints para crear, editar, publicar y listar cursos y sus lecciones.")
public class CursoController {

    private final CursoService courseService;
    private static final Logger logger = LoggerFactory.getLogger(CursoController.class);
    public CursoController(CursoService courseService) { this.courseService = courseService; }

    // --------------------------------------------------------------------------------
    // CRUD CURSOS
    // --------------------------------------------------------------------------------

    @Operation(summary = "Crear un nuevo curso", description = "Crea un curso en estado BORRADOR (DRAFT). Requiere rol INSTRUCTOR o ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Curso creado exitosamente."),
            @ApiResponse(responseCode = "400", description = "Datos de entrada inválidos."),
            @ApiResponse(responseCode = "403", description = "No tiene permisos para crear cursos.")
    })
    @PostMapping
    public ResponseEntity<CursoDTO> create(@Valid @RequestBody CreateCursoDTO dto) {
        CursoDTO result = courseService.createCourse(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    @Operation(summary = "Actualizar información del curso", description = "Actualiza título, descripción, precio, etc.")
    @ApiResponse(responseCode = "200", description = "Curso actualizado correctamente.")
    @PutMapping("/{id}")
    public ResponseEntity<CursoDTO> update(@PathVariable Long id, @Valid @RequestBody UpdateCursoDTO dto) {
        return ResponseEntity.ok(courseService.updateCourse(id, dto));
    }

    @Operation(summary = "Subir portada (Thumbnail)", description = "Sube una imagen para la portada del curso. Soporta JPG/PNG.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Imagen subida y URL actualizada."),
            @ApiResponse(responseCode = "400", description = "El archivo está vacío o no es una imagen válida.")
    })
    @PostMapping(value = "/{id}/thumbnail", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CursoDTO> uploadThumbnail(
            @Parameter(description = "ID del curso") @PathVariable("id") Long id,
            @Parameter(description = "Archivo de imagen (jpg, png)", content = @Content(mediaType = MediaType.APPLICATION_OCTET_STREAM_VALUE))
            @RequestParam("file") MultipartFile file) {
        CursoDTO updated = courseService.updateCourseThumbnail(id, file);
        return ResponseEntity.ok(updated);
    }

    @Operation(summary = "Obtener detalles de un curso", description = "Devuelve la información completa del curso y sus lecciones.")
    @ApiResponse(responseCode = "404", description = "Curso no encontrado.")
    @GetMapping("/{id}")
    public ResponseEntity<CursoDTO> get(@PathVariable Long id) {
        return ResponseEntity.ok(courseService.getCourse(id));
    }

    @Operation(summary = "Listar cursos públicos", description = "Lista paginada de cursos para el catálogo público (solo PUBLISHED).")
    @GetMapping
    public ResponseEntity<Page<CursoDTO>> list(
            @Parameter(description = "Número de página (empieza en 0)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Tamaño de la página") @RequestParam(defaultValue = "12") int size,
            @Parameter(description = "Término de búsqueda (título o instructor)") @RequestParam(required = false) String search,
            @Parameter(description = "Filtrar por categoría") @RequestParam(required = false) String category,
            @Parameter(description = "Ordenamiento (ej: 'price,asc', 'createdAt,desc')") @RequestParam(defaultValue = "createdAt,desc") String sort
    ) {
        // parsear sort -> campo y direccion
        String[] parts = sort.split(",");
        String sortField = parts[0];
        Sort.Direction dir = Sort.Direction.DESC;
        if (parts.length > 1 && "asc".equalsIgnoreCase(parts[1])) {
            dir = Sort.Direction.ASC;
        }
        Sort s = Sort.by(dir, sortField);
        Pageable p = PageRequest.of(Math.max(0, page), Math.max(1, size), s);

        Page<CursoDTO> result = courseService.listCourses(p, search, category);
        return ResponseEntity.ok(result);
    }

    @Operation(summary = "Listar cursos (Admin/Instructor)", description = "Lista paginada avanzada para gestión interna (ve DRAFT, PUBLISHED, etc).")
    @GetMapping("/list-admin")
    public Page<CourseListDto> listAdmin(
            @RequestParam(value = "search", required = false) String search,
            @Parameter(hidden = true) @PageableDefault(size = 8) Pageable pageable) { // hidden=true para que Swagger no muestre el objeto Pageable complejo feo

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth != null && auth.isAuthenticated()) {
            logger.debug("Petición autenticada. usuario='{}', authorities={}", auth.getName(), auth.getAuthorities());
        } else {
            logger.debug("Petición NO autenticada (SecurityContext vacío).");
        }
        return courseService.listCoursesAdmin(search, pageable);
    }

    @Operation(summary = "Eliminar curso", description = "Elimina un curso lógicamente o físicamente según la implementación.")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Publicar curso", description = "Cambia el estado del curso a PUBLISHED. Requiere que el usuario sea el instructor dueño.")
    @PostMapping("/{courseId}/publish")
    public ResponseEntity<CursoDTO> publish(@PathVariable Long courseId, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new AccessDeniedException("Usuario no autenticado");
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof UsuarioDetailsImpl)) {
            throw new AccessDeniedException("Principal inesperado: " + principal);
        }

        Long userId = ((UsuarioDetailsImpl) principal).getId();
        return ResponseEntity.ok(courseService.publishCourse(courseId, userId));
    }

    // --------------------------------------------------------------------------------
    // GESTIÓN DE LECCIONES (LECTURES)
    // --------------------------------------------------------------------------------

    @Operation(summary = "Listar lecciones de un curso", description = "Obtiene la lista simple de lecciones para un curso específico.")
    @GetMapping("/{courseId}/lectures")
    public ResponseEntity<List<LecturaListDTO>> listLectures(@PathVariable Long courseId) {
        List<LecturaListDTO> out = courseService.listLectures(courseId);
        return ResponseEntity.ok(out);
    }

    @Operation(summary = "Agregar lección", description = "Crea una nueva lección dentro de un curso.")
    @PostMapping("/{courseId}/lectures")
    public ResponseEntity<LecturaDTO> addLecture(@PathVariable Long courseId, @Valid @RequestBody CreateLectureDTO dto) {
        LecturaDTO out = courseService.addLecture(courseId, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(out);
    }
    @Operation(summary = "Obtener detalle de una lección", description = "Recupera la información detallada de una lección específica por su ID y el ID del curso.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lección encontrada."),
            @ApiResponse(responseCode = "404", description = "Lección no encontrada o no pertenece al curso indicado.")
    })
    @GetMapping("/{courseId}/lectures/{lectureId}")
    public ResponseEntity<LecturaDTO> getLectureById(
            @Parameter(description = "ID del curso al que pertenece la lección") @PathVariable Long courseId,
            @Parameter(description = "ID de la lección a buscar") @PathVariable Long lectureId) {

        LecturaDTO lectura = courseService.getLecturaById(courseId, lectureId);
        return ResponseEntity.ok(lectura);
    }

    @Operation(summary = "Actualizar lección (Video + Datos)",
            description = "Actualiza el título, estado gratuito y permite subir/reemplazar el video. Usa multipart/form-data.")
    @PutMapping(value="/{courseId}/lectures/{lectureId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<LecturaDTO> updateLecture(
            @Parameter(description = "ID del curso") @PathVariable Long courseId,
            @Parameter(description = "ID de la lección") @PathVariable Long lectureId,
            @Parameter(description = "Nuevo título") @RequestParam String title,
            @Parameter(description = "¿Es vista previa gratuita?") @RequestParam() Boolean isFree,
            @Parameter(description = "Archivo de video (mp4, mkv)", content = @Content(mediaType = MediaType.APPLICATION_OCTET_STREAM_VALUE))
            @RequestParam(required = false) MultipartFile video
    ) throws Exception {

        UpdateLectureDTO dto = new UpdateLectureDTO();
        dto.setTitle(title);
        dto.setIsFree(isFree);
        LecturaDTO updated = courseService.updateLecture(courseId, lectureId, dto, video);
        return ResponseEntity.ok(updated);
    }

    @Operation(summary = "Eliminar lección", description = "Borra una lección del curso.")
    @DeleteMapping("/{courseId}/lectures/{lectureId}")
    public ResponseEntity<Void> deleteLecture(@PathVariable Long courseId, @PathVariable Long lectureId) throws Exception {
        courseService.removeLecture(courseId, lectureId);
        return ResponseEntity.noContent().build();
    }
}