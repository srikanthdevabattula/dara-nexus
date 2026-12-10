package project.boot.controllers;

import project.boot.dto.HealthResponse;
import project.boot.service.HealthService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;

@RestController
@RequestMapping("/api/v1")
public class HealthController {

    private final HealthService healthService;

    public HealthController(HealthService healthService) {
        this.healthService = healthService;
    }

    @GetMapping("/health")
    public ResponseEntity<HealthResponse> checkHealth() {

        boolean dbConnected = healthService.checkDatabase();

        HealthResponse response = new HealthResponse(
            dbConnected ? "UP" : "DOWN",
            dbConnected ? "UP" : "DOWN",
            Instant.now()
        );

        return ResponseEntity
                .status(dbConnected
                    ? HttpStatus.OK
                    : HttpStatus.SERVICE_UNAVAILABLE)
                .body(response);
    }
}