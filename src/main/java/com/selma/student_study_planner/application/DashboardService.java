package com.selma.student_study_planner.application;

import com.selma.student_study_planner.domain.Assignment;
import com.selma.student_study_planner.domain.Course;
import com.selma.student_study_planner.domain.Exam;
import com.selma.student_study_planner.domain.StudySession;
import com.selma.student_study_planner.infrastructure.AssignmentRepository;
import com.selma.student_study_planner.infrastructure.CourseRepository;
import com.selma.student_study_planner.infrastructure.ExamRepository;
import com.selma.student_study_planner.infrastructure.StudySessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ExamRepository examRepository;
    private final AssignmentRepository assignmentRepository;
    private final StudySessionRepository studySessionRepository;
    private final CourseRepository courseRepository;
    private final GradeService gradeService;

    public DashboardSummary getSummary(Long userId) {
        LocalDate today = LocalDate.now();
        LocalDate weekFromNow = today.plusDays(7);

        List<Exam> upcomingExams = examRepository.findUpcomingExamsForUser(userId, today);

        List<Assignment> assignmentsDueThisWeek =
                assignmentRepository.findAssignmentsDueThisWeekForUser(userId, today, weekFromNow);

        List<StudySession> allSessions = studySessionRepository.findByUserId(userId);
        List<StudySession> todaysSessions = allSessions.stream()
                .filter(s -> s.getStartTime().toLocalDate().equals(today))
                .toList();

        List<Course> courses = courseRepository.findByUserId(userId);
        List<Double> courseAverages = courses.stream()
                .map(c -> gradeService.getWeightedAverageForCourse(c.getId()))
                .filter(avg -> avg != null)
                .toList();

        Double overallAverage = courseAverages.isEmpty()
                ? null
                : courseAverages.stream().mapToDouble(Double::doubleValue).average().orElse(0);

        return new DashboardSummary(upcomingExams, assignmentsDueThisWeek, todaysSessions, overallAverage);
    }
}
