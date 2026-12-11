package com.paper.dto;

import java.time.Instant;

// Defines the response structure for authenticated admin
public record AdminResponse(

    // Indicates whether authentication is successful
    boolean success,

    // Authenticated admin email
    String email,

    // Role of the authenticated user
    String role,

    // Expiration time of the current login session
    Instant expiresAt

) {}