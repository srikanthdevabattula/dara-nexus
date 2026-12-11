package com.paper.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// Global CORS configuration
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    // Read authorized frontend URL from application.properties
    @Value("${app.frontend.url}")
    private String frontendUrl;

    @Override
    public void addCorsMappings(CorsRegistry registry) {

        registry.addMapping("/api/v1/**")

                // Allow only the configured frontend origin
                .allowedOrigins(frontendUrl)

                // Allow required HTTP methods
                .allowedMethods(
                        "GET",
                        "POST",
                        "PUT",
                        "PATCH",
                        "DELETE",
                        "OPTIONS"
                )

                // Allow required request headers
                .allowedHeaders(
                        "Content-Type",
                        "Authorization",
                        "Accept",
                        "X-CSRF-Token"
                )

                // Allow authentication cookies
                .allowCredentials(true)

                // Cache preflight response for one hour
                .maxAge(3600);
    }
}