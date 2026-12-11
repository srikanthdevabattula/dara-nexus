package com.paper.interceptor;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Set;

@Component
public class CsrfInterceptor implements HandlerInterceptor {

    // Authorized frontend origin
    private final String frontendUrl;

    // Read-only and preflight HTTP methods
    private static final Set<String> SAFE_METHODS =
            Set.of("GET", "HEAD", "OPTIONS");

    // Constructor dependency injection
    public CsrfInterceptor(
            @Value("${app.frontend.url}") String frontendUrl) {

        this.frontendUrl = frontendUrl;
    }

    @Override
    public boolean preHandle(
            HttpServletRequest request,
            HttpServletResponse response,
            Object handler) {

        // Allow read-only and preflight requests
        if (SAFE_METHODS.contains(request.getMethod())) {
            return true;
        }

        // Retrieve the request origin
        String origin = request.getHeader("Origin");

        // Reject missing or unauthorized origins
        if (!frontendUrl.equals(origin)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Invalid request origin");
        }

        // Allow authorized requests
        return true;
    }
}