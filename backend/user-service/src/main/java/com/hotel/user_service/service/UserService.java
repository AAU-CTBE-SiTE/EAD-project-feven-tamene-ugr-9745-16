package com.hotel.user_service.service;

import com.hotel.user_service.dto.RegisterRequest;
import com.hotel.user_service.dto.UserResponse;
import com.hotel.user_service.entity.*;
import com.hotel.user_service.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       DepartmentRepository departmentRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.departmentRepository = departmentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.email())) {
            throw new IllegalStateException("Email already registered");
        }

        User user = new User();

        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setPhone(request.phone());

        if (request.departmentId() != null) {
            Department department = departmentRepository
                    .findById(request.departmentId())
                    .orElseThrow(() ->
                            new jakarta.persistence.EntityNotFoundException(
                                    "Department not found"
                            ));

            user.setDepartment(department);
        }

        Role employeeRole = roleRepository.findByName("EMPLOYEE")
                .orElseThrow(() ->
                        new IllegalStateException("EMPLOYEE role not found"));

        user.getRoles().add(employeeRole);

        User savedUser = userRepository.save(user);

        return toResponse(savedUser);
    }

    public UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getDepartment() != null
                        ? user.getDepartment().getName()
                        : null,
                user.getRoles().stream()
                        .map(Role::getName)
                        .collect(Collectors.toSet())
        );
    }
    public void resetTestPassword(String newPassword) {
        User user = userRepository.findByEmail("employee@test.com")
                .orElseThrow(() ->
                        new jakarta.persistence.EntityNotFoundException(
                                "Test user not found"
                        ));

        user.setPasswordHash(passwordEncoder.encode(newPassword));

        userRepository.save(user);
    }
}
