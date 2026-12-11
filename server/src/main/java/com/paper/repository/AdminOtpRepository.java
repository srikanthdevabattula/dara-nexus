package com.paper.repository;

import com.paper.model.AdminOtp;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;

import java.util.Optional;

// Handles database operations for admin OTPs
@Repository
public interface AdminOtpRepository
        extends JpaRepository<AdminOtp, Long> {

    // Find OTP record using admin email
    Optional<AdminOtp> findByEmail(String email);

    // Lock the OTP record during verification or update
    // Prevent simultaneous requests from modifying the same record
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<AdminOtp> findLockedByEmail(String email);
}