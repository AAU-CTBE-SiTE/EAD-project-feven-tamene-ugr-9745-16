package com.hotel.procurement_service.dto.purchaseorder.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CancelPurchaseOrderRequest(

        @NotBlank(message = "Cancellation reason is required")
        @Size(max = 1000, message = "Reason cannot exceed 1000 characters")
        String reason

) {
}