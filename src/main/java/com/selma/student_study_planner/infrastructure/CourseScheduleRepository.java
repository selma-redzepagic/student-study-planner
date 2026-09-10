package com.selma.student_study_planner.infrastructure;

import com.selma.student_study_planner.domain.CourseSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CourseScheduleRepository extends JpaRepository<CourseSchedule, Long> {
    List<CourseSchedule> findByCourseId(Long courseId);

    @Query("SELECT cs FROM CourseSchedule cs WHERE cs.course.user.id = :userId")
    List<CourseSchedule> findAllForUser(@Param("userId") Long userId);
}

