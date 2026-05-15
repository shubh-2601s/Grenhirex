package com.jobportal.controller;

import com.jobportal.model.Job;
import com.jobportal.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    @GetMapping
    public ResponseEntity<List<Job>> getAllJobs(
            @RequestParam(value = "location", required = false) String location,
            @RequestParam(value = "experienceLevel", required = false) String experienceLevel) {
        return ResponseEntity.ok(jobService.getAllJobs(location, experienceLevel));
    }

    @GetMapping("/recommended")
    public ResponseEntity<List<Job>> getRecommended(Principal principal) {
        return ResponseEntity.ok(jobService.getRecommendedJobs(principal.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Job> getJob(@PathVariable("id") Long id) {
        return ResponseEntity.ok(jobService.getJob(id));
    }

    @PostMapping
    public ResponseEntity<Job> createJob(Principal principal, @RequestBody Job job) {
        return ResponseEntity.ok(jobService.createJob(principal.getName(), job));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Job> updateJob(Principal principal,
                                          @PathVariable("id") Long id,
                                          @RequestBody Job job) {
        return ResponseEntity.ok(jobService.updateJob(principal.getName(), id, job));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJob(Principal principal, @PathVariable("id") Long id) {
        jobService.deleteJob(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/employer/mine")
    public ResponseEntity<List<Job>> getMyJobs(Principal principal) {
        return ResponseEntity.ok(jobService.getMyJobs(principal.getName()));
    }
}
