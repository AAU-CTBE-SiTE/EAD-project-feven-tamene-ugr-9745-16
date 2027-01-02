package com.hotel.procurement_service.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record QuotationResponse(
        Long id,
        Long purchaseRequestId,
        Long supplierId,
        String supplierName,
        String quotationNumber,
        LocalDate quotationDate,
        LocalDate validUntil,
        String status,
        BigDecimal totalAmount,
        String notes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<QuotationItemResponse> items
) {
}