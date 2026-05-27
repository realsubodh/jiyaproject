package com.tcs.room_service.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Entity
@Table(name = "reservations")
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "reservation_id")
    private Long reservationId;

    @NotNull(message = "User ID is required")
    @Column(name = "user_id", nullable = false)
    private Long userId;

    @NotNull(message = "Room number is required")
    @Column(name = "room_number", nullable = false)
    private Integer roomNumber;

    @Column(name = "booking_date")
    private LocalDate bookingDate = LocalDate.now();

    @NotNull(message = "Check-in date is required")
    @Column(name = "check_in_date", nullable = false)
    private LocalDate checkInDate;

    @NotNull(message = "Check-out date is required")
    @Column(name = "check_out_date", nullable = false)
    private LocalDate checkOutDate;

    @Column(name = "status")
    private String status = "PENDING";

    @Column(name = "upcoming_booking_date")
    private LocalDate upcomingBookingDate;

    @Column(name = "package_id")
    private Long packageId;

    public Reservation() {}

    public Reservation(Long reservationId, Long userId, Integer roomNumber, LocalDate bookingDate,
                        LocalDate checkInDate, LocalDate checkOutDate, String status,
                        LocalDate upcomingBookingDate, Long packageId) {
        this.reservationId = reservationId;
        this.userId = userId;
        this.roomNumber = roomNumber;
        this.bookingDate = bookingDate != null ? bookingDate : LocalDate.now();
        this.checkInDate = checkInDate;
        this.checkOutDate = checkOutDate;
        this.status = status != null ? status : "PENDING";
        this.upcomingBookingDate = upcomingBookingDate;
        this.packageId = packageId;
    }

    public static ReservationBuilder builder() { return new ReservationBuilder(); }

    public static class ReservationBuilder {
        private Long reservationId;
        private Long userId;
        private Integer roomNumber;
        private LocalDate bookingDate = LocalDate.now();
        private LocalDate checkInDate;
        private LocalDate checkOutDate;
        private String status = "PENDING";
        private LocalDate upcomingBookingDate;
        private Long packageId;

        public ReservationBuilder reservationId(Long reservationId) { this.reservationId = reservationId; return this; }
        public ReservationBuilder userId(Long userId) { this.userId = userId; return this; }
        public ReservationBuilder roomNumber(Integer roomNumber) { this.roomNumber = roomNumber; return this; }
        public ReservationBuilder bookingDate(LocalDate bookingDate) { this.bookingDate = bookingDate; return this; }
        public ReservationBuilder checkInDate(LocalDate checkInDate) { this.checkInDate = checkInDate; return this; }
        public ReservationBuilder checkOutDate(LocalDate checkOutDate) { this.checkOutDate = checkOutDate; return this; }
        public ReservationBuilder status(String status) { this.status = status; return this; }
        public ReservationBuilder upcomingBookingDate(LocalDate upcomingBookingDate) { this.upcomingBookingDate = upcomingBookingDate; return this; }
        public ReservationBuilder packageId(Long packageId) { this.packageId = packageId; return this; }
        public Reservation build() {
            return new Reservation(reservationId, userId, roomNumber, bookingDate, checkInDate, checkOutDate, status, upcomingBookingDate, packageId);
        }
    }

    public Long getReservationId() { return reservationId; }
    public void setReservationId(Long reservationId) { this.reservationId = reservationId; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Integer getRoomNumber() { return roomNumber; }
    public void setRoomNumber(Integer roomNumber) { this.roomNumber = roomNumber; }
    public LocalDate getBookingDate() { return bookingDate; }
    public void setBookingDate(LocalDate bookingDate) { this.bookingDate = bookingDate; }
    public LocalDate getCheckInDate() { return checkInDate; }
    public void setCheckInDate(LocalDate checkInDate) { this.checkInDate = checkInDate; }
    public LocalDate getCheckOutDate() { return checkOutDate; }
    public void setCheckOutDate(LocalDate checkOutDate) { this.checkOutDate = checkOutDate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDate getUpcomingBookingDate() { return upcomingBookingDate; }
    public void setUpcomingBookingDate(LocalDate upcomingBookingDate) { this.upcomingBookingDate = upcomingBookingDate; }
    public Long getPackageId() { return packageId; }
    public void setPackageId(Long packageId) { this.packageId = packageId; }

    @Override
    public String toString() {
        return "Reservation{reservationId=" + reservationId + ", userId=" + userId +
               ", roomNumber=" + roomNumber + ", status='" + status + "'}";
    }
}
