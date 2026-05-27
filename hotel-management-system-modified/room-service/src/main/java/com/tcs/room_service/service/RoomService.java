package com.tcs.room_service.service;

import com.tcs.room_service.entity.Room;
import com.tcs.room_service.exception.*;
import com.tcs.room_service.repository.RoomRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class RoomService {
    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    public Room addRoom(Room room) {
        if (roomRepository.existsById(room.getRoomNumber()))
            throw new RoomNotAvailableException("Room " + room.getRoomNumber() + " already exists");
        return roomRepository.save(room);
    }

    public Room getRoomByNumber(Integer roomNumber) {
        return roomRepository.findById(roomNumber)
                .orElseThrow(() -> new RoomNotFoundException("Room not found: " + roomNumber));
    }

    public List<Room> getAllRooms() { return roomRepository.findAll(); }

    public List<Room> getAvailableRooms() { return roomRepository.findByRoomStatus("AVAILABLE"); }

    public Room updateRoomStatus(Integer roomNumber, String status, String availabilityDate) {
        Room room = getRoomByNumber(roomNumber);
        room.setRoomStatus(status);
        room.setAvailabilityDate(availabilityDate);
        return roomRepository.save(room);
    }

    public Room updateRoom(Integer roomNumber, Room updatedRoom) {
        Room room = getRoomByNumber(roomNumber);
        room.setRoomType(updatedRoom.getRoomType());
        room.setPrice(updatedRoom.getPrice());
        room.setRoomStatus(updatedRoom.getRoomStatus());
        room.setAvailabilityDate(updatedRoom.getAvailabilityDate());
        return roomRepository.save(room);
    }

    public void deleteRoom(Integer roomNumber) {
        if (!roomRepository.existsById(roomNumber))
            throw new RoomNotFoundException("Room not found: " + roomNumber);
        roomRepository.deleteById(roomNumber);
    }
}
