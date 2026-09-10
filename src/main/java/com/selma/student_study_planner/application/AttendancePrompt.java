package com.selma.student_study_planner.application;

public record AttendancePrompt(
        Long courseId,
        String courseName,
        String type,
        String date
) {}

