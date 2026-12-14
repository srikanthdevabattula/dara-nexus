package com.paper.config;

import com.paper.interceptor.CsrfInterceptor;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final CsrfInterceptor csrfInterceptor;

    // Constructor dependency injection
    public WebConfig(CsrfInterceptor csrfInterceptor) {
        this.csrfInterceptor = csrfInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {

        registry.addInterceptor(csrfInterceptor)

                // Apply CSRF protection to all API endpoints
                .addPathPatterns("/api/v1/**")

                // Exclude command-line client APIs
                .excludePathPatterns("/api/v1/cli/**");
    }
}