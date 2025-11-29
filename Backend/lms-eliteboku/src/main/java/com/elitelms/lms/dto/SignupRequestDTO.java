package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;
import java.util.Set;

@Data
public class SignupRequestDTO {

    @Schema(description = "Nombre completo del usuario", example = "Juan Pérez")
    @NotBlank
    @Size(max = 150)
    private String nombreCompleto;

    @Schema(description = "Correo electrónico único", example = "nuevo.usuario@elitelms.com")
    @NotBlank
    @Email
    @Size(max = 150)
    private String email;

    @Schema(description = "Número de contacto", example = "+573001234567")
    @Size(max = 30)
    private String numeroDeTelefono;

    @Schema(description = "Contraseña segura (mínimo 8 caracteres)", example = "PasswordSeguro123!")
    @NotBlank
    @Size(min = 8, max = 128)
    private String password;

    @Schema(description = "Fecha de nacimiento en formato ISO", example = "1995-05-20", type = "string", format = "date")
    @Past
    private LocalDate diaDeNacimiento;

    @Schema(description = "Género del usuario", example = "MALE", allowableValues = {"MALE", "FEMALE", "OTHER"})
    private String genero;

    @Schema(description = "Roles a asignar (opcional, por defecto user)", example = "[\"STUDENT\"]")
    private Set<String> roles;
}