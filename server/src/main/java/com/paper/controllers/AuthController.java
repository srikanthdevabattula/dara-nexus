package com.paper.controllers;

import com.paper.dto.SendOtpRequest;
import com.paper.dto.VerifyOtpRequest;
import com.paper.dto.AdminResponse;
import com.paper.service.OtpService;
import com.paper.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final OtpService otpService;
    private final AuthService authService;

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    // Constructor dependency injection
    public AuthController(
            OtpService otpService,
            AuthService authService) {

        this.otpService = otpService;
        this.authService = authService;
    }

    // API 1: Send OTP
    @PostMapping("/send-otp")
    public ResponseEntity<Map<String, Object>> sendOtp(
            @Valid @RequestBody SendOtpRequest request) {

        otpService.sendOtp(request.email());

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "OTP sent successfully"));
    }

    // API 2: Verify OTP and login
    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(
            @Valid @RequestBody VerifyOtpRequest request) {

        // Verify OTP and generate JWT
        String token = authService.login(
                request.email(),
                request.otp());

        // Create authentication cookie
        ResponseCookie cookie = ResponseCookie
                .from("admin_token", token)
                .httpOnly(true)
                .secure(true)
                .sameSite("Strict")
                .path("/")
                .maxAge(Duration.ofMillis(jwtExpiration))
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(Map.of(
                        "success", true,
                        "message", "Login successful"));
    }

    // API 3: Get current authenticated admin
    @GetMapping("/me")
    public ResponseEntity<AdminResponse> getCurrentAdmin(

            // Extract JWT from the authentication cookie
            @CookieValue(name = "admin_token", required = false) String token) {

        // Validate JWT and database session
        AdminResponse response = authService.getCurrentAdmin(token);

        // Return authenticated admin details
        return ResponseEntity.ok(response);
    }

    // API 4: Logout admin
    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(

            // Extract JWT from authentication cookie
            @CookieValue(name = "admin_token", required = false) String token) {

        // Revoke the current session in MySQL
        authService.logout(token);

        // Create an expired cookie to remove the existing JWT
        ResponseCookie cookie = ResponseCookie
                .from("admin_token", "")
                .httpOnly(true)
                .secure(true)
                .sameSite("Strict")
                .path("/")

                // Expire the cookie immediately
                .maxAge(Duration.ZERO)

                .build();

        // Return logout response and clear the cookie
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(Map.of(
                        "success", true,
                        "message", "Logout successful"));
    }

}