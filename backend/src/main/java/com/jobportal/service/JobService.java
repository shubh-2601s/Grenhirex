package com.jobportal.service;

import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    public List<Job> getRecommendedJobs(String seekerEmail) {
        User seeker = userRepository.findByEmail(seekerEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<String> userSkills = seeker.getSkills();
        List<Job> allJobs = jobRepository.findAll();

        if (userSkills == null || userSkills.isEmpty()) {
            return allJobs;
        }

        return allJobs.stream()
                .map(job -> {
                    job.setMatchScore(calculateMatchScore(userSkills, job.getSkillsRequired()));
                    return job;
                })
                .sorted((j1, j2) -> Double.compare(j2.getMatchScore(), j1.getMatchScore()))
                .toList();
    }

    private double calculateMatchScore(List<String> userSkills, List<String> jobSkills) {
        if (jobSkills == null || jobSkills.isEmpty()) return 0;
        long matches = jobSkills.stream()
                .filter(js -> userSkills.stream().anyMatch(us -> us.equalsIgnoreCase(js)))
                .count();
        return (matches / (double) jobSkills.size()) * 100;
    }

    public List<Job> getAllJobs(String location, String experienceLevel) {
        if ((location == null || location.isBlank()) && (experienceLevel == null || experienceLevel.isBlank())) {
            return jobRepository.findAll();
        }
        return jobRepository.filterJobs(
                (location != null && !location.isBlank()) ? location : null,
                (experienceLevel != null && !experienceLevel.isBlank()) ? experienceLevel : null
        );
    }

    public Job getJob(Long id) {
        return jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));
    }

    public Job createJob(String employerEmail, Job jobData) {
        User employer = userRepository.findByEmail(employerEmail)
                .orElseThrow(() -> new RuntimeException("Employer not found"));
        jobData.setEmployer(employer);
        return jobRepository.save(jobData);
    }

    public Job updateJob(String employerEmail, Long jobId, Job updatedData) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        if (!job.getEmployer().getEmail().equals(employerEmail)) {
            throw new RuntimeException("Not authorized to update this job");
        }
        if (updatedData.getTitle() != null) job.setTitle(updatedData.getTitle());
        if (updatedData.getDescription() != null) job.setDescription(updatedData.getDescription());
        if (updatedData.getSkillsRequired() != null) job.setSkillsRequired(updatedData.getSkillsRequired());
        if (updatedData.getSalary() != null) job.setSalary(updatedData.getSalary());
        if (updatedData.getLocation() != null) job.setLocation(updatedData.getLocation());
        if (updatedData.getExperienceLevel() != null) job.setExperienceLevel(updatedData.getExperienceLevel());
        if (updatedData.getDeadline() != null) job.setDeadline(updatedData.getDeadline());
        job.setLocked(updatedData.isLocked());
        return jobRepository.save(job);
    }

    public void deleteJob(String employerEmail, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        if (!job.getEmployer().getEmail().equals(employerEmail)) {
            throw new RuntimeException("Not authorized to delete this job");
        }
        jobRepository.delete(job);
    }

    public List<Job> getMyJobs(String employerEmail) {
        User employer = userRepository.findByEmail(employerEmail)
                .orElseThrow(() -> new RuntimeException("Employer not found"));
        return jobRepository.findByEmployerId(employer.getId());
    }
}
