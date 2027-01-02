package com.hotel.supplier_inventory_service.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record GoodsReceiptItemRequest(
        @NotNull Long itemId,
        @NotNull @Min(0) Integer acceptedQty,
        @NotNull @Min(0) Integer damagedQty,
        @NotNull @Min(0) Integer missingQty
) {}
