package com.hotel.user_service.service;

import com.hotel.user_service.dto.*;
import com.hotel.user_service.entity.User;
import com.hotel.user_service.repository.UserRepository;
import com.hotel.user_service.security.JwtService;
import org.springframework.security.authentication.*;
import org.springframework.stereotype.Service;
import jakarta.persistence.EntityNotFoundException;

import java.util.List;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager,
                       UserRepository userRepository,
                       JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email(), request.password()
                )
        );

        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() ->
                        new EntityNotFoundException("User not found"));

        String token = jwtService.generateToken(user);

        Long departmentId = user.getDepartment() != null
                ? user.getDepartment().getId()
                : null;

        List<String> roles = user.getRoles()
                .stream()
                .map(role -> role.getName())
                .toList();

        return new AuthResponse(
                token,
                "Bearer",
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                departmentId,
                roles
        );
    }
}