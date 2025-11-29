package com.elitelms.lms.security;

import com.elitelms.lms.service.impl.UserDetailsServiceImpl;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;

public class AuthTokenFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(AuthTokenFilter.class);

    private final JwtUtils jwtUtils;
    private final UserDetailsServiceImpl userDetailsService;

    public AuthTokenFilter(JwtUtils jwtUtils, UserDetailsServiceImpl uds) {
        this.jwtUtils = jwtUtils;
        this.userDetailsService = uds;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        // Log inicial (URI y método)
        logger.debug("Incoming request: {} {}", request.getMethod(), request.getRequestURI());

        try {
            String header = request.getHeader("Authorization");
            logger.debug("Authorization header present? {}", header != null);

            if (StringUtils.hasText(header) && header.startsWith("Bearer ")) {
                String token = header.substring(7);
                // NO imprimas el token completo en logs; solo longitud o fragmento
                logger.debug("JWT length: {}, startsWith? {}", token.length(), token.substring(0, Math.min(6, token.length())));

                boolean valid = jwtUtils.validateJwtToken(token);
                logger.debug("JWT valid? {}", valid);

                if (valid) {
                    String email = jwtUtils.getEmailFromJwtToken(token);
                    logger.debug("Email from token: {}", email);

                    UserDetails userDetails = userDetailsService.loadUserByUsername(email);
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    logger.debug("Authentication set for user: {}", email);
                } else {
                    logger.debug("Token presente pero no válido para {}", request.getRequestURI());
                }
            } else {
                logger.debug("No Bearer token en Authorization header para {}", request.getRequestURI());
            }
        } catch (Exception e) {
            logger.error("Error en AuthTokenFilter", e);
        }

        filterChain.doFilter(request, response);
    }
}
