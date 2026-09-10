package com.selma.student_study_planner.infrastructure;

import com.selma.student_study_planner.domain.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByCourseId(Long courseId);
    @Query("SELECT e FROM Exam e WHERE e.course.user.id = :userId AND e.examDate >= :fromDate ORDER BY e.examDate ASC")
    List<Exam> findUpcomingExamsForUser(@Param("userId") Long userId, @Param("fromDate") LocalDate fromDate);
    @Query("SELECT e FROM Exam e WHERE e.course.user.id = :userId")
    List<Exam> findAllForUser(@Param("userId") Long userId);
}
