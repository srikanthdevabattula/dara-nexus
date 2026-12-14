
package com.paper.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CollegeRequest(

    @NotBlank(message = "College name is required")
    String collegeName,

    @NotBlank(message = "College code is required")
    String collegeCode,

    @NotBlank(message = "Official email is required")
    @Email(message = "Enter a valid email")
    String officialEmail,

    String contactNumber,

    String address,

    String city,

    String district,

    String state,

    String pincode,

    Boolean active

) {}
