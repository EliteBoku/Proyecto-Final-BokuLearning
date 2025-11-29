package com.elitelms.lms.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {
    @Bean
    public OpenAPI getOpenAPI() {
        return new OpenAPI()
                .info(new Info().title("LMS ELITEBOKU")
                        .version("1.0")
                        .description("Documentación de la API para la plataforma de cursos LMS Elite")
                        .contact(new Contact().name("Soporte").email("admin@elitelms.com")))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth")) // Aplicación del Token
                .components(new Components() // Definición del Toeken
                        .addSecuritySchemes("bearerAuth",
                                        new SecurityScheme()
                                                .name("bearerAuth")
                                                .type(SecurityScheme.Type.HTTP)
                                                .scheme("bearer")
                                                .bearerFormat("JWT")));
    }
}
