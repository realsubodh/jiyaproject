package com.tcs.room_service.repository;

import com.tcs.room_service.entity.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByUserId(Long userId);
    List<Reservation> findByRoomNumber(Integer roomNumber);
    List<Reservation> findByStatus(String status);
}
