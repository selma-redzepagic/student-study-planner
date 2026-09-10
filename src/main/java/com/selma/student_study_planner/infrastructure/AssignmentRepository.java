package com.selma.student_study_planner.infrastructure;

import com.selma.student_study_planner.domain.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByCourseId(Long courseId);
    @Query("SELECT a FROM Assignment a WHERE a.course.user.id = :userId AND a.dueDate BETWEEN :start AND :end AND a.completed = false ORDER BY a.dueDate ASC")
    List<Assignment> findAssignmentsDueThisWeekForUser(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);
    @Query("SELECT a FROM Assignment a WHERE a.course.user.id = :userId")
    List<Assignment> findAllForUser(@Param("userId") Long userId);
}
