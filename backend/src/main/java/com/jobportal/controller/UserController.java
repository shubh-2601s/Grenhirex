package com.jobportal.controller;

import com.jobportal.model.User;
import com.jobportal.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/profile")
    public ResponseEntity<User> getProfile(Principal principal) {
        return ResponseEntity.ok(userService.getProfile(principal.getName()));
    }

    @GetMapping("/profile/score")
    public ResponseEntity<Map<String, Object>> getProfileScore(Principal principal) {
        return ResponseEntity.ok(userService.getProfileScore(principal.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<User> updateProfile(Principal principal, @RequestBody User updatedData) {
        return ResponseEntity.ok(userService.updateProfile(principal.getName(), updatedData));
    }

    @PostMapping("/resume")
    public ResponseEntity<User> uploadResume(Principal principal,
                                              @RequestParam("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(userService.uploadResume(principal.getName(), file));
    }

    @GetMapping("/resume")
    public ResponseEntity<org.springframework.core.io.Resource> getResume(Principal principal) {
        User user = userService.getProfile(principal.getName());
        String resumePath = user.getResumePath();
        if (resumePath != null && !resumePath.isEmpty()) {
            try {
                java.nio.file.Path file = java.nio.file.Paths.get(resumePath);
                org.springframework.core.io.Resource resource = new org.springframework.core.io.UrlResource(file.toUri());
                if (resource.exists() || resource.isReadable()) {
                    return ResponseEntity.ok()
                            .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                            .contentType(org.springframework.http.MediaType.APPLICATION_PDF)
                            .body(resource);
                }
            } catch (java.net.MalformedURLException e) {
                // Return 404 naturally
            }
        }
        return ResponseEntity.notFound().build();
    }
}
