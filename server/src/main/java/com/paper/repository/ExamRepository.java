
package com.paper.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.paper.enums.ExamStatus;
import com.paper.model.Exam;

public interface ExamRepository extends JpaRepository<Exam, Long> {

    boolean existsByExamCodeIgnoreCase(String examCode);

    Page<Exam> findByStatus(
        ExamStatus status, Pageable pageable);

    Page<Exam> findByExamDateBetween(
        LocalDateTime start,
        LocalDateTime end,
        Pageable pageable);

    List<Exam> findByStatusAndDownloadStartLessThanEqual(
        ExamStatus status,
        LocalDateTime time);

    List<Exam> findByStatusAndDownloadEndLessThanEqual(
        ExamStatus status,
        LocalDateTime time);
}
