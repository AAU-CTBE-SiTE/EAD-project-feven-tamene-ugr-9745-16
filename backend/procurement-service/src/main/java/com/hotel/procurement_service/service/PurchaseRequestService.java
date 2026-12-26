
package com.hotel.procurement_service.service;

import com.hotel.procurement_service.dto.request.CreatePurchaseRequest;
import com.hotel.procurement_service.dto.request.PurchaseRequestItemRequest;
import com.hotel.procurement_service.dto.response.PurchaseRequestItemResponse;
import com.hotel.procurement_service.dto.response.PurchaseRequestResponse;
import com.hotel.procurement_service.dto.response.PurchaseRequestSummaryResponse;
import com.hotel.procurement_service.entity.PurchaseRequest;
import com.hotel.procurement_service.entity.PurchaseRequestItem;
import com.hotel.procurement_service.enums.PurchaseRequestStatus;
import com.hotel.procurement_service.repository.PurchaseRequestRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class PurchaseRequestService {

    private final PurchaseRequestRepository purchaseRequestRepository;

    public PurchaseRequestService(
            PurchaseRequestRepository purchaseRequestRepository) {
        this.purchaseRequestRepository = purchaseRequestRepository;
    }

    // Create a new purchase request
    public PurchaseRequestResponse createRequest(CreatePurchaseRequest request) {

        PurchaseRequest purchaseRequest = new PurchaseRequest();

        purchaseRequest.setRequesterId(request.requesterId());
        purchaseRequest.setDepartmentId(request.departmentId());
        purchaseRequest.setReason(request.reason());
        purchaseRequest.setStatus(PurchaseRequestStatus.PENDING);

        for (PurchaseRequestItemRequest itemRequest : request.items()) {

            PurchaseRequestItem item = new PurchaseRequestItem();

            item.setItemId(itemRequest.itemId());
            item.setItemName(itemRequest.itemName());
            item.setRequestedQuantity(itemRequest.requestedQuantity());
            item.setNotes(itemRequest.notes());

            purchaseRequest.addItem(item);
        }

        PurchaseRequest saved =
                purchaseRequestRepository.save(purchaseRequest);

        return toResponse(saved);
    }

    // Retrieve one request by ID
    @Transactional(readOnly = true)
    public PurchaseRequestResponse getRequestById(Long id) {

        PurchaseRequest request = purchaseRequestRepository
                .findWithItemsById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Purchase request not found with ID: " + id));

        return toResponse(request);
    }

    // Retrieve all requests as summaries
    @Transactional(readOnly = true)
    public List<PurchaseRequestSummaryResponse> getAllRequests() {

        return purchaseRequestRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toSummaryResponse)
                .toList();
    }

    // Retrieve requests belonging to one requester
    @Transactional(readOnly = true)
    public List<PurchaseRequestSummaryResponse> getRequestsByRequester(
            Long requesterId) {

        return purchaseRequestRepository
                .findByRequesterIdOrderByCreatedAtDesc(requesterId)
                .stream()
                .map(this::toSummaryResponse)
                .toList();
    }

    // Retrieve requests belonging to one department
    @Transactional(readOnly = true)
    public List<PurchaseRequestSummaryResponse> getRequestsByDepartment(
            Long departmentId) {

        return purchaseRequestRepository
                .findByDepartmentIdOrderByCreatedAtDesc(departmentId)
                .stream()
                .map(this::toSummaryResponse)
                .toList();
    }

    // Approve a pending request
    public PurchaseRequestResponse approveRequest(
            Long requestId, Long reviewerId) {

        PurchaseRequest request = getRequestEntity(requestId);

        if (request.getStatus() != PurchaseRequestStatus.PENDING) {
            throw new IllegalStateException(
                    "Only pending requests can be approved.");
        }

        request.setStatus(PurchaseRequestStatus.APPROVED);
        request.setReviewedBy(reviewerId);
        request.setReviewedAt(LocalDateTime.now());
        request.setRejectionReason(null);

        PurchaseRequest saved = purchaseRequestRepository.save(request);

        return toResponse(
                purchaseRequestRepository.findWithItemsById(saved.getId())
                        .orElseThrow());

    }

    // Reject a pending request
    public PurchaseRequestResponse rejectRequest(
            Long requestId, Long reviewerId, String rejectionReason) {

        PurchaseRequest request = getRequestEntity(requestId);

        if (request.getStatus() != PurchaseRequestStatus.PENDING) {
            throw new IllegalStateException(
                    "Only pending requests can be rejected.");
        }

        if (rejectionReason == null || rejectionReason.isBlank()) {
            throw new IllegalArgumentException(
                    "A rejection reason is required.");
        }

        request.setStatus(PurchaseRequestStatus.REJECTED);
        request.setReviewedBy(reviewerId);
        request.setReviewedAt(LocalDateTime.now());
        request.setRejectionReason(rejectionReason);

        PurchaseRequest saved = purchaseRequestRepository.save(request);

        return toResponse(
                purchaseRequestRepository.findWithItemsById(saved.getId())
                        .orElseThrow());
    }

    // Find a request entity or report that it does not exist
    private PurchaseRequest getRequestEntity(Long id) {

        return purchaseRequestRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Purchase request not found with ID: " + id));
    }

    // Convert entity into detailed response DTO
    private PurchaseRequestResponse toResponse(PurchaseRequest request) {

        List<PurchaseRequestItemResponse> items =
                request.getItems()
                        .stream()
                        .map(item -> new PurchaseRequestItemResponse(
                                item.getId(),
                                item.getItemId(),
                                item.getItemName(),
                                item.getRequestedQuantity(),
                                item.getNotes()
                        ))
                        .toList();

        return new PurchaseRequestResponse(
                request.getId(),
                request.getRequesterId(),
                request.getDepartmentId(),
                request.getReason(),
                request.getStatus(),
                request.getReviewedBy(),
                request.getReviewedAt(),
                request.getRejectionReason(),
                request.getCreatedAt(),
                request.getUpdatedAt(),
                items
        );
    }

    // Convert entity into shorter summary response DTO
    private PurchaseRequestSummaryResponse toSummaryResponse(
            PurchaseRequest request) {

        return new PurchaseRequestSummaryResponse(
                request.getId(),
                request.getRequesterId(),
                request.getDepartmentId(),
                request.getReason(),
                request.getStatus(),
                request.getCreatedAt()
        );
    }
}

