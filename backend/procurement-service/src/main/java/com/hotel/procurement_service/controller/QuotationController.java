
package com.hotel.procurement_service.controller;

import com.hotel.procurement_service.dto.request.CreateQuotationRequest;
import com.hotel.procurement_service.dto.response.QuotationResponse;
import com.hotel.procurement_service.service.QuotationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quotations")
public class QuotationController {

    private final QuotationService quotationService;

    public QuotationController(QuotationService quotationService) {
        this.quotationService = quotationService;
    }

    // Create quotation
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PROCUREMENT_OFFICER') and !hasRole('ADMIN')")
    public QuotationResponse createQuotation(
            @Valid @RequestBody CreateQuotationRequest request) {

        return quotationService.createQuotation(request);
    }

    // Get all quotations
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER')")
    public List<QuotationResponse> getAllQuotations() {

        return quotationService.getAllQuotations();
    }

    // Get quotation by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER')")
    public QuotationResponse getQuotationById(@PathVariable Long id) {

        return quotationService.getQuotationById(id);
    }

    // Get quotations for a purchase request
    @GetMapping("/purchase-request/{purchaseRequestId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER')")
    public List<QuotationResponse> getQuotationsByPurchaseRequest(
            @PathVariable Long purchaseRequestId) {

        return quotationService.getQuotationsByPurchaseRequest(
                purchaseRequestId);
    }

    // Get quotations from a supplier
    @GetMapping("/supplier/{supplierId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER')")
    public List<QuotationResponse> getQuotationsBySupplier(
            @PathVariable Long supplierId) {

        return quotationService.getQuotationsBySupplier(supplierId);
    }

    // Accept quotation
    @PutMapping("/{id}/accept")
    @PreAuthorize("hasRole('PROCUREMENT_OFFICER') and !hasRole('ADMIN')")
    public QuotationResponse acceptQuotation(@PathVariable Long id) {

        return quotationService.updateQuotationStatus(id, "ACCEPTED");
    }

    // Reject quotation
    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('PROCUREMENT_OFFICER') and !hasRole('ADMIN')")
    public QuotationResponse rejectQuotation(@PathVariable Long id) {

        return quotationService.updateQuotationStatus(id, "REJECTED");
    }
}
