package com.tcs.complaint_service.service;

import com.tcs.complaint_service.entity.Complaint;
import com.tcs.complaint_service.feign.UserServiceClient;
import com.tcs.complaint_service.repository.ComplaintRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ComplaintService {
    private final ComplaintRepository complaintRepository;
    private final UserServiceClient userServiceClient;

    public ComplaintService(ComplaintRepository complaintRepository, UserServiceClient userServiceClient) {
        this.complaintRepository = complaintRepository;
        this.userServiceClient = userServiceClient;
    }

    public Complaint raiseComplaint(Complaint complaint) {
        Boolean valid = userServiceClient.validateUser(complaint.getUserId());
        if (valid == null || !valid)
            throw new RuntimeException("User not found: " + complaint.getUserId());
        return complaintRepository.save(complaint);
    }

    public List<Complaint> getAllComplaints() { return complaintRepository.findAll(); }

    public List<Complaint> getComplaintsByUser(Long userId) {
        return complaintRepository.findByUserId(userId);
    }

    public Complaint getComplaintById(Long id) {
        return complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found: " + id));
    }

    public Complaint updateComplaintStatus(Long id, String status) {
        Complaint complaint = getComplaintById(id);
        complaint.setStatus(status);
        return complaintRepository.save(complaint);
    }

    public Complaint addFeedback(Long id, String feedback) {
        Complaint complaint = getComplaintById(id);
        complaint.setFeedback(feedback);
        return complaintRepository.save(complaint);
    }

    public void deleteComplaint(Long id) {
        if (!complaintRepository.existsById(id))
            throw new RuntimeException("Complaint not found: " + id);
        complaintRepository.deleteById(id);
    }
}
