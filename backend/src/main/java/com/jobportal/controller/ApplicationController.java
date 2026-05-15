package com.jobportal.controller;

import com.jobportal.model.Application;
import com.jobportal.service.ApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping
    public ResponseEntity<Application> apply(Principal principal,
                                              @RequestBody Map<String, Object> body) {
        Long jobId = Long.valueOf(body.get("jobId").toString());
        return ResponseEntity.ok(applicationService.apply(principal.getName(), jobId));
    }

    @GetMapping("/mine")
    public ResponseEntity<List<Application>> getMyApplications(Principal principal) {
        return ResponseEntity.ok(applicationService.getMyApplications(principal.getName()));
    }

    @GetMapping("/job/{jobId}")
    public ResponseEntity<List<Application>> getApplicantsForJob(@PathVariable("jobId") Long jobId) {
        return ResponseEntity.ok(applicationService.getApplicantsForJob(jobId));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Application> updateStatus(@PathVariable("id") Long id,
                                                     @RequestBody Map<String, String> body) {
        Application.Status status = Enum.valueOf(Application.Status.class, body.get("status").toUpperCase());
        return ResponseEntity.ok(applicationService.updateStatus(id, status));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Application> updateStatusPut(@PathVariable("id") Long id,
                                                        @RequestBody Map<String, String> body) {
        Application.Status status = Enum.valueOf(Application.Status.class, body.get("status").toUpperCase());
        return ResponseEntity.ok(applicationService.updateStatus(id, status));
    }

    @PutMapping("/{id}/refresh")
    public ResponseEntity<Application> refreshApplication(Principal principal, @PathVariable("id") Long id) {
        return ResponseEntity.ok(applicationService.refreshApplication(id, principal.getName()));
    }
    @PostMapping("/analyze")
    public ResponseEntity<Map<String, Object>> analyzeAdHoc(@RequestParam("file") MultipartFile file,
                                                            @RequestParam(value = "jobId", required = false) Long jobId,
                                                            @RequestParam(value = "jobDescription", required = false) String jobDescription) {
        return ResponseEntity.ok(applicationService.analyzeAtsAdHoc(file, jobId, jobDescription));
    }
}
