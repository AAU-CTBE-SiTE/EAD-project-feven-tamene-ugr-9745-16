package com.hotel.procurement_service.dto.purchaseorder.response;

import com.hotel.procurement_service.enums.PurchaseOrderStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record PurchaseOrderResponse(
        Long id,
        Long purchaseRequestId,
        Long supplierId,
        String supplierName,
        LocalDate orderDate,
        LocalDate expectedDeliveryDate,
        PurchaseOrderStatus status,
        BigDecimal totalAmount,
        String notes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<PurchaseOrderItemResponse> items
) {
}

