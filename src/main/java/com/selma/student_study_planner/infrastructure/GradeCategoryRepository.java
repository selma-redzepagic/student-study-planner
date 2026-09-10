package com.selma.student_study_planner.infrastructure;

import com.selma.student_study_planner.domain.GradeCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GradeCategoryRepository extends JpaRepository<GradeCategory, Long> {
    List<GradeCategory> findByCourseId(Long courseId);
}
