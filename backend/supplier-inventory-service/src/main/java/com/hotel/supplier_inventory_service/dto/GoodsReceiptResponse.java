package com.hotel.supplier_inventory_service.dto;

import java.time.LocalDateTime;

public record GoodsReceiptResponse(
        Long id,
        Long orderId,
        Long itemId,
        String itemName,
        Integer acceptedQty,
        Integer damagedQty,
        Integer missingQty,
        LocalDateTime receivedAt
) {}
