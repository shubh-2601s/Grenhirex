package com.jobportal.service;

import com.jobportal.model.User;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final com.jobportal.repository.ApplicationRepository applicationRepository;
    private final com.jobportal.repository.InterviewRepository interviewRepository;
    private final RestTemplate restTemplate;

    @Value("${app.upload.dir}")
    private String uploadDir;

    @Value("${app.ai-service.url}")
    private String aiServiceUrl;

    public List<User> getAllUsers() {
        List<User> users = userRepository.findAll();
        users.forEach(u -> u.setPassword(null));
        return users;
    }

    public User getProfile(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public User updateProfile(String email, User updatedData) {
        User user = getProfile(email);
        if (updatedData.getName() != null) user.setName(updatedData.getName());
        if (updatedData.getEducation() != null) user.setEducation(updatedData.getEducation());
        if (updatedData.getExperience() != null) user.setExperience(updatedData.getExperience());
        if (updatedData.getUserType() != null) user.setUserType(updatedData.getUserType());
        if (updatedData.getMarks10th() != null) user.setMarks10th(updatedData.getMarks10th());
        if (updatedData.getMarks12th() != null) user.setMarks12th(updatedData.getMarks12th());
        if (updatedData.getCollegeMarks() != null) user.setCollegeMarks(updatedData.getCollegeMarks());
        if (updatedData.getYearsOfExperience() != null) user.setYearsOfExperience(updatedData.getYearsOfExperience());
        if (updatedData.getCurrentRole() != null) user.setCurrentRole(updatedData.getCurrentRole());
        
        if (updatedData.getSkills() != null && !updatedData.getSkills().isEmpty()) {
            user.getSkills().clear();
            user.getSkills().addAll(updatedData.getSkills());
        }
        return userRepository.save(user);
    }

    public User uploadResume(String email, MultipartFile file) throws IOException {
        User user = getProfile(email);

        // Save file locally
        Path dirPath = Paths.get(uploadDir);
        Files.createDirectories(dirPath);
        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filePath = dirPath.resolve(filename);
        Files.copy(file.getInputStream(), filePath);
        user.setResumePath(filePath.toString());

        // Call AI service to extract skills
        try {
            List<String> extractedSkills = callAiServiceForSkills(filePath);
            if (extractedSkills != null && !extractedSkills.isEmpty()) {
                user.getSkills().clear();
                user.getSkills().addAll(extractedSkills);
            }
        } catch (Exception e) {
            // Don't fail the upload if AI service is down
        }

        return userRepository.save(user);
    }

    private List<String> callAiServiceForSkills(Path filePath) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new FileSystemResource(filePath.toFile()));

        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                aiServiceUrl + "/parse-resume", HttpMethod.POST, requestEntity, new ParameterizedTypeReference<Map<String, Object>>() {});

        Map<String, Object> responseBody = response.getBody();
        if (responseBody != null && responseBody.containsKey("skills")) {
            return (List<String>) responseBody.get("skills");
        }
        return List.of();
    }

    public Map<String, Object> getProfileScore(String email) {
        User user = getProfile(email);
        long appCount = applicationRepository.countByUserId(user.getId());
        long interviewCount = interviewRepository.countByUserId(user.getId());

        int score = 0;
        List<String> badges = new java.util.ArrayList<>();

        // Profile Basics (Max 50%)
        if (user.getSkills() != null && !user.getSkills().isEmpty()) score += 20;
        if (user.getEducation() != null && !user.getEducation().isEmpty()) score += 15;
        if (user.getExperience() != null && !user.getExperience().isEmpty()) score += 15;
        
        if (score >= 50) badges.add("PROFILE_PRO");

        // Activity (Max 50%)
        if (appCount > 0) {
            score += 25;
            badges.add("FIRST_BLOOD"); // Applied to first job
        }
        if (interviewCount > 0) {
            score += 25;
            badges.add("BATTLE_READY"); // Completed first interview
        }

        return Map.of(
            "score", score,
            "level", (score / 20) + 1, // Max level 6
            "badges", badges,
            "appsCount", appCount,
            "interviewsCount", interviewCount
        );
    }
}
