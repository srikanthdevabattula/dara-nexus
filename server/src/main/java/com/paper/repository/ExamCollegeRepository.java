
package com.paper.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.paper.model.ExamCollege;

public interface ExamCollegeRepository
        extends JpaRepository<ExamCollege, Long> {

    List<ExamCollege> findByExamId(Long examId);

    List<ExamCollege> findByCollegeId(Long collegeId);

    void deleteByExamId(Long examId);
}
