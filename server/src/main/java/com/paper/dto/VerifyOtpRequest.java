package com.paper.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

// Receives and validates the OTP verification request
public record VerifyOtpRequest(

    // Validate admin email
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email address")
    String email,

    // OTP must contain exactly 6 digits
    @NotBlank(message = "OTP is required")
    @Pattern(
        regexp = "^[0-9]{6}$",
        message = "OTP must contain exactly 6 digits"
    )
    String otp

) {}