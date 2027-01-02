package com.hotel.procurement_service.dto.invoice;

import com.hotel.procurement_service.enums.InvoiceStatus;
import jakarta.validation.constraints.NotNull;

public record InvoiceStatusRequest(@NotNull InvoiceStatus status) {}
