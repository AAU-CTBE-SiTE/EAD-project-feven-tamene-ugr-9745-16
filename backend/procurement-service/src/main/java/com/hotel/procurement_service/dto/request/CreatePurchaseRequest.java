package com.hotel.procurement_service.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CreatePurchaseRequest(

        @NotNull(message = "Requester ID is required")
        Long requesterId,

        Long departmentId,

        @NotBlank(message = "Request reason is required")
        @Size(max = 1000, message = "Reason cannot exceed 1000 characters")
        String reason,

        @NotEmpty(message = "At least one item is required")
        @Valid
        List<PurchaseRequestItemRequest> items

) {
}
