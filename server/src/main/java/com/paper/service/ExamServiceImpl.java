package com.paper.service;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.paper.dto.ExamRequest;
import com.paper.encryption.FileEncryptionService;
import com.paper.enums.ExamStatus;
import com.paper.model.CollegeModel;
import com.paper.model.Exam;
import com.paper.model.ExamCollege;
import com.paper.repository.CollegeRepository;
import com.paper.repository.ExamCollegeRepository;
import com.paper.repository.ExamRepository;
import com.paper.service.ExamService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ExamServiceImpl implements ExamService {

	private final ExamRepository examRepository;
	private final ExamCollegeRepository examCollegeRepository;
	private final CollegeRepository collegeRepository;
	private final FileEncryptionService fileEncryptionService;

	private static final long MAX_FILE_SIZE = 20 * 1024 * 1024;

	// CREATE EXAM

	public Map<String, Object> createExam(ExamRequest request, MultipartFile file, Long createdBy) {

		validateRequest(request);
		validatePdf(file);
		validateColleges(request.getCollegeIds());

		if (examRepository.existsByExamCodeIgnoreCase(request.getExamCode().trim())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Exam code already exists");
		}

		try {
			FileEncryptionService.EncryptedFile encryptedFile = fileEncryptionService.encrypt(file);

			Exam exam = Exam.builder().examName(request.getExamName().trim()).examCode(request.getExamCode().trim())
					.subjectName(request.getSubjectName().trim()).subjectCode(request.getSubjectCode().trim())
					.examDate(request.getExamDate()).downloadStart(request.getDownloadStart())
					.downloadEnd(request.getDownloadEnd()).paperFilePath(encryptedFile.filePath())
					.iv(encryptedFile.iv()).authTag(encryptedFile.authTag()).status(ExamStatus.SCHEDULED)
					.createdBy(createdBy).build();

			Exam savedExam = examRepository.save(exam);

			List<ExamCollege> assignments = new ArrayList<>();

			for (Long collegeId : request.getCollegeIds()) {
				ExamCollege assignment = ExamCollege.builder().exam(savedExam).collegeId(collegeId).accessEnabled(false)
						.build();

				assignments.add(assignment);
			}

			examCollegeRepository.saveAll(assignments);

			log.info("Exam created successfully. Exam ID: {}", savedExam.getId());

			return examDetails(savedExam);

		} catch (ResponseStatusException ex) {
			throw ex;
		} catch (Exception e) {
			log.error("Error while creating exam: ", e);

			throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
					"Unable to create exam: " + e.getMessage(), e);
		}
	}

	// GET ALL EXAMS WITH FILTERS AND PAGINATION

	@Transactional(readOnly = true)
	public Page<Map<String, Object>> getAllExams(ExamStatus status, Long collegeId, LocalDate examDate, int page,
			int size) {

		if (page < 0 || size <= 0 || size > 100) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid pagination values");
		}

		List<Exam> exams = examRepository.findAll();

		if (status != null) {
			exams = exams.stream().filter(exam -> exam.getStatus() == status).toList();
		}

		if (collegeId != null) {
			List<Long> assignedExamIds = examCollegeRepository.findByCollegeId(collegeId).stream()
					.map(assignment -> assignment.getExam().getId()).distinct().toList();

			exams = exams.stream().filter(exam -> assignedExamIds.contains(exam.getId())).toList();
		}

		if (examDate != null) {
			exams = exams.stream().filter(exam -> exam.getExamDate().toLocalDate().equals(examDate)).toList();
		}

		exams = exams.stream().sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt())).toList();

		Pageable pageable = PageRequest.of(page, size);

		int start = (int) pageable.getOffset();
		int end = Math.min(start + size, exams.size());

		List<Map<String, Object>> response = start >= exams.size() ? List.of()
				: exams.subList(start, end).stream().map(this::examDetails).toList();

		return new PageImpl<>(response, pageable, exams.size());
	}

	// BACKWARD-COMPATIBLE OVERLOAD WITHOUT EXAM DATE FILTER

	public Page<Map<String, Object>> getAllExams(ExamStatus status, Long collegeId, int page, int size) {

		return getAllExams(status, collegeId, null, page, size);
	}

	// GET EXAM BY ID

	@Transactional(readOnly = true)
	public Map<String, Object> getExamById(Long id) {

		Exam exam = examRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Exam not found"));

		Map<String, Object> response = examDetails(exam);

		List<Map<String, Object>> colleges = examCollegeRepository.findByExamId(id).stream().map(assignment -> {
			Map<String, Object> college = new HashMap<>();
			college.put("id", assignment.getId());
			college.put("collegeId", assignment.getCollegeId());
			college.put("accessEnabled", assignment.isAccessEnabled());
			college.put("emailSentAt", assignment.getEmailSentAt());
			college.put("downloadedAt", assignment.getDownloadedAt());
			return college;
		}).toList();

		response.put("assignedColleges", colleges);

		return response;
	}

	// UPDATE EXAM

	public Map<String, Object> updateExam(Long id, ExamRequest request, MultipartFile file) {

		Exam exam = examRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Exam not found"));

		if (exam.getStatus() != ExamStatus.SCHEDULED) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Only scheduled exams can be updated");
		}

		validateRequest(request);
		validateColleges(request.getCollegeIds());

		if (examRepository.existsByExamCodeIgnoreCase(request.getExamCode().trim())
				&& !exam.getExamCode().equalsIgnoreCase(request.getExamCode().trim())) {

			throw new ResponseStatusException(HttpStatus.CONFLICT, "Exam code already exists");
		}

		exam.setExamName(request.getExamName().trim());
		exam.setExamCode(request.getExamCode().trim());
		exam.setSubjectName(request.getSubjectName().trim());
		exam.setSubjectCode(request.getSubjectCode().trim());
		exam.setExamDate(request.getExamDate());
		exam.setDownloadStart(request.getDownloadStart());
		exam.setDownloadEnd(request.getDownloadEnd());

		if (file != null && !file.isEmpty()) {
			validatePdf(file);

			try {
				FileEncryptionService.EncryptedFile encryptedFile = fileEncryptionService.encrypt(file);

				exam.setPaperFilePath(encryptedFile.filePath());
				exam.setIv(encryptedFile.iv());
				exam.setAuthTag(encryptedFile.authTag());

			} catch (Exception ex) {
				log.error("Error encrypting replacement exam paper", ex);
				throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
						"Unable to encrypt replacement exam paper");
			}
		}

		Exam updatedExam = examRepository.save(exam);

		// Replace college assignments only while the exam is scheduled.
		examCollegeRepository.deleteByExamId(id);

		List<ExamCollege> assignments = request.getCollegeIds().stream().map(
				collegeId -> ExamCollege.builder().exam(updatedExam).collegeId(collegeId).accessEnabled(false).build())
				.toList();

		examCollegeRepository.saveAll(assignments);

		log.info("Exam updated successfully. Exam ID: {}", id);

		return examDetails(updatedExam);
	}

	// CANCEL EXAM

	public Map<String, Object> cancelExam(Long id) {

		Exam exam = examRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Exam not found"));

		if (exam.getStatus() != ExamStatus.SCHEDULED) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Only scheduled exams can be cancelled");
		}

		exam.setStatus(ExamStatus.CANCELLED);
		examRepository.save(exam);

		List<ExamCollege> assignments = examCollegeRepository.findByExamId(id);

		for (ExamCollege assignment : assignments) {
			assignment.setAccessEnabled(false);
			assignment.setPasswordHash(null);
		}

		examCollegeRepository.saveAll(assignments);

		log.info("Exam cancelled successfully. Exam ID: {}", id);

		return examDetails(exam);
	}

	// VALIDATE REQUEST

	private void validateRequest(ExamRequest request) {

		if (request == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Exam request is required");
		}

		if (request.getExamDate() == null || request.getDownloadStart() == null || request.getDownloadEnd() == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Exam dates are required");
		}

		if (!request.getDownloadStart().isBefore(request.getDownloadEnd())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Download start must be before download end");
		}

		if (!request.getExamDate().isAfter(LocalDateTime.now())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Exam date must be in the future");
		}

		if (request.getCollegeIds() == null || request.getCollegeIds().isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select at least one college");
		}

		if (request.getCollegeIds().stream().anyMatch(Objects::isNull)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "College IDs cannot contain null values");
		}

		if (request.getCollegeIds().stream().distinct().count() != request.getCollegeIds().size()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Duplicate college IDs are not allowed");
		}
	}

	// VALIDATE ACTIVE COLLEGES

	private void validateColleges(List<Long> collegeIds) {

		List<CollegeModel> activeColleges = collegeRepository.findAllByIdInAndActiveTrue(collegeIds);

		if (activeColleges.size() != collegeIds.size()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"One or more colleges do not exist or are inactive");
		}
	}

	// VALIDATE PDF

	private void validatePdf(MultipartFile file) {

		if (file == null || file.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "PDF file is required");
		}

		if (file.getSize() > MAX_FILE_SIZE) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "PDF file must not exceed 20 MB");
		}

		String filename = file.getOriginalFilename();

		if (filename == null || !filename.toLowerCase().endsWith(".pdf")) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PDF files are allowed");
		}

		try {
			byte[] header = new byte[5];

			try (var inputStream = file.getInputStream()) {
				if (inputStream.read(header) != 5) {
					throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid PDF file");
				}
			}

			if (header[0] != '%' || header[1] != 'P' || header[2] != 'D' || header[3] != 'F' || header[4] != '-') {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded file is not a valid PDF");
			}

		} catch (IOException ex) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to read uploaded PDF");
		}
	}

	// SAFE EXAM RESPONSE - NEVER RETURN ENCRYPTED FILE PATH OR KEY DATA

	private Map<String, Object> examDetails(Exam exam) {

		Map<String, Object> response = new HashMap<>();

		response.put("id", exam.getId());
		response.put("examName", exam.getExamName());
		response.put("examCode", exam.getExamCode());
		response.put("subjectName", exam.getSubjectName());
		response.put("subjectCode", exam.getSubjectCode());
		response.put("examDate", exam.getExamDate());
		response.put("downloadStart", exam.getDownloadStart());
		response.put("downloadEnd", exam.getDownloadEnd());
		response.put("status", exam.getStatus());
		response.put("createdBy", exam.getCreatedBy());
		response.put("createdAt", exam.getCreatedAt());
		response.put("updatedAt", exam.getUpdatedAt());

		return response;
	}
}