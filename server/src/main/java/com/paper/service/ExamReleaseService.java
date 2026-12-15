package com.paper.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import com.paper.enums.ExamStatus;
import com.paper.model.CollegeModel;
import com.paper.model.Exam;
import com.paper.model.ExamCollege;
import com.paper.repository.CollegeRepository;
import com.paper.repository.ExamCollegeRepository;
import com.paper.repository.ExamRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExamReleaseService {

	private final ExamRepository examRepository;
	private final ExamCollegeRepository examCollegeRepository;
	private final CollegeRepository collegeRepository;
	private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

	@Value("${resend.api.key}")
	private String resendApiKey;

	@Value("${resend.from.email}")
	private String resendFromEmail;

	private static final String RESEND_API_URL = "https://api.resend.com/emails";

	private final RestTemplate restTemplate = new RestTemplate();

	private final SecureRandom secureRandom = new SecureRandom();

	// PROCESS SCHEDULED EXAMS

	@Transactional
	public void processScheduledExams() {

		LocalDateTime now = LocalDateTime.now();

		List<Exam> scheduledExams = examRepository.findByStatusAndDownloadStartLessThanEqual(ExamStatus.SCHEDULED, now);

		for (Exam exam : scheduledExams) {

			try {
				processExamRelease(exam.getId());
			} catch (Exception ex) {
				log.error("Failed to process exam release. Exam ID: {}", exam.getId(), ex);
			}
		}
	}

	// RELEASE ONE EXAM

	@Transactional
	public void processExamRelease(Long examId) {

		Exam exam = examRepository.findById(examId).orElse(null);

		if (exam == null || exam.getStatus() != ExamStatus.SCHEDULED) {
			return;
		}

		LocalDateTime now = LocalDateTime.now();

		// Do not release an exam after its download window has ended.
		if (!now.isBefore(exam.getDownloadEnd())) {
			expireExam(exam);
			return;
		}

		if (now.isBefore(exam.getDownloadStart())) {
			return;
		}

		List<ExamCollege> assignments = examCollegeRepository.findByExamId(examId);

		boolean allEmailsSent = true;

		for (ExamCollege assignment : assignments) {

			// Skip colleges that have already received their email.
			if (assignment.getEmailSentAt() != null) {
				continue;
			}

			try {
				sendCollegeExamPassword(exam, assignment);

			} catch (Exception ex) {

				allEmailsSent = false;

				log.error("Email failed for exam ID {} and college ID {}. " + "It will be retried.", examId,
						assignment.getCollegeId(), ex);
			}
		}

		// Reload assignments to verify the result after email attempts.
		List<ExamCollege> updatedAssignments = examCollegeRepository.findByExamId(examId);

		boolean everyCollegeReceivedEmail = !updatedAssignments.isEmpty()
				&& updatedAssignments.stream().allMatch(a -> a.getEmailSentAt() != null);

		if (everyCollegeReceivedEmail && allEmailsSent) {

			exam.setStatus(ExamStatus.RELEASED);
			examRepository.save(exam);

			log.info("Exam released successfully. Exam ID: {}", examId);
		} else {

			log.warn("Exam release is incomplete. Failed or pending emails " + "will be retried. Exam ID: {}", examId);
		}
	}

	// GENERATE PASSWORD AND SEND EMAIL

	private void sendCollegeExamPassword(Exam exam, ExamCollege assignment) {

		CollegeModel college = collegeRepository.findById(assignment.getCollegeId())
				.orElseThrow(() -> new IllegalStateException("College not found: " + assignment.getCollegeId()));

		if (college.getOfficialEmail() == null || college.getOfficialEmail().isBlank()) {
			throw new IllegalStateException("College official email is missing");
		}

		// Generate a unique temporary password for this college.
		String temporaryPassword = generateTemporaryPassword();

		// Store only the BCrypt hash, never the original password.
		String passwordHash = passwordEncoder.encode(temporaryPassword);

		// Send email first. Access is enabled only after successful delivery.
		sendResendEmail(college.getOfficialEmail(), college.getCollegeName(), exam, temporaryPassword);

		// Update access details only after successful email delivery.
		assignment.setPasswordHash(passwordHash);
		assignment.setEmailSentAt(LocalDateTime.now());
		assignment.setAccessEnabled(true);

		examCollegeRepository.save(assignment);

		log.info("Exam password email sent successfully. Exam ID: {}, College ID: {}", exam.getId(),
				assignment.getCollegeId());
	}

	// GENERATE SECURE RANDOM PASSWORD

	private String generateTemporaryPassword() {

		byte[] randomBytes = new byte[18];

		secureRandom.nextBytes(randomBytes);

		return Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
	}

	// SEND EMAIL USING RESEND API

	private void sendResendEmail(String recipientEmail, String collegeName, Exam exam, String temporaryPassword) {

		HttpHeaders headers = new HttpHeaders();

		headers.setContentType(MediaType.APPLICATION_JSON);
		headers.setBearerAuth(resendApiKey);

		String subject = "Exam Paper Access Credentials - " + exam.getExamName();

		String htmlBody = """
				<!DOCTYPE html>
				<html>
				<body>
				    <h2>Exam Paper Access Details</h2>

				    <p>Dear %s,</p>

				    <p>Your examination paper is now available for download.</p>

				    <p><b>Exam Name:</b> %s</p>
				    <p><b>Exam Code:</b> %s</p>
				    <p><b>Subject:</b> %s</p>

				    <p><b>Download Start:</b> %s</p>
				    <p><b>Download End:</b> %s</p>

				    <p><b>Temporary Password:</b> %s</p>

				    <p>Please keep this password confidential.</p>

				    <p>Regards,<br/>Examination Administration Team</p>
				</body>
				</html>
				""".formatted(escapeHtml(collegeName), escapeHtml(exam.getExamName()), escapeHtml(exam.getExamCode()),
				escapeHtml(exam.getSubjectName()), exam.getDownloadStart(), exam.getDownloadEnd(),
				escapeHtml(temporaryPassword));

		Map<String, Object> emailRequest = Map.of("from", resendFromEmail, "to", List.of(recipientEmail), "subject",
				subject, "html", htmlBody);

		HttpEntity<Map<String, Object>> request = new HttpEntity<>(emailRequest, headers);

		try {

			ResponseEntity<String> response = restTemplate.exchange(RESEND_API_URL, HttpMethod.POST, request,
					String.class);

			if (!response.getStatusCode().is2xxSuccessful()) {
				throw new IllegalStateException("Resend email API returned: " + response.getStatusCode());
			}

		} catch (RestClientException ex) {

			log.error("Resend email delivery failed for {}", recipientEmail, ex);

			throw new IllegalStateException("Unable to send exam access email", ex);
		}
	}

	// PROCESS EXPIRED EXAMS

	@Transactional
	public void processExpiredExams() {

		LocalDateTime now = LocalDateTime.now();

		List<Exam> releasedExams = examRepository.findByStatusAndDownloadEndLessThanEqual(ExamStatus.RELEASED, now);

		for (Exam exam : releasedExams) {

			try {
				expireExamById(exam.getId());
			} catch (Exception ex) {
				log.error("Failed to expire exam ID {}", exam.getId(), ex);
			}
		}

		// Also expire scheduled exams whose download window ended
		// before all college emails could be delivered.
		List<Exam> scheduledExams = examRepository.findByStatusAndDownloadEndLessThanEqual(ExamStatus.SCHEDULED, now);

		for (Exam exam : scheduledExams) {

			try {
				expireExamById(exam.getId());
			} catch (Exception ex) {
				log.error("Failed to expire scheduled exam ID {}", exam.getId(), ex);
			}
		}
	}

	// EXPIRE EXAM BY ID

	@Transactional
	public void expireExamById(Long examId) {

		Exam exam = examRepository.findById(examId).orElse(null);

		if (exam == null) {
			return;
		}

		if (exam.getStatus() != ExamStatus.RELEASED && exam.getStatus() != ExamStatus.SCHEDULED) {
			return;
		}

		if (LocalDateTime.now().isBefore(exam.getDownloadEnd())) {
			return;
		}

		expireExam(exam);
	}

	// DISABLE ACCESS AND EXPIRE EXAM

	private void expireExam(Exam exam) {

		exam.setStatus(ExamStatus.EXPIRED);

		List<ExamCollege> assignments = examCollegeRepository.findByExamId(exam.getId());

		for (ExamCollege assignment : assignments) {

			assignment.setAccessEnabled(false);
			assignment.setPasswordHash(null);
		}

		examCollegeRepository.saveAll(assignments);
		examRepository.save(exam);

		log.info("Exam expired successfully. Exam ID: {}", exam.getId());
	}

	// BASIC HTML ESCAPING

	private String escapeHtml(String value) {

		if (value == null) {
			return "";
		}

		return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;")
				.replace("'", "&#39;");
	}
}