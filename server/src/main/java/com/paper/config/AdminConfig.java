package com.paper.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

// Registers this class as a Spring-managed component
// Spring automatically creates an object of this class
@Component
public class AdminConfig {

    // Hardcoded authorized admin email
    // This value cannot be reassigned
    private static final String ADMIN_EMAIL =
            "srikanth01107@gmail.com";

    // Stores the admin email received from .env
    private final String configuredEmail;

    // Constructor: executed when the Spring Boot application starts
    public AdminConfig(
            @Value("${admin.email}") String configuredEmail) {

        // Assign the email from application.properties
        // to the class variable
        this.configuredEmail = configuredEmail;

        // Compare the hardcoded email with the .env email
        if (!ADMIN_EMAIL.equals(configuredEmail)) {

            // Stop the backend startup if both emails do not match
            throw new IllegalStateException(
                "Admin email configuration mismatch"
            );
        }
    }

    // Validates the email entered by the admin during login
    public boolean isAuthorizedEmail(String email) {

        // Check 1: Entered email should not be null
        // Check 2: Entered email must match the hardcoded email
        // Check 3: Entered email must match the .env email
        // trim() removes leading and trailing spaces

        return email != null
                && ADMIN_EMAIL.equals(email.trim())
                && configuredEmail.equals(email.trim());
    }
}