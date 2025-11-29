package com.elitelms.lms.repository;

import com.elitelms.lms.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);
    Boolean existsByEmail(String email);
    @Query("select u from Usuario u join u.roles r where r.name = :roleName")
    List<Usuario> findByRoleName(@Param("roleName") String roleName);
}