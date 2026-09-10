package com.selma.student_study_planner.application;

import com.selma.student_study_planner.domain.Course;
import com.selma.student_study_planner.domain.GradeCategory;
import com.selma.student_study_planner.infrastructure.CourseRepository;
import com.selma.student_study_planner.infrastructure.GradeCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GradeCategoryService {

    private final GradeCategoryRepository gradeCategoryRepository;
    private final CourseRepository courseRepository;

    public List<GradeCategory> getCategoriesForCourse(Long courseId) {
        return gradeCategoryRepository.findByCourseId(courseId);
    }

    public GradeCategory createCategory(Long courseId, GradeCategory category) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found with id: " + courseId));
        category.setCourse(course);
        return gradeCategoryRepository.save(category);
    }

    public GradeCategory updateCategory(Long categoryId, GradeCategory updatedData) {
        GradeCategory category = gradeCategoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + categoryId));

        category.setName(updatedData.getName());
        category.setPercentage(updatedData.getPercentage());

        return gradeCategoryRepository.save(category);
    }

    public void deleteCategory(Long categoryId) {
        gradeCategoryRepository.deleteById(categoryId);
    }
}
