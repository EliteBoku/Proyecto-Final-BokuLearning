package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Data
public class LoginRequestDTO {

    @Schema(description = "Correo electrónico registrado", example = "admin@elitelms.com")
    private String email;

    @Schema(description = "Contraseña del usuario", example = "12345678")
    private String password;
}