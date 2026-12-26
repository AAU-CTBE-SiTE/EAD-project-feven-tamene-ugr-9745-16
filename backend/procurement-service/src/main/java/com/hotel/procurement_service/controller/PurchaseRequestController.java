package com.hotel.procurement_service.controller;

import com.hotel.procurement_service.dto.request.CreatePurchaseRequest;
import com.hotel.procurement_service.dto.response.PurchaseRequestResponse;
import com.hotel.procurement_service.dto.response.PurchaseRequestSummaryResponse;
import com.hotel.procurement_service.service.PurchaseRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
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

    // Create a purchase request
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PurchaseRequestResponse createRequest(
            @Valid @RequestBody CreatePurchaseRequest request) {

        return purchaseRequestService.createRequest(request);
    }

    // Get all purchase requests
    @GetMapping
    public List<PurchaseRequestSummaryResponse> getAllRequests() {
        return purchaseRequestService.getAllRequests();
    }

    // Get one purchase request
    @GetMapping("/{id}")
    public PurchaseRequestResponse getRequestById(
            @PathVariable Long id) {

        return purchaseRequestService.getRequestById(id);
    }

    // Get requests by requester
    @GetMapping("/requester/{requesterId}")
    public List<PurchaseRequestSummaryResponse> getRequestsByRequester(
            @PathVariable Long requesterId) {

        return purchaseRequestService.getRequestsByRequester(requesterId);
    }

    // Get requests by department
    @GetMapping("/department/{departmentId}")
    public List<PurchaseRequestSummaryResponse> getRequestsByDepartment(
            @PathVariable Long departmentId) {

        return purchaseRequestService.getRequestsByDepartment(departmentId);
    }

    // Approve a purchase request
    @PutMapping("/{id}/approve")
    public PurchaseRequestResponse approveRequest(
            @PathVariable Long id,
            @RequestParam Long reviewerId) {

        return purchaseRequestService.approveRequest(id, reviewerId);
    }

    // Reject a purchase request
    @PutMapping("/{id}/reject")
    public PurchaseRequestResponse rejectRequest(
            @PathVariable Long id,
            @RequestParam Long reviewerId,
            @RequestParam String rejectionReason) {

        return purchaseRequestService.rejectRequest(
                id, reviewerId, rejectionReason);
    }
}

