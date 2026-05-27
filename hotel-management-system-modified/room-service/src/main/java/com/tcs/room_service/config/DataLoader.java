package com.tcs.room_service.config;

import com.tcs.room_service.entity.Room;
import com.tcs.room_service.repository.RoomRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    private final RoomRepository roomRepository;

    public DataLoader(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    @Override
    public void run(String... args) {
        if (roomRepository.count() == 0) {
            roomRepository.save(Room.builder().roomNumber(101).roomType("1BHK").price(1500.0).roomStatus("AVAILABLE").availabilityDate("2026-06-01").build());
            roomRepository.save(Room.builder().roomNumber(102).roomType("1BHK").price(1500.0).roomStatus("OCCUPIED").availabilityDate("2026-06-15").build());
            roomRepository.save(Room.builder().roomNumber(201).roomType("2BHK").price(2500.0).roomStatus("AVAILABLE").availabilityDate("2026-06-01").build());
            roomRepository.save(Room.builder().roomNumber(202).roomType("2BHK").price(2500.0).roomStatus("AVAILABLE").availabilityDate("2026-06-01").build());
            roomRepository.save(Room.builder().roomNumber(301).roomType("3BHK").price(4000.0).roomStatus("AVAILABLE").availabilityDate("2026-06-01").build());
            roomRepository.save(Room.builder().roomNumber(302).roomType("3BHK").price(4000.0).roomStatus("AVAILABLE").availabilityDate("2026-06-01").build());
            System.out.println("✅ Sample rooms loaded");
        }
    }
}
