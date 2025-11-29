package com.elitelms.lms.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import java.util.List;

@Builder
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Perfil público de usuario")
public class UsuarioDTO {
        @Schema(example = "10")
        private Long id;

        @Schema(example = "Maria García")
        private String nombreCompleto;

        @Schema(example = "maria@email.com")
        private String email;

        private String photoPath;

        @Schema(description = "URL de foto de perfil", example = "http://.../avatar.png")
        private String photoUrl;

        @Schema(description = "Lista de inscripciones (opcional)")
        private List<InscripcionDTO> enrollments;

        @Schema(description = "Rol principal", example = "ROLE_STUDENT")
        private String rol;
}