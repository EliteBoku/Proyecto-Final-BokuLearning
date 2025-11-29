package com.elitelms.lms.service.impl;
import com.elitelms.lms.dto.SignupRequestDTO;
import com.elitelms.lms.dto.UsuarioDTO;
import com.elitelms.lms.model.Rol;
import com.elitelms.lms.model.Usuario;
import com.elitelms.lms.repository.RolRepository;
import com.elitelms.lms.repository.UsuarioRepository;
import com.elitelms.lms.service.FileStorageService;
import com.elitelms.lms.service.UsuarioService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.util.HashSet;
import java.util.Set;

@Service
@Transactional
public class UsuarioServiceImpl implements UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;


    public UsuarioServiceImpl(UsuarioRepository usuarioRepository,
                              RolRepository rolRepository,
                              PasswordEncoder passwordEncoder,
                              FileStorageService fileStorageService) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
        this.fileStorageService = fileStorageService;
    }

    @Override
    public Usuario registerUser(SignupRequestDTO signUpRequest) {
        // Verificar email único
        if (usuarioRepository.existsByEmail(signUpRequest.getEmail())) {
            throw new IllegalArgumentException("Email ya registrado");
        }

        // Construir entidad Usuario
        Usuario usuario = new Usuario();
        usuario.setNombreCompleto(signUpRequest.getNombreCompleto());
        usuario.setEmail(signUpRequest.getEmail());
        usuario.setNumeroDeTelefono(signUpRequest.getNumeroDeTelefono());
        usuario.setDiaDeNacimiento(signUpRequest.getDiaDeNacimiento());
        usuario.setGenero(signUpRequest.getGenero());
        usuario.setPasswordHash(passwordEncoder.encode(signUpRequest.getPassword()));

        // --- BLOQUE EDITADO ---

        // Resolver roles: si no vienen, asignar ROLE_STUDENT por defecto
        Set<Rol> roles = new HashSet<>();
        Set<String> requestedRoles = signUpRequest.getRoles();

        // **ASIGNACIÓN POR DEFECTO: ROLE_STUDENT**
        if (requestedRoles == null || requestedRoles.isEmpty()) {
            Rol studentRole = rolRepository.findByName("ROLE_STUDENT") // <--- CAMBIO AQUÍ
                    .orElseThrow(() -> new RuntimeException("Error: Role ROLE_STUDENT no encontrado."));
            roles.add(studentRole);
        } else {
            // Asignación de roles solicitados
            for (String r : requestedRoles) {
                String roleName = r.startsWith("ROLE_") ? r : "ROLE_" + r.toUpperCase();
                Rol role = rolRepository.findByName(roleName)
                        .orElseThrow(() -> new RuntimeException("Error: Role " + roleName + " no encontrado."));
                roles.add(role);
            }
        }
        usuario.setRoles(roles);

        // Persistir usuario (dentro de la transacción)
        return usuarioRepository.save(usuario);
    }

    @Override
    public UsuarioDTO getById(Long id) {
        Usuario u = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        return toDto(u);
    }

    @Override
    public UsuarioDTO updateProfile(Long userId, String nombreCompleto, MultipartFile photo) {
        Usuario u = usuarioRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        if (nombreCompleto != null) {
            String trimmed = nombreCompleto.trim();
            if (!trimmed.isEmpty()) {
                u.setNombreCompleto(trimmed);
            }
        }

        if (photo != null && !photo.isEmpty()) {
            // borrar anterior si hace falta
            if (u.getPhotoPath() != null && !u.getPhotoPath().isBlank()) {
                try {
                    fileStorageService.delete(u.getPhotoPath());
                } catch (Exception ignored) {
                    // opcional: log.warn("Failed to delete previous profile photo", ignored);
                }
            }

            try {
                // guarda en uploads/profiles/ y devuelve ruta relativa "profiles/uuid.ext"
                String stored = fileStorageService.store(photo, "profiles");
                u.setPhotoPath(stored);
            } catch (IOException e) {
                throw new RuntimeException("Failed to store profile photo", e);
            }
        }

        Usuario saved = usuarioRepository.save(u);
        return toDto(saved);
    }

    private UsuarioDTO toDto(Usuario u) {
        String photoUrl;
        if (u.getPhotoPath() != null && !u.getPhotoPath().isBlank()) {
            photoUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/files/")
                    .path(u.getPhotoPath())
                    .toUriString();
        } else {
            // fallback usando la ruta local del recurso que subiste
            photoUrl = "/mnt/data/5d9b0a60-656e-4688-b523-93f019547ce6.png";
        }
        String roleName = u.getRoles()
                .stream()
                .findFirst()
                .map(Rol::getName)
                .orElse(null);

        return UsuarioDTO.builder()
                .id(u.getId())
                .nombreCompleto(u.getNombreCompleto())
                .email(u.getEmail())
                .photoPath(u.getPhotoPath())
                .photoUrl(photoUrl)
                .rol(roleName)
                .build();
    }
}