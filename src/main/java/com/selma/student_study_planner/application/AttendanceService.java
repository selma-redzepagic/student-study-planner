package com.selma.student_study_planner.application;

import com.selma.student_study_planner.domain.*;
import com.selma.student_study_planner.infrastructure.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendancePolicyRepository policyRepository;
    private final AttendanceRecordRepository recordRepository;
    private final CourseRepository courseRepository;

    public AttendancePolicy getPolicyForCourse(Long courseId) {
        return policyRepository.findByCourseId(courseId).orElse(null);
    }

    public AttendancePolicy setPolicy(Long courseId, AttendancePolicy policy) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found with id: " + courseId));

        AttendancePolicy existing = policyRepository.findByCourseId(courseId).orElse(null);
        if (existing != null) {
            existing.setLectureThreshold(policy.getLectureThreshold());
            existing.setTutorialThreshold(policy.getTutorialThreshold());
            existing.setLabThreshold(policy.getLabThreshold());
            return policyRepository.save(existing);
        }

        policy.setCourse(course);
        return policyRepository.save(policy);
    }

    public List<AttendanceRecord> getRecordsForCourse(Long courseId) {
        return recordRepository.findByCourseId(courseId);
    }

    public AttendanceRecord addRecord(Long courseId, AttendanceRecord record) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found with id: " + courseId));
        record.setCourse(course);
        return recordRepository.save(record);
    }

    public void deleteRecord(Long id) {
        recordRepository.deleteById(id);
    }

    public AttendanceStatus getStatusForCourse(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found with id: " + courseId));

        AttendancePolicy policy = policyRepository.findByCourseId(courseId).orElse(null);
        if (policy == null) {
            return new AttendanceStatus(courseId, course.getName(), null, "NO_POLICY", null, "NO_POLICY", null, "NO_POLICY");
        }

        List<AttendanceRecord> lectures = recordRepository.findByCourseIdAndType(courseId, SessionType.LECTURE);
        List<AttendanceRecord> tutorials = recordRepository.findByCourseIdAndType(courseId, SessionType.TUTORIAL);
        List<AttendanceRecord> labs = recordRepository.findByCourseIdAndType(courseId, SessionType.LAB);

        double[] lectureResult = computeStatus(lectures, policy.getLectureThreshold());
        double[] tutorialResult = computeStatus(tutorials, policy.getTutorialThreshold());
        double[] labResult = computeStatus(labs, policy.getLabThreshold());

        return new AttendanceStatus(
                courseId,
                course.getName(),
                lectureResult[0],
                statusLabel(lectureResult[1]),
                tutorialResult[0],
                statusLabel(tutorialResult[1]),
                labResult[0],
                statusLabel(labResult[1])
        );
    }

    // Returns [percent, statusCode] where statusCode: 0=OK, 1=AT_RISK, 2=FAILED
    private double[] computeStatus(List<AttendanceRecord> records, Double threshold) {
        if (records.isEmpty()) {
            return new double[]{100.0, 0};
        }

        long total = records.size();
        long attended = records.stream().filter(AttendanceRecord::isAttended).count();
        double currentPercent = (attended * 100.0) / total;

        if (total < 3) {
            return new double[]{currentPercent, 0};
        }

        if (currentPercent < threshold) {
            return new double[]{currentPercent, 2};
        }

        double percentIfMissNext = (attended * 100.0) / (total + 1);
        if (percentIfMissNext < threshold) {
            return new double[]{currentPercent, 1};
        }

        return new double[]{currentPercent, 0};
    }

    private String statusLabel(double code) {
        if (code == 2) return "FAILED";
        if (code == 1) return "AT_RISK";
        return "OK";
    }

    public List<AttendanceStatus> getAllStatusesForUser(Long userId) {
        List<Course> courses = courseRepository.findByUserId(userId);
        return courses.stream()
                .map(c -> getStatusForCourse(c.getId()))
                .filter(s -> !s.lectureStatus().equals("NO_POLICY"))
                .toList();
    }

    private final CourseScheduleRepository courseScheduleRepository;

    public List<AttendancePrompt> getPendingPrompts(Long userId) {
        List<CourseSchedule> schedules = courseScheduleRepository.findAllForUser(userId);
        List<AttendancePrompt> prompts = new ArrayList<>();
        LocalDate today = LocalDate.now();

        for (CourseSchedule schedule : schedules) {
            for (int i = 0; i < 14; i++) {
                LocalDate date = today.minusDays(i);
                if (date.getDayOfWeek() != schedule.getDayOfWeek()) continue;

                boolean alreadyLogged = recordRepository.existsByCourseIdAndTypeAndDate(
                        schedule.getCourse().getId(), schedule.getType(), date);

                if (!alreadyLogged) {
                    prompts.add(new AttendancePrompt(
                            schedule.getCourse().getId(),
                            schedule.getCourse().getName(),
                            schedule.getType().toString(),
                            date.toString()
                    ));
                }
            }
        }

        return prompts;
    }
}