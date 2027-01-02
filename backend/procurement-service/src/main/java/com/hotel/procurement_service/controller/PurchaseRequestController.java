package com.hotel.procurement_service.controller;

import com.hotel.procurement_service.dto.request.CreatePurchaseRequest;
import com.hotel.procurement_service.dto.response.PurchaseRequestResponse;
import com.hotel.procurement_service.dto.response.PurchaseRequestSummaryResponse;
import com.hotel.procurement_service.service.PurchaseRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/purchase-requests")
public class PurchaseRequestController {

    private final PurchaseRequestService purchaseRequestService;

    public PurchaseRequestController(
            PurchaseRequestService purchaseRequestService) {
        this.purchaseRequestService = purchaseRequestService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('EMPLOYEE')")
    public PurchaseRequestResponse createRequest(
            @Valid @RequestBody CreatePurchaseRequest request,
            Authentication authentication) {

        return purchaseRequestService.createRequest(request, authentication);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER')")
    public List<PurchaseRequestSummaryResponse> getAllRequests() {
        return purchaseRequestService.getAllRequests();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEPARTMENT_HEAD', 'PROCUREMENT_OFFICER', 'ADMIN', 'STOREKEEPER')")
    public PurchaseRequestResponse getRequestById(
            @PathVariable Long id,
            Authentication authentication) {

        return purchaseRequestService.getRequestById(id, authentication);
    }

    @GetMapping("/requester/{requesterId}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'DEPARTMENT_HEAD', 'PROCUREMENT_OFFICER', 'ADMIN')")
    public List<PurchaseRequestSummaryResponse> getRequestsByRequester(
            @PathVariable Long requesterId,
            Authentication authentication) {

        return purchaseRequestService.getRequestsByRequester(
                requesterId, authentication);
    }

    @GetMapping("/department/{departmentId}")
    @PreAuthorize("hasAnyRole('DEPARTMENT_HEAD', 'PROCUREMENT_OFFICER', 'ADMIN')")
    public List<PurchaseRequestSummaryResponse> getRequestsByDepartment(
            @PathVariable Long departmentId,
            Authentication authentication) {

        return purchaseRequestService.getRequestsByDepartment(
                departmentId, authentication);
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('DEPARTMENT_HEAD', 'PROCUREMENT_OFFICER')")
    public PurchaseRequestResponse approveRequest(
            @PathVariable Long id,
            Authentication authentication) {

        return purchaseRequestService.approveRequest(id, authentication);
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('DEPARTMENT_HEAD', 'PROCUREMENT_OFFICER')")
    public PurchaseRequestResponse rejectRequest(
            @PathVariable Long id,
            @RequestParam String rejectionReason,
            Authentication authentication) {

        return purchaseRequestService.rejectRequest(
                id, rejectionReason, authentication);
    }
}


