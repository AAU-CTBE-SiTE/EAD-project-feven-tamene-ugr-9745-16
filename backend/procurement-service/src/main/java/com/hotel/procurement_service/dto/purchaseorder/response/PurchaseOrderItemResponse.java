package com.hotel.procurement_service.dto.purchaseorder.response;

import java.math.BigDecimal;

public record PurchaseOrderItemResponse(
        Long id,
        Long itemId,
        String itemName,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal
) {
}

