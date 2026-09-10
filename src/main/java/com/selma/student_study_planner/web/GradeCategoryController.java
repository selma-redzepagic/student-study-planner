package com.selma.student_study_planner.web;

import com.selma.student_study_planner.application.GradeCategoryService;
import com.selma.student_study_planner.domain.GradeCategory;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/grade-categories")
@RequiredArgsConstructor
public class GradeCategoryController {

    private final GradeCategoryService gradeCategoryService;

    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<GradeCategory>> getCategoriesForCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(gradeCategoryService.getCategoriesForCourse(courseId));
    }

    @PostMapping("/course/{courseId}")
    public ResponseEntity<GradeCategory> createCategory(
            @PathVariable Long courseId,
            @Valid @RequestBody GradeCategory category
    ) {
        return ResponseEntity.ok(gradeCategoryService.createCategory(courseId, category));
    }

    @PutMapping("/{id}")
    public ResponseEntity<GradeCategory> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody GradeCategory updatedData
    ) {
        return ResponseEntity.ok(gradeCategoryService.updateCategory(id, updatedData));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        gradeCategoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}
