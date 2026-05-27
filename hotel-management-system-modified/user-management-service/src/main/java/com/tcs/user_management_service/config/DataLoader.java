package com.tcs.user_management_service.config;

import com.tcs.user_management_service.entity.User;
import com.tcs.user_management_service.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataLoader(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@hotel.com")) {
            userRepository.save(User.builder()
                    .fullName("Hotel Admin")
                    .email("admin@hotel.com")
                    .mobileNumber("9000000001")
                    .password(passwordEncoder.encode("admin123"))
                    .role(User.Role.ADMIN)
                    .build());
            System.out.println("✅ Admin user created: admin@hotel.com / admin123");
        }

        if (!userRepository.existsByEmail("customer@hotel.com")) {
            userRepository.save(User.builder()
                    .fullName("Test Customer")
                    .email("customer@hotel.com")
                    .mobileNumber("9000000002")
                    .password(passwordEncoder.encode("customer123"))
                    .role(User.Role.CUSTOMER)
                    .build());
            System.out.println("✅ Customer user created: customer@hotel.com / customer123");
        }
    }
}
