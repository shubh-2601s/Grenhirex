package com.jobportal.repository;

import com.jobportal.model.Interview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InterviewRepository extends JpaRepository<Interview, Long> {
    List<Interview> findByUserId(Long userId);
    List<Interview> findByJobId(Long jobId);
    long countByUserId(Long userId);
}
