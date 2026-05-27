package com.tcs.room_service.repository;

import com.tcs.room_service.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface BillRepository extends JpaRepository<Bill, Long> {
    Optional<Bill> findByReservationId(Long reservationId);
    List<Bill> findByPaymentStatus(String status);

    @Query("SELECT b FROM Bill b WHERE b.reservationId IN (SELECT r.reservationId FROM Reservation r WHERE r.userId = :userId)")
    List<Bill> findByUserId(@Param("userId") Long userId);
}
