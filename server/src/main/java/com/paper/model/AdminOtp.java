package com.paper.model;

import jakarta.persistence.*;
import java.time.Instant;

// Maps this class to the admin_otps database table
@Entity
@Table(name = "admin_otps")
public class AdminOtp {

    // Auto-generated primary key
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Authorized admin email
    @Column(nullable = false, unique = true)
    private String email;

    // Store protected OTP instead of plain text
    @Column(nullable = false)
    private String otpHash;

    // OTP expiration time
    @Column(nullable = false)
    private Instant expiresAt;

    // Number of failed verification attempts
    @Column(nullable = false)
    private int attempts = 0;

    // Check whether OTP has already been used
    @Column(nullable = false)
    private boolean used = false;

    // OTP generation time
    @Column(nullable = false)
    private Instant createdAt;

    // Default constructor required by JPA
    public AdminOtp() {}

    // Getters and setters
    public Long getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getOtpHash() {
        return otpHash;
    }

    public void setOtpHash(String otpHash) {
        this.otpHash = otpHash;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(Instant expiresAt) {
        this.expiresAt = expiresAt;
    }

    public int getAttempts() {
        return attempts;
    }

    public void setAttempts(int attempts) {
        this.attempts = attempts;
    }

    public boolean isUsed() {
        return used;
    }

    public void setUsed(boolean used) {
        this.used = used;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}