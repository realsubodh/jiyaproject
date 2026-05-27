package com.tcs.complaint_service.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "complaints")
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "complaint_id")
    private Long complaintId;

    @NotNull(message = "User ID is required")
    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "room_number")
    private Integer roomNumber;

    @NotBlank(message = "Contact number is required")
    @Pattern(regexp = "^[6-9][0-9]{9}$", message = "Contact must be 10 digits starting with 6-9")
    @Column(name = "contact_number", nullable = false)
    private String contactNumber;

    @NotBlank(message = "Complaint type is required")
    @Column(name = "complaint_type", nullable = false)
    private String complaintType;

    @Column(name = "feedback")
    private String feedback;

    @Column(name = "status")
    private String status = "OPEN";

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public Complaint() {}

    public Complaint(Long complaintId, Long userId, Integer roomNumber, String contactNumber,
                     String complaintType, String feedback, String status, LocalDateTime createdAt) {
        this.complaintId = complaintId;
        this.userId = userId;
        this.roomNumber = roomNumber;
        this.contactNumber = contactNumber;
        this.complaintType = complaintType;
        this.feedback = feedback;
        this.status = status != null ? status : "OPEN";
        this.createdAt = createdAt != null ? createdAt : LocalDateTime.now();
    }

    public static ComplaintBuilder builder() { return new ComplaintBuilder(); }

    public static class ComplaintBuilder {
        private Long complaintId;
        private Long userId;
        private Integer roomNumber;
        private String contactNumber;
        private String complaintType;
        private String feedback;
        private String status = "OPEN";
        private LocalDateTime createdAt = LocalDateTime.now();

        public ComplaintBuilder complaintId(Long complaintId) { this.complaintId = complaintId; return this; }
        public ComplaintBuilder userId(Long userId) { this.userId = userId; return this; }
        public ComplaintBuilder roomNumber(Integer roomNumber) { this.roomNumber = roomNumber; return this; }
        public ComplaintBuilder contactNumber(String contactNumber) { this.contactNumber = contactNumber; return this; }
        public ComplaintBuilder complaintType(String complaintType) { this.complaintType = complaintType; return this; }
        public ComplaintBuilder feedback(String feedback) { this.feedback = feedback; return this; }
        public ComplaintBuilder status(String status) { this.status = status; return this; }
        public ComplaintBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public Complaint build() {
            return new Complaint(complaintId, userId, roomNumber, contactNumber, complaintType, feedback, status, createdAt);
        }
    }

    public Long getComplaintId() { return complaintId; }
    public void setComplaintId(Long complaintId) { this.complaintId = complaintId; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Integer getRoomNumber() { return roomNumber; }
    public void setRoomNumber(Integer roomNumber) { this.roomNumber = roomNumber; }
    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }
    public String getComplaintType() { return complaintType; }
    public void setComplaintType(String complaintType) { this.complaintType = complaintType; }
    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    @Override
    public String toString() {
        return "Complaint{complaintId=" + complaintId + ", userId=" + userId +
               ", complaintType='" + complaintType + "', status='" + status + "'}";
    }
}
