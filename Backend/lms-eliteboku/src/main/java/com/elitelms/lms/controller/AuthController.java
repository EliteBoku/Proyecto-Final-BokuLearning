package com.elitelms.lms.controller;

import com.elitelms.lms.dto.JwtResponseDTO;
import com.elitelms.lms.dto.LoginRequestDTO;
import com.elitelms.lms.dto.SignupRequestDTO;
import com.elitelms.lms.model.Usuario;
import com.elitelms.lms.security.JwtUtils;
import com.elitelms.lms.security.UsuarioDetailsImpl;
import com.elitelms.lms.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.*;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Endpoints para inicio de sesión y registro de usuarios")
public class AuthController {

    private final UsuarioService usuarioService;
    private final JwtUtils jwtUtils;
    private final AuthenticationConfiguration authenticationConfiguration;

    public AuthController(AuthenticationConfiguration authenticationConfiguration,
                          UsuarioService usuarioService,
                          JwtUtils jwtUtils) {
        this.authenticationConfiguration = authenticationConfiguration;
        this.usuarioService = usuarioService;
        this.jwtUtils = jwtUtils;
    }

    @Operation(summary = "Iniciar sesión", description = "Autentica al usuario con email y contraseña y devuelve un token JWT.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Autenticación exitosa. Devuelve el JWT y datos del usuario.",
                    content = @Content(mediaType = "application/json", schema = @Schema(implementation = JwtResponseDTO.class))),
            @ApiResponse(responseCode = "401", description = "Credenciales inválidas, usuario deshabilitado o cuenta bloqueada.",
                    content = @Content),
            @ApiResponse(responseCode = "400", description = "Solicitud incorrecta (campos faltantes o inválidos).",
                    content = @Content)
    })
    @PostMapping("/signin")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequestDTO loginRequest) {
        try {
            AuthenticationManager authenticationManager =
                    authenticationConfiguration.getAuthenticationManager();

            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);

            String jwt = jwtUtils.generateJwtToken(authentication);

            UsuarioDetailsImpl userDetails = (UsuarioDetailsImpl) authentication.getPrincipal();

            List<String> roles = userDetails.getAuthorities().stream()
                    .map(a -> a.getAuthority())
                    .collect(Collectors.toList());

            JwtResponseDTO response = new JwtResponseDTO(
                    jwt,
                    "Bearer",
                    userDetails.getId(),
                    userDetails.getFullName(),
                    userDetails.getEmail(),
                    roles
            );

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Credenciales inválidas"));
        } catch (DisabledException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Usuario deshabilitado"));
        } catch (LockedException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Cuenta bloqueada"));
        } catch (AuthenticationException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Error de autenticación"));
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    @Operation(summary = "Registrar nuevo usuario", description = "Crea una nueva cuenta de usuario en la plataforma.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Usuario registrado correctamente."),
            @ApiResponse(responseCode = "400", description = "Datos inválidos o el email ya está en uso.",
                    content = @Content),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor.",
                    content = @Content)
    })
    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequestDTO signUpRequest) {
        try {
            Usuario created = usuarioService.registerUser(signUpRequest);
            return ResponseEntity.ok(Map.of("message", "Usuario registrado satisfactoriamente", "email", created.getEmail()));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", ex.getMessage()));
        }
    }

    // Opcional: Ocultar endpoint de debug en la documentación pública
    @Operation(summary = "Debug de autorización", description = "Endpoint de utilidad para verificar cabeceras.", hidden = true)
    @GetMapping("/api/debug-auth")
    public ResponseEntity<String> debugAuth(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null) return ResponseEntity.ok("Authorization: missing");
        return ResponseEntity.ok("Authorization: present - " + (header.startsWith("Bearer ") ? "Bearer" : "Other"));
    }
}