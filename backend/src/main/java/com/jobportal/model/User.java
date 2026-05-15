package com.jobportal.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 100)
    private String name;

    @Email
    @NotBlank
    @Column(unique = true)
    private String email;

    @NotBlank
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_skills", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "skill")
    private List<String> skills = new ArrayList<>();

    private String education;

    @Column(columnDefinition = "TEXT")
    private String experience;

    private String resumePath;

    // Enhanced Profile Fields
    private String userType; // STUDENT, PROFESSIONAL
    private Double marks10th;
    private Double marks12th;
    private Double collegeMarks;
    private Integer yearsOfExperience;
    private String currentRole;

    public enum Role {
        SEEKER, EMPLOYER, ADMIN, USER, admin, user
    }
}
