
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

	private final String frontendUrl;

	private static final Set<String> SAFE_METHODS = Set.of("GET", "HEAD", "OPTIONS");

	private static final Set<String> PUBLIC_PATHS = Set.of("/api/v1/auth/send-otp", "/api/v1/auth/verify-otp");

	public CsrfInterceptor(@Value("${app.frontend.url}") String frontendUrl) {
		this.frontendUrl = frontendUrl;
	}

	@Override
	public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {

		String path = request.getServletPath();

		if (SAFE_METHODS.contains(request.getMethod())) {
			return true;
		}

		if (PUBLIC_PATHS.contains(path)) {
			return true;
		}

		String origin = request.getHeader("Origin");

		// Allow requests without Origin (Postman and other API clients).
		// Validate Origin when supplied by a browser.
		if (origin != null && !frontendUrl.equals(origin)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid request origin");
		}

		return true;
	}
}
