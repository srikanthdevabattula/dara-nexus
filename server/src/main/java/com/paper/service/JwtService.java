package com.paper.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;

import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {

    private final SecretKey signingKey;
    private final long jwtExpiration;

    // Load JWT configuration when the application starts
    public JwtService(
            @Value("${jwt.secret}") String jwtSecret,
            @Value("${jwt.expiration}") long jwtExpiration) {

        // Decode Base64 secret and create signing key
        this.signingKey = Keys.hmacShaKeyFor(
            Decoders.BASE64.decode(jwtSecret)
        );

        this.jwtExpiration = jwtExpiration;
    }

    // Generate JWT after successful OTP verification
    public String generateToken(String email) {

        Instant now = Instant.now();

        return Jwts.builder()

            // Store admin email as token subject
            .subject(email)

            // Unique identifier for each login session
            .id(UUID.randomUUID().toString())

            // Store admin role
            .claim("role", "ADMIN")

            // Token generation time
            .issuedAt(Date.from(now))

            // Token expiration time
            .expiration(
                Date.from(now.plusMillis(jwtExpiration))
            )

            // Sign token using HS256 algorithm
            .signWith(signingKey, Jwts.SIG.HS256)

            // Convert into JWT string
            .compact();
    }

    // Validate signature, expiration and extract claims
    private Claims extractClaims(String token) {

        return Jwts.parser()
            .verifyWith(signingKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }

    // Extract admin email from JWT
    public String extractEmail(String token) {
        return extractClaims(token).getSubject();
    }

    // Extract unique session ID from JWT
    public String extractSessionId(String token) {
        return extractClaims(token).getId();
    }

    // Extract token expiration time
    public Instant extractExpiration(String token) {
        return extractClaims(token)
            .getExpiration()
            .toInstant();
    }

    // Check whether JWT is valid
    public boolean isTokenValid(String token) {

        try {
            extractClaims(token);
            return true;

        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}