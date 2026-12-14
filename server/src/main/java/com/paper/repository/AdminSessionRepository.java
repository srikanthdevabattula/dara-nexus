package com.paper.repository;

import com.paper.model.AdminSession;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;

import java.util.Optional;

// Handles database operations for admin login sessions
@Repository
public interface AdminSessionRepository
        extends JpaRepository<AdminSession, Long> {

    // Find a session using the unique JWT session ID
    Optional<AdminSession> findBySessionId(String sessionId);

    // Find and lock a session during logout or revocation
    // Prevent simultaneous requests from modifying the session
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<AdminSession> findLockedBySessionId(String sessionId);
}