
package com.paper.controllers;

import java.time.LocalDate;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.paper.dto.ExamRequest;
import com.paper.enums.ExamStatus;
import com.paper.service.ExamService;

import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Valid;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import tools.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/v1/exams")
@RequiredArgsConstructor
@Slf4j
@Validated
public class ExamController {

	private final ExamService examService;
	private final ObjectMapper objectMapper;
	private final Validator validator;

	// 1. Create Exam
	@PostMapping(consumes = "multipart/form-data")
	public ResponseEntity<Map<String, Object>> createExam(@RequestParam("exam") String examJson,
			@RequestParam("file") MultipartFile file) throws Exception {

		ExamRequest request = objectMapper.readValue(examJson.getBytes(java.nio.charset.Charset.forName("UTF-8")),
				ExamRequest.class);
		var violations = validator.validate(request);

		if (!violations.isEmpty()) {
			throw new ConstraintViolationException(violations);
		}

		log.info("Creating exam: {}", request.getExamCode());

		Map<String, Object> response = examService.createExam(request, file);

		return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}

	// 2. Get All Exams
	@GetMapping
	public ResponseEntity<Page<Map<String, Object>>> getAllExams(@RequestParam(required = false) ExamStatus status,
			@RequestParam(required = false) Long collegeId, @RequestParam(required = false) LocalDate examDate,
			@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {

		log.info("Fetching exams");

		return ResponseEntity.ok(examService.getAllExams(status, collegeId, examDate, page, size));
	}

	// 3. Get Exam By ID
	@GetMapping("/{id}")
	public ResponseEntity<Map<String, Object>> getExamById(@PathVariable Long id) {

		log.info("Fetching exam ID: {}", id);

		return ResponseEntity.ok(examService.getExamById(id));
	}

	// 4. Update Exam
	@PutMapping(value = "/{id}", consumes = "multipart/form-data")
	public ResponseEntity<Map<String, Object>> updateExam(@PathVariable Long id,
			@Valid @RequestPart("exam") ExamRequest request,
			@RequestPart(value = "file", required = false) MultipartFile file) {

		log.info("Updating exam ID: {}", id);

		return ResponseEntity.ok(examService.updateExam(id, request, file));
	}

	// 5. Cancel Exam
	@PatchMapping("/{id}/cancel")
	public ResponseEntity<String> cancelExam(@PathVariable Long id) {

		log.info("Cancelling exam ID: {}", id);

		examService.cancelExam(id);

		return ResponseEntity.ok("Exam cancelled successfully");
	}
}
