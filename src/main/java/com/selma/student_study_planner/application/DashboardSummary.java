package com.selma.student_study_planner.application;

import com.selma.student_study_planner.domain.Assignment;
import com.selma.student_study_planner.domain.Exam;
import com.selma.student_study_planner.domain.StudySession;

import java.util.List;

public record DashboardSummary (
        List <Exam> upcomingExams,
        List<Assignment> assignmentsDueThisWeek,
        List <StudySession> todaysSessions,
        Double overallAverageGrade
) {}
