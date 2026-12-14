
package com.paper.service;

import java.util.List;

import com.paper.dto.CollegeRequest;
import com.paper.dto.CollegeResponse;

public interface CollegeService {

	 CollegeResponse registerCollege (CollegeRequest request);

	List<CollegeResponse> getAllColleges();

	CollegeResponse getCollegeById(Long id);

	CollegeResponse updateCollege(Long id, CollegeRequest request);

	void deleteCollege(Long id);
}
