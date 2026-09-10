package com.selma.student_study_planner.application;

import com.selma.student_study_planner.domain.Course;
import com.selma.student_study_planner.domain.CourseSchedule;
import com.selma.student_study_planner.infrastructure.CourseRepository;
import com.selma.student_study_planner.infrastructure.CourseScheduleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseScheduleService {

    private final CourseScheduleRepository courseScheduleRepository;
    private final CourseRepository courseRepository;

    public List<CourseSchedule> getScheduleForUser(Long userId) {
        return courseScheduleRepository.findAllForUser(userId);
    }

    public List<CourseSchedule> getScheduleForCourse(Long courseId) {
        return courseScheduleRepository.findByCourseId(courseId);
    }

    public CourseSchedule createScheduleEntry(Long courseId, CourseSchedule entry) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found with id: " + courseId));
        entry.setCourse(course);
        return courseScheduleRepository.save(entry);
    }

    public void deleteScheduleEntry(Long id) {
        courseScheduleRepository.deleteById(id);
    }
}

