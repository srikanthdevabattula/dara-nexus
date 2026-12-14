package com.paper.service;

import com.paper.config.AdminConfig;
import com.paper.dto.AdminResponse;
import com.paper.model.AdminSession;
import com.paper.repository.AdminSessionRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;

@Service
public class AuthService {

    private final OtpService otpService;
    private final JwtService jwtService;
    private final AdminSessionRepository adminSessionRepository;
    private final AdminConfig adminConfig;

    // Constructor dependency injection
    public AuthService(
            OtpService otpService,
            JwtService jwtService,
            AdminSessionRepository adminSessionRepository,
            AdminConfig adminConfig) {

        this.otpService = otpService;
        this.jwtService = jwtService;
        this.adminSessionRepository = adminSessionRepository;
        this.adminConfig = adminConfig;
    }

    // Verify OTP and create an authenticated session
    @Transactional(noRollbackFor = ResponseStatusException.class)
    public String login(String email, String otp) {

        email = email.trim();

        // Verify OTP and mark it as used
        otpService.verifyOtp(email, otp);

        // Generate JWT token
        String token = jwtService.generateToken(email);

        // Create a new admin session
        AdminSession session = new AdminSession();

        session.setSessionId(
            jwtService.extractSessionId(token)
        );

        session.setEmail(email);
        session.setCreatedAt(Instant.now());

        session.setExpiresAt(
            jwtService.extractExpiration(token)
        );

        session.setRevoked(false);

        // Save session in MySQL
        adminSessionRepository.save(session);

        return token;
    }

    // Revoke the current admin login session
@Transactional
public void logout(String token) {

    // If cookie is missing, admin is already logged out
    if (token == null || token.isBlank()) {
        return;
    }

    // Check JWT signature and expiration
    if (!jwtService.isTokenValid(token)) {
        return;
    }

    // Extract admin email and unique session ID
    String email = jwtService.extractEmail(token);
    String sessionId = jwtService.extractSessionId(token);

    // Verify authorized admin email
    if (!adminConfig.isAuthorizedEmail(email)) {
        return;
    }

    // Check whether session ID is available
    if (sessionId == null || sessionId.isBlank()) {
        return;
    }

    // Find and lock the session in MySQL
    adminSessionRepository
        .findLockedBySessionId(sessionId)
        .ifPresent(session -> {

            // Verify session ownership
            // Ignore sessions that are already revoked
            if (!email.equals(session.getEmail())
                    || session.isRevoked()) {
                return;
            }

            // Revoke the current session
            session.setRevoked(true);

            // Record the logout time
            session.setRevokedAt(Instant.now());

            // Update the session in MySQL
            adminSessionRepository.save(session);
        });
}

    // Validate JWT and return authenticated admin details
    @Transactional(readOnly = true)
    public AdminResponse getCurrentAdmin(String token) {

        // Check whether JWT cookie is missing
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Authentication required"
            );
        }

        // Validate JWT signature and expiration
        if (!jwtService.isTokenValid(token)) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid or expired token"
            );
        }

        // Extract email and session ID from JWT
        String email = jwtService.extractEmail(token);
        String sessionId = jwtService.extractSessionId(token);

        // Verify authorized admin email
        if (!adminConfig.isAuthorizedEmail(email)) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Unauthorized admin"
            );
        }

        // Check whether JWT contains a session ID
        if (sessionId == null || sessionId.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid session"
            );
        }

        // Find the session in MySQL
        AdminSession session = adminSessionRepository
            .findBySessionId(sessionId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Session not found"
            ));

        // Verify that session belongs to the same admin
        if (!email.equals(session.getEmail())) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid session"
            );
        }

        // Check whether the session is revoked
        if (session.isRevoked()) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Session has been revoked"
            );
        }

        // Check whether the session has expired
        if (!session.getExpiresAt().isAfter(Instant.now())) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Session has expired"
            );
        }

        // Return authenticated admin details
        return new AdminResponse(
            true,
            email,
            "ADMIN",
            session.getExpiresAt()
        );
    }
}