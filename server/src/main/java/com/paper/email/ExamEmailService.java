
package com.paper.email;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class ExamEmailService {

	private final JavaMailSender mailSender;

	@Value("${spring.mail.username}")
	private String senderEmail;

	public void sendExamCredentials(String collegeEmail, String examCode, String password, String downloadStart,
			String downloadEnd) {

		SimpleMailMessage message = new SimpleMailMessage();

		message.setFrom(senderEmail);
		message.setTo(collegeEmail);

		message.setSubject("Examination Paper Access Credentials");

		message.setText("Dear College,\n\n" + "Your examination paper is ready for access.\n\n" + "Exam Code: "
				+ examCode + "\n" + "Temporary Password: " + password + "\n" + "Download Start: " + downloadStart + "\n"
				+ "Download End: " + downloadEnd + "\n\n" + "Please keep these credentials confidential.");

		mailSender.send(message);
	}
}
