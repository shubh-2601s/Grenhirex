package com.jobportal.dto;

import com.jobportal.model.Application;
import lombok.Data;

@Data
public class ApplicationDTO {
    private Long id;
    private Long jobId;
    private String jobTitle;
    private String companyName;
    private Application.Status status;
    private double matchScore;

    // For employer view
    private Long userId;
    private String applicantName;
    private String applicantEmail;
    private double interviewScore;
}
