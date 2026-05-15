package com.jobportal.service;

import com.jobportal.model.Application;
import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final com.jobportal.repository.InterviewRepository interviewRepository;
    private final org.springframework.web.client.RestTemplate restTemplate;

    @org.springframework.beans.factory.annotation.Value("${app.ai-service.url}")
    private String aiServiceUrl;

    public Application apply(String email, Long jobId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (job.isLocked()) {
            throw new RuntimeException("Job is no longer accepting applications");
        }
        if (job.getDeadline() != null && java.time.LocalDate.now().isAfter(job.getDeadline())) {
            throw new RuntimeException("Job application deadline has passed");
        }

        applicationRepository.findByUserIdAndJobId(user.getId(), jobId)
                .ifPresent(a -> { throw new RuntimeException("Already applied to this job"); });

        Application application = new Application();
        application.setUser(user);
        application.setJob(job);
        application.setStatus(Application.Status.APPLIED);

        // ===== ATS SCORING (CUSTOM — NO AI) =====
        double atsScore = computeAtsScore(user.getSkills(), job.getSkillsRequired());
        application.setMatchScore(atsScore);

        return applicationRepository.save(application);
    }

    public Application refreshApplication(Long applicationId, String email) {
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        
        if (!app.getUser().getEmail().equals(email)) {
            throw new RuntimeException("Unauthorized");
        }
        if (app.getJob().isLocked() || (app.getJob().getDeadline() != null && java.time.LocalDate.now().isAfter(app.getJob().getDeadline()))) {
            throw new RuntimeException("Cannot update application for locked or expired job");
        }

        // Recalculate ATS score based on current user skills
        double atsScore = computeAtsScore(app.getUser().getSkills(), app.getJob().getSkillsRequired());
        app.setMatchScore(atsScore);
        
        return applicationRepository.save(app);
    }


    /**
     * Custom ATS scoring — pure Java set intersection.
     * Score = (matched skills / required skills) * 100
     * No external API or AI is involved.
     */
    public double computeAtsScore(List<String> resumeSkills, List<String> jobSkills) {
        if (jobSkills == null || jobSkills.isEmpty()) return 0.0;
        if (resumeSkills == null || resumeSkills.isEmpty()) return 0.0;

        Set<String> resumeSet = resumeSkills.stream()
                .map(s -> s.toLowerCase(Locale.ROOT).trim())
                .collect(Collectors.toSet());
        Set<String> requiredSet = jobSkills.stream()
                .map(s -> s.toLowerCase(Locale.ROOT).trim())
                .collect(Collectors.toSet());

        Set<String> intersection = new HashSet<>(resumeSet);
        intersection.retainAll(requiredSet);

        return Math.round((intersection.size() / (double) requiredSet.size()) * 100.0 * 10) / 10.0;
    }

    public List<Application> getMyApplications(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<Application> apps = applicationRepository.findByUserId(user.getId());
        List<com.jobportal.model.Interview> interviews = interviewRepository.findByUserId(user.getId());
        
        for (Application app : apps) {
            interviews.stream()
                .filter(i -> i.getJob().getId().equals(app.getJob().getId()))
                .findFirst()
                .ifPresent(i -> app.setInterviewScore(i.getScore()));
        }
        return apps;
    }

    public List<Application> getApplicantsForJob(Long jobId) {
        List<Application> apps = applicationRepository.findByJobId(jobId);
        List<com.jobportal.model.Interview> interviews = interviewRepository.findByJobId(jobId);
        
        for (Application app : apps) {
            interviews.stream()
                .filter(i -> i.getUser().getId().equals(app.getUser().getId()))
                .findFirst()
                .ifPresent(i -> app.setInterviewScore(i.getScore()));
        }
        return apps;
    }

    public Application updateStatus(Long applicationId, Application.Status status) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        application.setStatus(status);
        return applicationRepository.save(application);
    }
    public Map<String, Object> analyzeAtsAdHoc(MultipartFile file, Long jobId, String jobDescription) {
        List<String> jobSkillsList = null;
        String jobTitleStr = null;

        try {
            if (jobId != null) {
                Job job = jobRepository.findById(jobId)
                        .orElseThrow(() -> new RuntimeException("Job not found"));
                jobSkillsList = job.getSkillsRequired();
                jobTitleStr = job.getTitle();
            } else if (jobDescription != null && !jobDescription.isBlank()) {
                jobSkillsList = extractSkillsFromDescription(jobDescription);
                jobTitleStr = "Mock Role / Manual Input";
            } else {
                throw new RuntimeException("Either jobId or jobDescription must be provided");
            }

            java.nio.file.Path tempPath = java.nio.file.Files.createTempFile("resume_", file.getOriginalFilename() != null ? file.getOriginalFilename() : ".pdf");
            java.nio.file.Files.copy(file.getInputStream(), tempPath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            
            List<String> resumeSkills = callAiServiceForSkills(tempPath);
            double score = computeAtsScore(resumeSkills, jobSkillsList);
            
            java.nio.file.Files.deleteIfExists(tempPath);
            
            Map<String, Object> result = new java.util.HashMap<>();
            result.put("score", Math.round(score));
            result.put("jobTitle", jobTitleStr != null ? jobTitleStr : "Unknown Role");
            result.put("skillsFound", resumeSkills);
            result.put("skillsRequired", jobSkillsList);
            
            return result;
        } catch (Exception e) {
            Map<String, Object> errorResult = new java.util.HashMap<>();
            errorResult.put("error", "Analysis failed: " + e.getMessage());
            errorResult.put("score", 0);
            errorResult.put("jobTitle", "Analysis Error");
            errorResult.put("skillsFound", java.util.List.of());
            errorResult.put("skillsRequired", jobSkillsList != null ? jobSkillsList : java.util.List.of());
            return errorResult;
        }
    }

    private List<String> extractSkillsFromDescription(String description) {
        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setContentType(org.springframework.http.MediaType.APPLICATION_JSON);
        Map<String, String> body = new java.util.HashMap<>();
        body.put("text", description);
        org.springframework.http.HttpEntity<Map<String, String>> requestEntity = new org.springframework.http.HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    aiServiceUrl + "/extract-skills", org.springframework.http.HttpMethod.POST, requestEntity, new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {});

            Map<String, Object> responseBody = response.getBody();
            if (responseBody != null && responseBody.containsKey("skills")) {
                return (List<String>) responseBody.get("skills");
            }
        } catch (Exception e) {}
        return List.of();
    }

    private List<String> callAiServiceForSkills(java.nio.file.Path filePath) {
        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setContentType(org.springframework.http.MediaType.MULTIPART_FORM_DATA);
        org.springframework.util.MultiValueMap<String, Object> body = new org.springframework.util.LinkedMultiValueMap<>();
        body.add("file", new org.springframework.core.io.FileSystemResource(filePath.toFile()));
        org.springframework.http.HttpEntity<org.springframework.util.MultiValueMap<String, Object>> requestEntity = new org.springframework.http.HttpEntity<>(body, headers);
        
        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    aiServiceUrl + "/parse-resume", org.springframework.http.HttpMethod.POST, requestEntity, new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {});

            Map<String, Object> responseBody = response.getBody();
            if (responseBody != null && responseBody.containsKey("skills")) {
                return (List<String>) responseBody.get("skills");
            }
        } catch (Exception e) {}
        return List.of();
    }
}
