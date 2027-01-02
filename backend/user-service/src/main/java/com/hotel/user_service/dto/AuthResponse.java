package com.hotel.user_service.dto;

import java.util.List;

public record AuthResponse(
        String token,
        String tokenType,
        Long userId,
        String fullName,
        String email,
        Long departmentId,
        List<String> roles
) {}