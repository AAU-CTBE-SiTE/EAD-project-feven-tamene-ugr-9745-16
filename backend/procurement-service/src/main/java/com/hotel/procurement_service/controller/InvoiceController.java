package com.hotel.procurement_service.controller;

import com.hotel.procurement_service.dto.invoice.CreateInvoiceRequest;
import com.hotel.procurement_service.dto.invoice.InvoiceResponse;
import com.hotel.procurement_service.dto.invoice.InvoiceStatusRequest;
import com.hotel.procurement_service.service.InvoiceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PROCUREMENT_OFFICER') and !hasRole('ADMIN')")
    public InvoiceResponse createInvoice(@Valid @RequestBody CreateInvoiceRequest request) {
        return invoiceService.createInvoice(request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER')")
    public List<InvoiceResponse> getAllInvoices() {
        return invoiceService.getAllInvoices();
    }

    @GetMapping("/purchase-order/{orderId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER')")
    public List<InvoiceResponse> getInvoicesByOrder(@PathVariable Long orderId) {
        return invoiceService.getInvoicesByOrder(orderId);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('PROCUREMENT_OFFICER') and !hasRole('ADMIN')")
    public InvoiceResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody InvoiceStatusRequest request) {
        return invoiceService.updateStatus(id, request.status());
    }
}
