package com.elitelms.lms.service;
import com.elitelms.lms.dto.SignupRequestDTO;
import com.elitelms.lms.dto.UsuarioDTO;
import com.elitelms.lms.model.Usuario;
import org.springframework.web.multipart.MultipartFile;

public interface UsuarioService {
    /**
     * Crea y persiste un usuario a partir del DTO de signup.
     * Lanza RuntimeException (o una excepción específica) si hay errores (email duplicado, role no encontrado, etc).
     */
    Usuario registerUser(SignupRequestDTO signUpRequest);
    UsuarioDTO updateProfile(Long userId, String nombreCompleto, MultipartFile photo);
    UsuarioDTO getById(Long id);
}