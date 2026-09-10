package com.selma.student_study_planner.application;

import com.selma.student_study_planner.domain.Course;
import com.selma.student_study_planner.domain.Grade;
import com.selma.student_study_planner.domain.GradeCategory;
import com.selma.student_study_planner.infrastructure.CourseRepository;
import com.selma.student_study_planner.infrastructure.GradeCategoryRepository;
import com.selma.student_study_planner.infrastructure.GradeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GradeService {

    private final GradeRepository gradeRepository;
    private final CourseRepository courseRepository;
    private final GradeCategoryRepository gradeCategoryRepository;

    public List<Grade> getGradesForCourse(Long courseId) {
        return gradeRepository.findByCourseId(courseId);
    }

    public Grade createGrade(Long courseId, Long categoryId, Grade grade) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found with id: " + courseId));
        GradeCategory category = gradeCategoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + categoryId));

        grade.setCourse(course);
        grade.setCategory(category);
        return gradeRepository.save(grade);
    }

    public Grade updateGrade(Long gradeId, Grade updatedData) {
        Grade grade = gradeRepository.findById(gradeId)
                .orElseThrow(() -> new RuntimeException("Grade not found with id: " + gradeId));

        grade.setScore(updatedData.getScore());
        grade.setDateRecorded(updatedData.getDateRecorded());

        return gradeRepository.save(grade);
    }

    public void deleteGrade(Long gradeId) {
        gradeRepository.deleteById(gradeId);
    }

    public Double getWeightedAverageForCourse(Long courseId) {
        List<Grade> grades = gradeRepository.findByCourseId(courseId);

        if (grades.isEmpty()) {
            return null;
        }

        Map<Long, List<Grade>> gradesByCategory = grades.stream()
                .collect(Collectors.groupingBy(g -> g.getCategory().getId()));

        double total = 0;

        for (List<Grade> categoryGrades : gradesByCategory.values()) {
            GradeCategory category = categoryGrades.get(0).getCategory();

            double categoryAverage = categoryGrades.stream()
                    .mapToDouble(Grade::getScore)
                    .average()
                    .orElse(0);

            total += categoryAverage * (category.getPercentage() / 100.0);
        }

        return total;
    }
}
