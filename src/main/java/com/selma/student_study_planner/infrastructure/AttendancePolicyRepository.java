package com.selma.student_study_planner.infrastructure;

import com.selma.student_study_planner.domain.AttendancePolicy;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AttendancePolicyRepository extends JpaRepository<AttendancePolicy, Long> {
    Optional<AttendancePolicy> findByCourseId(Long courseId);
}
