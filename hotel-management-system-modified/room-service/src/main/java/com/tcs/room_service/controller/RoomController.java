package com.tcs.room_service.controller;

import com.tcs.room_service.entity.Room;
import com.tcs.room_service.service.RoomService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {
    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Room>> getAllRooms() {
        return ResponseEntity.ok(roomService.getAllRooms());
    }

    @GetMapping("/available")
    public ResponseEntity<List<Room>> getAvailableRooms() {
        return ResponseEntity.ok(roomService.getAvailableRooms());
    }

    @GetMapping("/{roomNumber}")
    public ResponseEntity<Room> getRoomByNumber(@PathVariable Integer roomNumber) {
        return ResponseEntity.ok(roomService.getRoomByNumber(roomNumber));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Room> addRoom(@Valid @RequestBody Room room) {
        return ResponseEntity.status(HttpStatus.CREATED).body(roomService.addRoom(room));
    }

    @PutMapping("/{roomNumber}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Room> updateRoom(@PathVariable Integer roomNumber, @Valid @RequestBody Room room) {
        return ResponseEntity.ok(roomService.updateRoom(roomNumber, room));
    }

    @PatchMapping("/{roomNumber}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Room> updateStatus(@PathVariable Integer roomNumber,
                                              @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(roomService.updateRoomStatus(roomNumber, body.get("status"), body.get("availabilityDate")));
    }

    @DeleteMapping("/{roomNumber}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String,String>> deleteRoom(@PathVariable Integer roomNumber) {
        roomService.deleteRoom(roomNumber);
        return ResponseEntity.ok(Map.of("message", "Room " + roomNumber + " deleted successfully"));
    }
}
