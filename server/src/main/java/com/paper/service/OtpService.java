package com.paper.service;
import java.security.MessageDigest;
import com.paper.config.AdminConfig;
import com.paper.model.AdminOtp;
import com.paper.repository.AdminOtpRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import java.security.SecureRandom;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;

@Service
public class OtpService {

    private final AdminConfig adminConfig;
    private final AdminOtpRepository adminOtpRepository;
    private final EmailService emailService;

    // Load OTP configuration
    @Value("${otp.secret}")
    private String otpSecret;

    @Value("${otp.expiration}")
    private long otpExpiration;

    @Value("${otp.resend.cooldown}")
    private long resendCooldown;

    @Value("${otp.max.attempts}")
    private int maxAttempts;

    // Secure random generator for OTP
    private final SecureRandom secureRandom = new SecureRandom();

    // Constructor dependency injection
    public OtpService(
            AdminConfig adminConfig,
            AdminOtpRepository adminOtpRepository,
            EmailService emailService) {

        this.adminConfig = adminConfig;
        this.adminOtpRepository = adminOtpRepository;
        this.emailService = emailService;
    }

    // Generate, store and send OTP
    @Transactional
    public void sendOtp(String email) {

        email = email.trim();

        // Validate authorized admin email
        if (!adminConfig.isAuthorizedEmail(email)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Unauthorized email"
            );
        }

        Instant now = Instant.now();

        // Find existing OTP or create a new record
        AdminOtp adminOtp = adminOtpRepository
                .findLockedByEmail(email)
                .orElseGet(AdminOtp::new);

        // Prevent frequent OTP requests
        if (adminOtp.getCreatedAt() != null &&
            now.isBefore(
                adminOtp.getCreatedAt().plusMillis(resendCooldown)
            )) {

            throw new ResponseStatusException(
                HttpStatus.TOO_MANY_REQUESTS,
                "Please wait before requesting another OTP"
            );
        }

        // Generate a secure 6-digit OTP
        String otp = String.valueOf(
            100000 + secureRandom.nextInt(900000)
        );

        // Store protected OTP and reset verification status
        adminOtp.setEmail(email);
        adminOtp.setOtpHash(hashOtp(email, otp));
        adminOtp.setCreatedAt(now);
        adminOtp.setExpiresAt(now.plusMillis(otpExpiration));
        adminOtp.setAttempts(0);
        adminOtp.setUsed(false);

        // Save OTP record in MySQL
        adminOtpRepository.saveAndFlush(adminOtp);

        // Send OTP to admin email
        emailService.sendEmail(
            email,
            "Admin Login OTP",
            "Your login OTP is: " + otp +
            "\nThis OTP expires in 5 minutes." +
            "\nDo not share this OTP with anyone."
        );
    }

    // Verify the OTP entered by the admin
@Transactional(noRollbackFor = ResponseStatusException.class)
public void verifyOtp(String email, String otp) {

    email = email.trim();

    // Validate authorized admin email
    if (!adminConfig.isAuthorizedEmail(email)) {
        throw new ResponseStatusException(
            HttpStatus.FORBIDDEN,
            "Unauthorized email"
        );
    }

    // Retrieve and lock the OTP record
    AdminOtp adminOtp = adminOtpRepository
        .findLockedByEmail(email)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Please request an OTP first"
        ));

    // Check whether OTP is already used
    if (adminOtp.isUsed()) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "OTP already used"
        );
    }

    // Check whether OTP has expired
    if (!Instant.now().isBefore(adminOtp.getExpiresAt())) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "OTP has expired"
        );
    }

    // Check maximum verification attempts
    if (adminOtp.getAttempts() >= maxAttempts) {
        throw new ResponseStatusException(
            HttpStatus.TOO_MANY_REQUESTS,
            "Maximum attempts reached. Request a new OTP"
        );
    }

    // Generate HMAC for the entered OTP
    String enteredOtpHash = hashOtp(email, otp);

    // Securely compare entered and stored OTP hashes
    boolean isValid = MessageDigest.isEqual(
        enteredOtpHash.getBytes(StandardCharsets.UTF_8),
        adminOtp.getOtpHash().getBytes(StandardCharsets.UTF_8)
    );

    // Increase failed attempts if OTP is incorrect
    if (!isValid) {

        adminOtp.setAttempts(adminOtp.getAttempts() + 1);
        adminOtpRepository.save(adminOtp);

        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Invalid OTP"
        );
    }

    // Mark OTP as used to prevent reuse
    adminOtp.setUsed(true);

    // Update the OTP record in MySQL
    adminOtpRepository.save(adminOtp);
}
    // Protect OTP using HMAC-SHA256
    private String hashOtp(String email, String otp) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");

            byte[] secret = Base64.getDecoder()
                    .decode(otpSecret);

            SecretKeySpec secretKey = new SecretKeySpec(
                secret,
                "HmacSHA256"
            );

            mac.init(secretKey);

            byte[] hash = mac.doFinal(
                (email + ":" + otp)
                    .getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getEncoder()
                    .encodeToString(hash);

        } catch (Exception e) {
            throw new IllegalStateException(
                "OTP hashing failed", e
            );
        }
    }
}