package com.hotel.procurement_service.dto.response;

import java.math.BigDecimal;

public record QuotationItemResponse(
        Long id,
        Long itemId,
        String itemName,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal
) {
}