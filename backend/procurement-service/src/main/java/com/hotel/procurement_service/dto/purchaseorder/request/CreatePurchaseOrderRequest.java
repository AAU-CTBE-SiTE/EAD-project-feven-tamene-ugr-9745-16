package com.hotel.procurement_service.dto.purchaseorder.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record CreatePurchaseOrderRequest(

        @NotNull
        Long purchaseRequestId,

        @NotNull
        Long supplierId,

        @NotNull
        @Size(min = 1, max = 255)
        String supplierName,

        LocalDate expectedDeliveryDate,

        @Size(max = 1000)
        String notes,

        @NotEmpty
        @Valid
        List<PurchaseOrderItemRequest> items

) {
}
