package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Respuesta de login exitoso")
public class JwtResponseDTO {
    @Schema(description = "Token JWT de acceso", example = "eyJhbGciOiJIUzI1NiIsIn...")
    private String token;

    @Schema(example = "Bearer")
    private String type = "Bearer";

    @Schema(example = "1")
    private Long id;

    @Schema(example = "Juan Admin")
    private String nombreCompleto;

    @Schema(example = "admin@elitelms.com")
    private String email;

    @Schema(example = "[\"ROLE_ADMIN\", \"ROLE_INSTRUCTOR\"]")
    private List<String> roles;
}