package com.paper.dto;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ExamRequest {

	@NotBlank(message = "Exam name is required")
	private String examName;

	@NotBlank(message = "Exam code is required")
	private String examCode;

	@NotBlank(message = "Subject name is required")
	private String subjectName;

	@NotBlank(message = "Subject code is required")
	private String subjectCode;

	@NotNull(message = "Exam date is required")
	private LocalDateTime examDate;

	@NotNull(message = "Download start is required")
	private LocalDateTime downloadStart;

	@NotNull(message = "Download end is required")
	private LocalDateTime downloadEnd;

	@NotEmpty(message = "Select at least one college")
	private List<Long> collegeIds;
}
