package com.selma.student_study_planner.web;

import com.selma.student_study_planner.application.AttendancePrompt;
import com.selma.student_study_planner.application.AttendanceService;
import com.selma.student_study_planner.application.AttendanceStatus;
import com.selma.student_study_planner.domain.AttendancePolicy;
import com.selma.student_study_planner.domain.AttendanceRecord;
import com.selma.student_study_planner.domain.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    @GetMapping("/summary")
    public ResponseEntity<List<AttendanceStatus>> getAllStatuses(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(attendanceService.getAllStatusesForUser(user.getId()));
    }

    @GetMapping("/course/{courseId}/status")
    public ResponseEntity<AttendanceStatus> getStatus(@PathVariable Long courseId) {
        return ResponseEntity.ok(attendanceService.getStatusForCourse(courseId));
    }

    @GetMapping("/course/{courseId}/policy")
    public ResponseEntity<AttendancePolicy> getPolicy(@PathVariable Long courseId) {
        return ResponseEntity.ok(attendanceService.getPolicyForCourse(courseId));
    }

    @PostMapping("/course/{courseId}/policy")
    public ResponseEntity<AttendancePolicy> setPolicy(
            @PathVariable Long courseId,
            @Valid @RequestBody AttendancePolicy policy
    ) {
        return ResponseEntity.ok(attendanceService.setPolicy(courseId, policy));
    }

    @GetMapping("/course/{courseId}/records")
    public ResponseEntity<List<AttendanceRecord>> getRecords(@PathVariable Long courseId) {
        return ResponseEntity.ok(attendanceService.getRecordsForCourse(courseId));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<AttendancePrompt>> getPendingPrompts(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(attendanceService.getPendingPrompts(user.getId()));
    }

    @PostMapping("/course/{courseId}/records")
    public ResponseEntity<AttendanceRecord> addRecord(
            @PathVariable Long courseId,
            @Valid @RequestBody AttendanceRecord record
    ) {
        return ResponseEntity.ok(attendanceService.addRecord(courseId, record));
    }

    @DeleteMapping("/records/{id}")
    public ResponseEntity<Void> deleteRecord(@PathVariable Long id) {
        attendanceService.deleteRecord(id);
        return ResponseEntity.noContent().build();
    }
}

