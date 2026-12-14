package com.paper.model;

import jakarta.persistence.*;
import java.time.Instant;

// Maps this class to the admin_sessions database table
@Entity
@Table(name = "admin_sessions")
public class AdminSession {

    // Auto-generated primary key
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Unique session ID generated inside the JWT (jti)
    @Column(nullable = false, unique = true, length = 36)
    private String sessionId;

    // Authorized admin email
    @Column(nullable = false)
    private String email;

    // Session creation time
    @Column(nullable = false)
    private Instant createdAt;

    // Session expiration time
    @Column(nullable = false)
    private Instant expiresAt;

    // Indicates whether the session has been revoked
    @Column(nullable = false)
    private boolean revoked = false;

    // Stores logout or revocation time
    private Instant revokedAt;

    // Default constructor required by JPA
    public AdminSession() {}

    // Getters and setters
    public Long getId() {
        return id;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(Instant expiresAt) {
        this.expiresAt = expiresAt;
    }

    public boolean isRevoked() {
        return revoked;
    }

    public void setRevoked(boolean revoked) {
        this.revoked = revoked;
    }

    public Instant getRevokedAt() {
        return revokedAt;
    }

    public void setRevokedAt(Instant revokedAt) {
        this.revokedAt = revokedAt;
    }
}