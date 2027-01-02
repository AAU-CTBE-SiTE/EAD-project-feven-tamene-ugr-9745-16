package com.hotel.procurement_service.dto.invoice;

import com.hotel.procurement_service.enums.InvoiceStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record InvoiceResponse(
        Long id,
        Long purchaseOrderId,
        String invoiceNumber,
        Long supplierId,
        String supplierName,
        LocalDate invoiceDate,
        LocalDate dueDate,
        BigDecimal amount,
        InvoiceStatus status,
        String notes,
        LocalDateTime createdAt
) {}
