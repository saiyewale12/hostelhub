package com.hostelhub.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI hostelHubOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("HostelHub API")
                        .description("REST API for HostelHub authentication, hostel and room management, and public accommodation discovery.")
                        .version("v1")
                        .contact(new Contact()
                                .name("HostelHub Support")
                                .email("hello@hostelhub.com")))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Paste the JWT returned by POST /api/users/login. Enter the token only; Swagger adds the Bearer prefix.")));
    }
}
