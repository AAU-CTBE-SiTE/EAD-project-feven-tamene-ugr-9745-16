package com.hotel.procurement_service.dto.response;

import com.hotel.procurement_service.enums.PurchaseRequestStatus;
import java.time.LocalDateTime;
import java.util.List;

public record PurchaseRequestResponse(
        Long id,
        Long requesterId,
        Long departmentId,
        String reason,
        PurchaseRequestStatus status,
        Long departmentHeadApprovedBy,
        LocalDateTime departmentHeadApprovedAt,
        Long procurementApprovedBy,
        LocalDateTime procurementApprovedAt,
        Long reviewedBy,
        LocalDateTime reviewedAt,
        String rejectionReason,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<PurchaseRequestItemResponse> items
) {}
