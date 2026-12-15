
package com.paper.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.paper.dto.CollegeRequest;
import com.paper.dto.CollegeResponse;
import com.paper.model.CollegeModel;
import com.paper.repository.CollegeRepository;
import com.paper.service.CollegeService;

@Service
public class CollegeServiceImpl implements CollegeService {

	private final CollegeRepository collegeRepository;

	// Constructor injection
	public CollegeServiceImpl(CollegeRepository collegeRepository) {
		this.collegeRepository = collegeRepository;
	}

	public CollegeResponse registerCollege(CollegeRequest request) {

		if (collegeRepository.existsByCollegeCodeIgnoreCase(request.collegeCode())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "College code already exists");
		}

		if (collegeRepository.existsByOfficialEmailIgnoreCase(request.officialEmail())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Official email already exists");
		}

		CollegeModel college = new CollegeModel();

		mapRequestToEntity(request, college);

		CollegeModel savedCollege = collegeRepository.save(college);

		return mapToResponse(savedCollege);
	}

	@Override
	public List<CollegeResponse> getAllColleges() {

		return collegeRepository.findAll().stream().map(this::mapToResponse).toList();
	}

	@Override
	public CollegeResponse getCollegeById(Long id) {

		CollegeModel college = collegeRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "College not found"));

		return mapToResponse(college);
	}

	@Override
	public CollegeResponse updateCollege(Long id, CollegeRequest request) {

		CollegeModel college = collegeRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "College not found"));

		if (collegeRepository.existsByCollegeCodeIgnoreCaseAndIdNot(request.collegeCode(), id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "College code already exists");
		}

		if (collegeRepository.existsByOfficialEmailIgnoreCaseAndIdNot(request.officialEmail(), id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Official email already exists");
		}

		mapRequestToEntity(request, college);

		CollegeModel updatedCollege = collegeRepository.save(college);

		return mapToResponse(updatedCollege);
	}

	private void mapRequestToEntity(CollegeRequest request, CollegeModel college) {

		college.setCollegeName(request.collegeName());
		college.setCollegeCode(request.collegeCode());
		college.setOfficialEmail(request.officialEmail());
		college.setContactNumber(request.contactNumber());
		college.setAddress(request.address());
		college.setCity(request.city());
		college.setDistrict(request.district());
		college.setState(request.state());
		college.setPincode(request.pincode());

		if (request.active() != null) {
			college.setActive(request.active());
		} else if (college.getId() == null) {
			college.setActive(true);
		}
	}

	private CollegeResponse mapToResponse(CollegeModel college) {

		return new CollegeResponse(college.getId(), college.getCollegeName(), college.getCollegeCode(),
				college.getOfficialEmail(), college.getContactNumber(), college.getAddress(), college.getCity(),
				college.getDistrict(), college.getState(), college.getPincode(), college.getActive(),
				college.getCreatedAt(), college.getUpdatedAt());
	}

	@Override
	public void deleteCollege(Long id) {

		CollegeModel college = collegeRepository.findById(id).orElseThrow(
				() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "College not found with ID: " + id));

		collegeRepository.delete(college);
	}
}
