package com.hotel.procurement_service.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record QuotationItemRequest(

        @NotNull
        Long itemId,

        @NotBlank
        @Size(max = 255)
        String itemName,

        @NotNull
        @Min(1)
        Integer quantity,

        @NotNull
        @DecimalMin("0.00")
        BigDecimal unitPrice
) {
}
