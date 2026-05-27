package com.tcs.room_service.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "rooms")
public class Room {

    @Id
    @Column(name = "room_number")
    private Integer roomNumber;

    @NotBlank(message = "Room type is required")
    @Column(name = "room_type", nullable = false)
    private String roomType;

    @Positive(message = "Price must be positive")
    @Column(name = "price", nullable = false)
    private Double price;

    @Column(name = "room_status", nullable = false)
    private String roomStatus = "AVAILABLE";

    @Column(name = "availability_date")
    private String availabilityDate;

    public Room() {}

    public Room(Integer roomNumber, String roomType, Double price, String roomStatus, String availabilityDate) {
        this.roomNumber = roomNumber;
        this.roomType = roomType;
        this.price = price;
        this.roomStatus = roomStatus != null ? roomStatus : "AVAILABLE";
        this.availabilityDate = availabilityDate;
    }

    // Builder pattern
    public static RoomBuilder builder() { return new RoomBuilder(); }

    public static class RoomBuilder {
        private Integer roomNumber;
        private String roomType;
        private Double price;
        private String roomStatus = "AVAILABLE";
        private String availabilityDate;

        public RoomBuilder roomNumber(Integer roomNumber) { this.roomNumber = roomNumber; return this; }
        public RoomBuilder roomType(String roomType) { this.roomType = roomType; return this; }
        public RoomBuilder price(Double price) { this.price = price; return this; }
        public RoomBuilder roomStatus(String roomStatus) { this.roomStatus = roomStatus; return this; }
        public RoomBuilder availabilityDate(String availabilityDate) { this.availabilityDate = availabilityDate; return this; }
        public Room build() { return new Room(roomNumber, roomType, price, roomStatus, availabilityDate); }
    }

    public Integer getRoomNumber() { return roomNumber; }
    public void setRoomNumber(Integer roomNumber) { this.roomNumber = roomNumber; }
    public String getRoomType() { return roomType; }
    public void setRoomType(String roomType) { this.roomType = roomType; }
    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }
    public String getRoomStatus() { return roomStatus; }
    public void setRoomStatus(String roomStatus) { this.roomStatus = roomStatus; }
    public String getAvailabilityDate() { return availabilityDate; }
    public void setAvailabilityDate(String availabilityDate) { this.availabilityDate = availabilityDate; }

    @Override
    public String toString() {
        return "Room{roomNumber=" + roomNumber + ", roomType='" + roomType + "', price=" + price +
               ", roomStatus='" + roomStatus + "', availabilityDate='" + availabilityDate + "'}";
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Room)) return false;
        Room room = (Room) o;
        return java.util.Objects.equals(roomNumber, room.roomNumber);
    }

    @Override
    public int hashCode() { return java.util.Objects.hash(roomNumber); }
}
