
package com.paper.model;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "colleges", uniqueConstraints = { @UniqueConstraint(columnNames = "college_code"),
		@UniqueConstraint(columnNames = "official_email") })
@Data
public class CollegeModel {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "college_name", nullable = false)
	private String collegeName;

	@Column(name = "college_code", nullable = false, unique = true)
	private String collegeCode;

	@Column(name = "official_email", nullable = false, unique = true)
	private String officialEmail;

	@Column(name = "contact_number")
	private String contactNumber;

	private String address;

	private String city;

	private String district;

	private String state;

	private String pincode;

	private Boolean active = true;

	private LocalDateTime createdAt;

	private LocalDateTime updatedAt;

	@PrePersist
	public void onCreate() {
		createdAt = LocalDateTime.now();
		updatedAt = LocalDateTime.now();
	}

	@PreUpdate
	public void onUpdate() {
		updatedAt = LocalDateTime.now();
	}
	
	
}
