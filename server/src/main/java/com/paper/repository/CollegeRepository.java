
package com.paper.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.paper.model.CollegeModel;

public interface CollegeRepository
        extends JpaRepository<CollegeModel, Long> {

    boolean existsByCollegeCodeIgnoreCase(String collegeCode);

    boolean existsByOfficialEmailIgnoreCase(String officialEmail);

    boolean existsByCollegeCodeIgnoreCaseAndIdNot(
            String collegeCode, Long id);

    boolean existsByOfficialEmailIgnoreCaseAndIdNot(
            String officialEmail, Long id);
    List<CollegeModel> findAllByIdInAndActiveTrue(
            Collection<Long> ids);
}
