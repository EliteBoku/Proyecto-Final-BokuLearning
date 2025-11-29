package com.elitelms.lms.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import java.security.Key;
import java.util.Date;
import org.springframework.security.core.Authentication;

@Component
public class JwtUtils {

    private final Key key;
    private final long jwtExpirationMs;
    private static final Logger logger = LoggerFactory.getLogger(JwtUtils.class);

    public JwtUtils(@Value("${app.jwtSecret}") String jwtSecret,
                    @Value("${app.jwtExpirationMs}") long jwtExpirationMs) {
        this.key = Keys.hmacShaKeyFor(jwtSecret.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        this.jwtExpirationMs = jwtExpirationMs;
    }

    public String generateJwtToken(Authentication authentication) {
        // principal debe ser UserDetailsImpl que expone getEmail()
        UsuarioDetailsImpl userPrincipal = (UsuarioDetailsImpl) authentication.getPrincipal();

        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationMs);

        return Jwts.builder()
                .setSubject(userPrincipal.getEmail())   // usamos email como subject
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .claim("name", userPrincipal.getFullName()) // claims opcionales
                .claim("roles", userPrincipal.getAuthorities())
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public String getEmailFromJwtToken(String token) {
        Claims claims = Jwts.parserBuilder().setSigningKey(key)
                .build().parseClaimsJws(token).getBody();
        return claims.getSubject();
    }

    public boolean validateJwtToken(String authToken) {
        try {
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(authToken);
            return true;
        } catch (io.jsonwebtoken.security.SecurityException | MalformedJwtException e) {
            logger.warn("JWT firma inválida o token mal formado: {}", e.getMessage());
        } catch (ExpiredJwtException e) {
            logger.warn("JWT expirado: {}", e.getMessage());
        } catch (UnsupportedJwtException e) {
            logger.warn("JWT no soportado: {}", e.getMessage());
        } catch (IllegalArgumentException e) {
            logger.warn("JWT vacío o inválido: {}", e.getMessage());
        } catch (Exception e) {
            logger.error("Error validando JWT", e);
        }
        return false;
    }

}
