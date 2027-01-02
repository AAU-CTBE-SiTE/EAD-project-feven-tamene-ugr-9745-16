package com.hotel.supplier_inventory_service.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record CreateGoodsReceiptRequest(
        @NotNull Long orderId,
        String notes,
        @NotEmpty List<@Valid GoodsReceiptItemRequest> items
) {}
