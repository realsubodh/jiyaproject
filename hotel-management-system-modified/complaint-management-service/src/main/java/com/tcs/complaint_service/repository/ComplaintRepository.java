package com.tcs.complaint_service.repository;

import com.tcs.complaint_service.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByUserId(Long userId);
    List<Complaint> findByStatus(String status);
    List<Complaint> findByRoomNumber(Integer roomNumber);
}
