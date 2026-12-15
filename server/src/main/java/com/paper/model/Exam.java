
package com.paper.model;

import java.time.LocalDateTime;

import com.paper.enums.ExamStatus;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "exams")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Exam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String examName;

    @Column(nullable = false, unique = true)
    private String examCode;

    @Column(nullable = false)
    private String subjectName;

    @Column(nullable = false)
    private String subjectCode;

    @Column(nullable = false)
    private LocalDateTime examDate;

    @Column(nullable = false)
    private LocalDateTime downloadStart;

    @Column(nullable = false)
    private LocalDateTime downloadEnd;

    @Column(nullable = false)
    private String paperFilePath;

    @Column(nullable = false, length = 24)
    private String iv;

    @Column(nullable = false, length = 32)
    private String authTag;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ExamStatus status;

    private Long createdBy;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (status == null) {
            status = ExamStatus.SCHEDULED;
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
