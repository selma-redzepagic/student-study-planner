package com.selma.student_study_planner.infrastructure;

import com.selma.student_study_planner.domain.AttendanceRecord;
import com.selma.student_study_planner.domain.SessionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {
    List<AttendanceRecord> findByCourseId(Long courseId);
    List<AttendanceRecord> findByCourseIdAndType(Long courseId, SessionType type);

    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.course.user.id = :userId")
    List<AttendanceRecord> findAllForUser(@Param("userId") Long userId);

    boolean existsByCourseIdAndTypeAndDate(Long courseId, SessionType type, LocalDate date);
}

