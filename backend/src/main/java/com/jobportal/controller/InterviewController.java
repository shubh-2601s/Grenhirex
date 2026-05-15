package com.jobportal.controller;

import com.jobportal.model.Interview;
import com.jobportal.service.InterviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping("/start")
    public ResponseEntity<Map<String, Object>> generateQuestions(Principal principal,
                                                                   @RequestBody Map<String, Long> body) {
        Long jobId = body.get("jobId");
        return ResponseEntity.ok(interviewService.generateQuestions(principal.getName(), jobId));
    }

    @PostMapping("/start-free")
    public ResponseEntity<Map<String, Object>> generateFreeQuestions(@RequestBody Map<String, String> body) {
        String roleTitle = body.getOrDefault("roleTitle", "Software Engineer");
        String level = body.getOrDefault("experienceLevel", "Mid-level");
        return ResponseEntity.ok(interviewService.generateFreeQuestions(roleTitle, level));
    }

    @PostMapping("/submit")
    public ResponseEntity<Interview> submitResponse(Principal principal,
                                                     @RequestBody Map<String, Object> body) {
        Long jobId = Long.valueOf(body.get("jobId").toString());
        String question = String.valueOf(body.get("question"));
        String answer = String.valueOf(body.get("answer"));
        return ResponseEntity.ok(interviewService.submitResponse(principal.getName(), jobId, question, answer));
    }

    @PostMapping("/submit-free")
    public ResponseEntity<Map<String, Object>> submitFreeResponse(@RequestBody Map<String, String> body) {
        String question = body.get("question");
        String answer = body.get("answer");
        return ResponseEntity.ok(interviewService.submitFreeResponse(question, answer));
    }

    @GetMapping("/mine")
    public ResponseEntity<List<Interview>> getMyInterviews(Principal principal) {
        return ResponseEntity.ok(interviewService.getInterviewsForUser(principal.getName()));
    }
}
