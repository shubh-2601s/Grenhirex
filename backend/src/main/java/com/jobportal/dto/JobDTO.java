package com.jobportal.dto;

import lombok.Data;

import java.util.List;

@Data
public class JobDTO {
    private Long id;
    private String title;
    private String description;
    private List<String> skillsRequired;
    private String salary;
    private String location;
    private String experienceLevel;
    private Long employerId;
    private String employerName;
}
