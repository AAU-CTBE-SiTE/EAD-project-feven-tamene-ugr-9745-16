package com.hotel.user_service.dto;

import java.util.Set;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String department,
        Long departmentId,
        Set<String> roles,
        boolean active
) {}
