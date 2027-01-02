package com.hotel.user_service.service;

import com.hotel.user_service.dto.RegisterRequest;
import com.hotel.user_service.dto.ManagedUserRequest;
import com.hotel.user_service.dto.UserResponse;
import com.hotel.user_service.entity.*;
import com.hotel.user_service.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import jakarta.persistence.EntityNotFoundException;
import java.util.Set;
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
                user.getDepartment() != null ? user.getDepartment().getName() : null,
                user.getDepartment() != null ? user.getDepartment().getId() : null,
                user.getRoles().stream().map(Role::getName).collect(Collectors.toSet()),
                user.isActive()
        );
    }

    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found with ID: " + id));
        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public java.util.List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public UserResponse createManagedUser(ManagedUserRequest request) {
        if (request.password() == null || request.password().length() < 8) {
            throw new IllegalArgumentException("A password of at least 8 characters is required.");
        }
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalStateException("Email already registered.");
        }
        User user = new User();
        applyManagedUserFields(user, request);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateManagedUser(Long id, ManagedUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found with ID: " + id));
        String normalizedEmail = request.email().trim().toLowerCase();
        userRepository.findByEmail(normalizedEmail).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new IllegalStateException("Email is already used by another account.");
            }
        });
        applyManagedUserFields(user, request);
        if (request.password() != null && !request.password().isBlank()) {
            if (request.password().length() < 8) {
                throw new IllegalArgumentException("Password must contain at least 8 characters.");
            }
            user.setPasswordHash(passwordEncoder.encode(request.password()));
        }
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse setUserActive(Long id, boolean active) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found with ID: " + id));
        user.setActive(active);
        return toResponse(userRepository.save(user));
    }

    private void applyManagedUserFields(User user, ManagedUserRequest request) {
        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPhone(request.phone());
        user.setActive(request.active() == null || request.active());

        if (request.departmentId() == null) {
            user.setDepartment(null);
        } else {
            Department department = departmentRepository.findById(request.departmentId())
                    .orElseThrow(() -> new EntityNotFoundException("Department not found."));
            user.setDepartment(department);
        }

        Set<Role> roles = request.roles().stream()
                .map(name -> roleRepository.findByName(name.trim().toUpperCase())
                        .orElseThrow(() -> new EntityNotFoundException("Role not found: " + name)))
                .collect(Collectors.toSet());
        boolean adminAssigned = roles.stream().anyMatch(role -> role.getName().equals("ADMIN"));
        if (adminAssigned && roles.size() > 1) {
            throw new IllegalArgumentException("ADMIN must be assigned as the only role on an account.");
        }
        user.setRoles(roles);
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
