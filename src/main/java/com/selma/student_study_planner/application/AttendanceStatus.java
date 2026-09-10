package com.selma.student_study_planner.application;

public record AttendanceStatus (
        Long courseId,
        String courseName,
        Double lecturePercent,
        String lectureStatus,
        Double tutorialPercent,
        String tutorialStatus,
        Double labPercent,
        String labStatus
) {}
