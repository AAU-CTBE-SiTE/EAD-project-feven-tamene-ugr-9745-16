package com.hotel.procurement_service.dto.invoice;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateInvoiceRequest(
        @NotNull Long purchaseOrderId,
        @NotBlank String invoiceNumber,
        @NotNull Long supplierId,
        @NotBlank String supplierName,
        @NotNull LocalDate invoiceDate,
        LocalDate dueDate,
        @NotNull @DecimalMin("0.01") BigDecimal amount,
        String notes
) {}
