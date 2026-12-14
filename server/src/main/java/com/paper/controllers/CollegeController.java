
package com.paper.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;

import com.paper.dto.CollegeRequest;
import com.paper.dto.CollegeResponse;
import com.paper.service.CollegeService;

@RestController
@RequestMapping("/api/v1")
@Slf4j
public class CollegeController {

    private final CollegeService collegeService;

    // Constructor Injection
    public CollegeController(CollegeService collegeService) {
        this.collegeService = collegeService;
    }

    // 1. Register College
    @PostMapping("/colleges")
    public ResponseEntity<CollegeResponse> registerCollege(
            @Valid @RequestBody CollegeRequest request) {

        log.info("Registering new college");

        CollegeResponse response = collegeService.registerCollege(request);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // 2. Get All Colleges
    @GetMapping("/colleges")
    public ResponseEntity<List<CollegeResponse>> getAllColleges() {

        log.info("Fetching all registered colleges");

        return ResponseEntity.ok(collegeService.getAllColleges());
    }

    // 3. Get College By ID
    @GetMapping("/colleges/{id}")
    public ResponseEntity<CollegeResponse> getCollegeById(
            @PathVariable Long id) {

        log.info("Fetching college with ID: {}", id);

        return ResponseEntity.ok(collegeService.getCollegeById(id));
    }

    // 4. Update College
    @PutMapping("/colleges/{id}")
    public ResponseEntity<CollegeResponse> updateCollege(
            @PathVariable Long id,
            @Valid @RequestBody CollegeRequest request) {

        log.info("Updating college with ID: {}", id);

        return ResponseEntity.ok(
                collegeService.updateCollege(id, request));
    }

    // 5. Delete College
    @DeleteMapping("/colleges/{id}")
    public ResponseEntity<String> deleteCollege(
            @PathVariable Long id) {

        log.info("Deleting college with ID: {}", id);

        collegeService.deleteCollege(id);

        return ResponseEntity.ok(
                "College deleted successfully with ID: " + id);
    }
}
