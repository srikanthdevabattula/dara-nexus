package com.paper.dto;

import java.time.LocalDateTime;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamResponse {

	private Long id;
	private Long collegeId;
	private boolean accessEnabled;
	private LocalDateTime emailSentAt;
	private LocalDateTime downloadedAt;
}
