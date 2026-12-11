package com.paper.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

// Receives and validates the admin email from the request body
public record SendOtpRequest(

    // Email must not be empty or null
    @NotBlank(message = "Email is required")

    // Validate the email format
    @Email(message = "Invalid email address")
    String email

) {}