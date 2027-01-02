package com.hotel.procurement_service.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record CreateQuotationRequest(

        @NotNull
        Long purchaseRequestId,

        @NotNull
        Long supplierId,

        @NotBlank
        @Size(max = 255)
        String supplierName,

        @NotBlank
        @Size(max = 100)
        String quotationNumber,

        @NotNull
        LocalDate quotationDate,

        LocalDate validUntil,

        @Size(max = 1000)
        String notes,

        @NotEmpty
        @Valid
        List<QuotationItemRequest> items
) {
}
