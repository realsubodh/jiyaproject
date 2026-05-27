package com.tcs.complaint_service.controller;

import com.tcs.complaint_service.entity.Complaint;
import com.tcs.complaint_service.service.ComplaintService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {
    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping
    public ResponseEntity<Complaint> raiseComplaint(@Valid @RequestBody Complaint complaint) {
        return ResponseEntity.status(HttpStatus.CREATED).body(complaintService.raiseComplaint(complaint));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Complaint>> getByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(complaintService.getComplaintsByUser(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Complaint> getById(@PathVariable Long id) {
        return ResponseEntity.ok(complaintService.getComplaintById(id));
    }

    @PatchMapping("/{id}/feedback")
    public ResponseEntity<Complaint> addFeedback(@PathVariable Long id, @RequestBody Map<String,String> body) {
        return ResponseEntity.ok(complaintService.addFeedback(id, body.get("feedback")));
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Complaint>> getAll() {
        return ResponseEntity.ok(complaintService.getAllComplaints());
    }

    @PatchMapping("/admin/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Complaint> updateStatus(@PathVariable Long id, @RequestBody Map<String,String> body) {
        return ResponseEntity.ok(complaintService.updateComplaintStatus(id, body.get("status")));
    }

    @DeleteMapping("/admin/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String,String>> deleteComplaint(@PathVariable Long id) {
        complaintService.deleteComplaint(id);
        return ResponseEntity.ok(Map.of("message", "Complaint " + id + " deleted"));
    }
}
