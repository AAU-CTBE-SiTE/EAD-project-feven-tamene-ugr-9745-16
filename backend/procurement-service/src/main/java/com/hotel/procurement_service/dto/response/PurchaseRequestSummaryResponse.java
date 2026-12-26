
package com.hotel.procurement_service.dto.response;

import com.hotel.procurement_service.enums.PurchaseRequestStatus;

import java.time.LocalDateTime;

public record PurchaseRequestSummaryResponse(
        Long id,
        Long requesterId,
        Long departmentId,
        String reason,
        PurchaseRequestStatus status,
        LocalDateTime createdAt
) {
}

