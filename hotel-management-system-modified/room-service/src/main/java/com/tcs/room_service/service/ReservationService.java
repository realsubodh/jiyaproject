package com.tcs.room_service.service;

import com.tcs.room_service.entity.*;
import com.tcs.room_service.exception.*;
import com.tcs.room_service.feign.UserServiceClient;
import com.tcs.room_service.repository.*;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class ReservationService {
    private final ReservationRepository reservationRepository;
    private final RoomRepository roomRepository;
    private final BillRepository billRepository;
    private final UserServiceClient userServiceClient;

    public ReservationService(ReservationRepository reservationRepository,
                               RoomRepository roomRepository,
                               BillRepository billRepository,
                               UserServiceClient userServiceClient) {
        this.reservationRepository = reservationRepository;
        this.roomRepository = roomRepository;
        this.billRepository = billRepository;
        this.userServiceClient = userServiceClient;
    }

    public Reservation bookRoom(Reservation reservation) {
        Boolean userValid = userServiceClient.validateUser(reservation.getUserId());
        if (userValid == null || !userValid)
            throw new RuntimeException("User not found with id: " + reservation.getUserId());

        Room room = roomRepository.findById(reservation.getRoomNumber())
                .orElseThrow(() -> new RoomNotFoundException("Room not found: " + reservation.getRoomNumber()));
        if (!"AVAILABLE".equals(room.getRoomStatus()))
            throw new RoomNotAvailableException("Room " + reservation.getRoomNumber() + " is not available");

        if (reservation.getStatus() == null) {
            reservation.setStatus("PENDING");
        }
        Reservation saved = reservationRepository.save(reservation);

        room.setRoomStatus("OCCUPIED");
        roomRepository.save(room);

        long nights = ChronoUnit.DAYS.between(reservation.getCheckInDate(), reservation.getCheckOutDate());
        if (nights < 1) nights = 1;
        double total = room.getPrice() * nights;
        Bill bill = Bill.builder()
                .reservationId(saved.getReservationId())
                .totalAmount(total)
                .additionalCharges(0.0)
                .paymentStatus("PENDING")
                .build();
        billRepository.save(bill);

        return saved;
    }

    public List<Reservation> getAllReservations() { return reservationRepository.findAll(); }

    public List<Reservation> getReservationsByUser(Long userId) {
        return reservationRepository.findByUserId(userId);
    }

    public Reservation getReservationById(Long id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new ReservationNotFoundException("Reservation not found: " + id));
    }

    public Reservation updateReservation(Long id, Reservation updated) {
        Reservation res = getReservationById(id);
        String oldStatus = res.getStatus();
        String newStatus = updated.getStatus();

        if ("CHECKED_IN".equals(newStatus) && !"APPROVED".equals(oldStatus)) {
            throw new RuntimeException("Check-in not allowed unless the booking is APPROVED.");
        }

        res.setCheckInDate(updated.getCheckInDate());
        res.setCheckOutDate(updated.getCheckOutDate());
        res.setStatus(newStatus);

        Reservation saved = reservationRepository.save(res);

        // If status changed to REJECTED, CANCELLED, or CHECKED_OUT, make room AVAILABLE
        if (("REJECTED".equals(newStatus) || "CANCELLED".equals(newStatus) || "CHECKED_OUT".equals(newStatus)) &&
            !"CANCELLED".equals(oldStatus) && !"REJECTED".equals(oldStatus) && !"CHECKED_OUT".equals(oldStatus)) {
            roomRepository.findById(res.getRoomNumber()).ifPresent(room -> {
                room.setRoomStatus("AVAILABLE");
                roomRepository.save(room);
            });
        }

        // If status changed back to APPROVED or PENDING, block room
        if (("APPROVED".equals(newStatus) || "PENDING".equals(newStatus)) && ("CANCELLED".equals(oldStatus) || "REJECTED".equals(oldStatus))) {
            roomRepository.findById(res.getRoomNumber()).ifPresent(room -> {
                room.setRoomStatus("OCCUPIED");
                roomRepository.save(room);
            });
        }

        return saved;
    }

    public void cancelReservation(Long id) {
        Reservation res = getReservationById(id);
        res.setStatus("CANCELLED");
        reservationRepository.save(res);
        roomRepository.findById(res.getRoomNumber()).ifPresent(room -> {
            room.setRoomStatus("AVAILABLE");
            roomRepository.save(room);
        });
    }

    public List<Reservation> getUpcomingReservations() {
        return reservationRepository.findByStatus("APPROVED").stream()
                .filter(r -> r.getCheckInDate().isAfter(LocalDate.now()))
                .toList();
    }
}
