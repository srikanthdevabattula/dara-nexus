package com.paper.model;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "exam_colleges",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {"exam_id", "college_id"}
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExamCollege {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @Column(name = "college_id", nullable = false)
    private Long collegeId;

    @Column(length = 100)
    private String passwordHash;

    @Column(nullable = false)
    private boolean accessEnabled;

    private LocalDateTime emailSentAt;

    private LocalDateTime downloadedAt;
}
