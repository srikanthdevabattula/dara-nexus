
package com.paper.dto;

import java.time.LocalDateTime;

public record CollegeResponse(

    Long id,
    String collegeName,
    String collegeCode,
    String officialEmail,
    String contactNumber,
    String address,
    String city,
    String district,
    String state,
    String pincode,
    Boolean active,
    LocalDateTime createdAt,
    LocalDateTime updatedAt

) {}
