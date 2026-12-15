
package com.paper.service;

import java.time.LocalDate;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.web.multipart.MultipartFile;

import com.paper.dto.ExamRequest;
import com.paper.enums.ExamStatus;

public interface ExamService {

	// Create exam
	Map<String, Object> createExam(ExamRequest request, MultipartFile file, Long createdBy);

	// Support controller call without createdBy
	default Map<String, Object> createExam(ExamRequest request, MultipartFile file) {

		return createExam(request, file, null);
	}

	// Get all exams with filters
	Page<Map<String, Object>> getAllExams(ExamStatus status, Long collegeId, LocalDate examDate, int page, int size);

	// Support controller call without examDate
	default Page<Map<String, Object>> getAllExams(ExamStatus status, Long collegeId, int page, int size) {

		return getAllExams(status, collegeId, null, page, size);
	}

	// Get exam by ID
	Map<String, Object> getExamById(Long id);

	// Update exam
	Map<String, Object> updateExam(Long id, ExamRequest request, MultipartFile file);

	// Cancel exam
	Map<String, Object> cancelExam(Long id);
}
