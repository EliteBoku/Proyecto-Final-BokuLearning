package com.elitelms.lms.controller;

import com.elitelms.lms.dto.UsuarioDTO;
import com.elitelms.lms.security.UsuarioDetailsImpl;
import com.elitelms.lms.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Perfil de Usuario", description = "Gestión del perfil e información del usuario logueado.")
public class UsuarioController {
    private final UsuarioService usuarioService;
    public UsuarioController(UsuarioService usuarioService) { this.usuarioService = usuarioService; }

    @Operation(summary = "Obtener mi perfil", description = "Devuelve los datos del usuario autenticado (nombre, email, foto, rol).")
    @GetMapping("/me")
    public ResponseEntity<UsuarioDTO> me(Authentication auth) {
        Long userId = ((UsuarioDetailsImpl) auth.getPrincipal()).getId();
        return ResponseEntity.ok(usuarioService.getById(userId));
    }

    @Operation(summary = "Actualizar perfil", description = "Permite cambiar el nombre completo y subir una nueva foto de perfil.")
    @ApiResponse(responseCode = "200", description = "Perfil actualizado.")
    @PutMapping(value = "/me", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UsuarioDTO> updateMe(
            Authentication auth,
            @Parameter(description = "Nuevo nombre completo") @RequestParam("nombreCompleto") String nombreCompleto,
            @Parameter(description = "Nueva foto de perfil (opcional)", content = @Content(mediaType = MediaType.APPLICATION_OCTET_STREAM_VALUE))
            @RequestParam(value = "photo", required = false) MultipartFile photo) {

        Long userId = ((UsuarioDetailsImpl) auth.getPrincipal()).getId();
        UsuarioDTO updated = usuarioService.updateProfile(userId, nombreCompleto, photo);
        return ResponseEntity.ok(updated);
    }
}