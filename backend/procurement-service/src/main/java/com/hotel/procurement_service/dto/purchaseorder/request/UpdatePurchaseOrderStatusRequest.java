package com.hotel.procurement_service.dto.purchaseorder.request;

import com.hotel.procurement_service.enums.PurchaseOrderStatus;
import jakarta.validation.constraints.NotNull;

public record UpdatePurchaseOrderStatusRequest(

        @NotNull(message = "Status is required")
        PurchaseOrderStatus status

) {
}
