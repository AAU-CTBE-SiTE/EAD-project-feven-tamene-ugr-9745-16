package com.hotel.user_service.controller;

import com.hotel.user_service.dto.UserResponse;
import com.hotel.user_service.repository.UserRepository;
import com.hotel.user_service.service.UserService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final UserService userService;

    public UserController(UserRepository userRepository,
                          UserService userService) {
        this.userRepository = userRepository;
        this.userService = userService;
    }

    @GetMapping("/ping")
    public String ping() {
        return "User Service is working!";
    }

    @GetMapping
    public List<UserResponse> getUsers() {
        return userRepository.findAll()
                .stream()
                .map(userService::toResponse)
                .toList();
    }
    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(userService::toResponse)
                .orElseThrow(() ->
                        new jakarta.persistence.EntityNotFoundException(
                                "User not found with ID: " + id
                        )
                );
    }
}