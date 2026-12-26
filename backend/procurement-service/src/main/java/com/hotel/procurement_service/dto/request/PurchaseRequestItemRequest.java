package com.hotel.procurement_service.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PurchaseRequestItemRequest(

        @NotNull(message = "Item ID is required")
        Long itemId,

        @NotBlank(message = "Item name is required")
        @Size(max = 255, message = "Item name cannot exceed 255 characters")
        String itemName,

        @NotNull(message = "Requested quantity is required")
        @Min(value = 1, message = "Requested quantity must be at least 1")
        Integer requestedQuantity,

        @Size(max = 500, message = "Notes cannot exceed 500 characters")
        String notes

) {
}
