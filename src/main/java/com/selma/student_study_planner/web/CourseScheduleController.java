package com.selma.student_study_planner.web;

import com.selma.student_study_planner.application.CourseScheduleService;
import com.selma.student_study_planner.domain.CourseSchedule;
import com.selma.student_study_planner.domain.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/course-schedule")
@RequiredArgsConstructor
public class CourseScheduleController {

    private final CourseScheduleService courseScheduleService;

    @GetMapping
    public ResponseEntity<List<CourseSchedule>> getMySchedule(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(courseScheduleService.getScheduleForUser(user.getId()));
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<CourseSchedule>> getForCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(courseScheduleService.getScheduleForCourse(courseId));
    }

    @PostMapping("/course/{courseId}")
    public ResponseEntity<CourseSchedule> create(
            @PathVariable Long courseId,
            @Valid @RequestBody CourseSchedule entry
    ) {
        return ResponseEntity.ok(courseScheduleService.createScheduleEntry(courseId, entry));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        courseScheduleService.deleteScheduleEntry(id);
        return ResponseEntity.noContent().build();
    }
}

