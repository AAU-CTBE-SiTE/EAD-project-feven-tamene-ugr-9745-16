package com.hotel.procurement_service.security;

public record UserAuthenticationDetails(
        Long userId,
        Long departmentId
) {
}
