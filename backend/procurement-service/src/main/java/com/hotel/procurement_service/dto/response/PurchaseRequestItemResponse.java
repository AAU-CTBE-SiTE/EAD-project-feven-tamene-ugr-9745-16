
package com.hotel.procurement_service.dto.response;

public record PurchaseRequestItemResponse(
        Long id,
        Long itemId,
        String itemName,
        Integer requestedQuantity,
        String notes
) {
}
