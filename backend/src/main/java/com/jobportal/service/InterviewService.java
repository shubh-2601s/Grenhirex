package com.jobportal.service;

import com.jobportal.model.Interview;
import com.jobportal.model.Job;
import com.jobportal.model.User;
import com.jobportal.repository.InterviewRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.core.ParameterizedTypeReference;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final RestTemplate restTemplate;

    @Value("${app.ai-service.url}")
    private String aiServiceUrl;

    public Map<String, Object> generateQuestions(String email, Long jobId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of(
                "job_title", job.getTitle(),
                "job_description", job.getDescription() != null ? job.getDescription() : "",
                "resume_skills", user.getSkills()
        );

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                aiServiceUrl + "/generate-questions", HttpMethod.POST, request, new ParameterizedTypeReference<Map<String, Object>>() {});

        return response.getBody();
    }

    public Map<String, Object> generateFreeQuestions(String roleTitle, String experienceLevel) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of(
                "role_title", roleTitle,
                "experience_level", experienceLevel
        );

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                aiServiceUrl + "/generate-questions-free", HttpMethod.POST, request,
                new ParameterizedTypeReference<Map<String, Object>>() {});

        return response.getBody();
    }

    @SuppressWarnings("unchecked")
    public Interview submitResponse(String email, Long jobId, String question, String answer) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of("question", question, "answer", answer);
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                aiServiceUrl + "/analyze-response", HttpMethod.POST, request, new ParameterizedTypeReference<Map<String, Object>>() {});

        Map<String, Object> result = response.getBody();

        Interview interview = new Interview();
        interview.setUser(user);
        interview.setJob(job);

        if (result != null) {
            interview.setFeedback(String.valueOf(result.getOrDefault("feedback", "")));
            Object rawScore = result.get("score");
            if (rawScore instanceof Number n) interview.setScore(n.doubleValue());
            interview.setSentiment(String.valueOf(result.getOrDefault("sentiment", "")));
            interview.setConfidence(String.valueOf(result.getOrDefault("confidence", "")));
        }

        return interviewRepository.save(interview);
    }

    public Map<String, Object> submitFreeResponse(String question, String answer) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> body = Map.of("question", question, "answer", answer);
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                aiServiceUrl + "/evaluate-answers", HttpMethod.POST, request, new ParameterizedTypeReference<Map<String, Object>>() {});

        return response.getBody();
    }

    public List<Interview> getInterviewsForUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return interviewRepository.findByUserId(user.getId());
    }
}
