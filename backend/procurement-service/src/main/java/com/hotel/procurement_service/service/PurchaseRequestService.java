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
import com.hotel.procurement_service.security.UserAuthenticationDetails;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class PurchaseRequestService {

    private final PurchaseRequestRepository purchaseRequestRepository;

    public PurchaseRequestService(PurchaseRequestRepository purchaseRequestRepository) {
        this.purchaseRequestRepository = purchaseRequestRepository;
    }

    public PurchaseRequestResponse createRequest(CreatePurchaseRequest request, Authentication authentication) {
        UserAuthenticationDetails user = getUserDetails(authentication);
        if (!hasRole(authentication, "EMPLOYEE") || hasRole(authentication, "ADMIN")) {
            throw new AccessDeniedException("Only employees can create purchase requests.");
        }

        PurchaseRequest purchaseRequest = new PurchaseRequest();
        purchaseRequest.setRequesterId(user.userId());
        purchaseRequest.setDepartmentId(user.departmentId());
        purchaseRequest.setReason(request.reason());
        purchaseRequest.setStatus(PurchaseRequestStatus.PENDING_DEPARTMENT_HEAD);

        for (PurchaseRequestItemRequest itemRequest : request.items()) {
            PurchaseRequestItem item = new PurchaseRequestItem();
            item.setItemId(itemRequest.itemId());
            item.setItemName(itemRequest.itemName());
            item.setRequestedQuantity(itemRequest.requestedQuantity());
            item.setNotes(itemRequest.notes());
            purchaseRequest.addItem(item);
        }
        return toResponse(purchaseRequestRepository.save(purchaseRequest));
    }

    @Transactional(readOnly = true)
    public PurchaseRequestResponse getRequestById(Long id, Authentication authentication) {
        PurchaseRequest request = purchaseRequestRepository.findWithItemsById(id)
                .orElseThrow(() -> new EntityNotFoundException("Purchase request not found with ID: " + id));
        checkCanView(request, authentication);
        return toResponse(request);
    }

    @Transactional(readOnly = true)
    public List<PurchaseRequestSummaryResponse> getAllRequests() {
        return purchaseRequestRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toSummaryResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<PurchaseRequestSummaryResponse> getRequestsByRequester(Long requesterId, Authentication authentication) {
        UserAuthenticationDetails user = getUserDetails(authentication);
        boolean privileged = hasRole(authentication, "ADMIN") || hasRole(authentication, "PROCUREMENT_OFFICER");
        if (!privileged && !requesterId.equals(user.userId())) {
            throw new AccessDeniedException("You can only view your own purchase requests.");
        }
        List<PurchaseRequest> requests = purchaseRequestRepository.findByRequesterIdOrderByCreatedAtDesc(requesterId);
        requests.forEach(request -> checkCanView(request, authentication));
        return requests.stream().map(this::toSummaryResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<PurchaseRequestSummaryResponse> getRequestsByDepartment(Long departmentId, Authentication authentication) {
        UserAuthenticationDetails user = getUserDetails(authentication);
        boolean privileged = hasRole(authentication, "ADMIN") || hasRole(authentication, "PROCUREMENT_OFFICER");
        boolean ownDepartmentHead = hasRole(authentication, "DEPARTMENT_HEAD")
                && user.departmentId() != null && user.departmentId().equals(departmentId);
        if (!privileged && !ownDepartmentHead) {
            throw new AccessDeniedException("You cannot view requests from this department.");
        }
        return purchaseRequestRepository.findByDepartmentIdOrderByCreatedAtDesc(departmentId)
                .stream().map(this::toSummaryResponse).toList();
    }

    public PurchaseRequestResponse approveRequest(Long requestId, Authentication authentication) {
        UserAuthenticationDetails user = getUserDetails(authentication);
        PurchaseRequest request = getRequestEntity(requestId);
        if (hasRole(authentication, "ADMIN")) {
            throw new AccessDeniedException("Administrators cannot approve purchase requests.");
        }

        if (hasRole(authentication, "DEPARTMENT_HEAD")) {
            ensureOwnDepartment(request, user);
            if (request.getStatus() != PurchaseRequestStatus.PENDING_DEPARTMENT_HEAD) {
                throw new IllegalStateException("Only requests awaiting Department Head approval can be approved.");
            }
            request.setDepartmentHeadApprovedBy(user.userId());
            request.setDepartmentHeadApprovedAt(LocalDateTime.now());
            request.setStatus(PurchaseRequestStatus.PENDING_PROCUREMENT);
        } else if (hasRole(authentication, "PROCUREMENT_OFFICER")) {
            if (request.getStatus() != PurchaseRequestStatus.PENDING_PROCUREMENT) {
                throw new IllegalStateException("Only requests approved by the Department Head can receive Procurement approval.");
            }
            request.setProcurementApprovedBy(user.userId());
            request.setProcurementApprovedAt(LocalDateTime.now());
            request.setStatus(PurchaseRequestStatus.APPROVED);
            request.setReviewedBy(user.userId());
            request.setReviewedAt(LocalDateTime.now());
        } else {
            throw new AccessDeniedException("Only the Department Head or Procurement Officer can approve requests.");
        }

        request.setRejectionReason(null);
        PurchaseRequest saved = purchaseRequestRepository.save(request);
        return toResponse(purchaseRequestRepository.findWithItemsById(saved.getId()).orElseThrow());
    }

    public PurchaseRequestResponse rejectRequest(Long requestId, String rejectionReason, Authentication authentication) {
        UserAuthenticationDetails user = getUserDetails(authentication);
        PurchaseRequest request = getRequestEntity(requestId);
        if (hasRole(authentication, "ADMIN")) {
            throw new AccessDeniedException("Administrators cannot reject purchase requests.");
        }
        if (rejectionReason == null || rejectionReason.isBlank()) {
            throw new IllegalArgumentException("A rejection reason is required.");
        }

        if (hasRole(authentication, "DEPARTMENT_HEAD")) {
            ensureOwnDepartment(request, user);
            if (request.getStatus() != PurchaseRequestStatus.PENDING_DEPARTMENT_HEAD) {
                throw new IllegalStateException("Only requests awaiting Department Head approval can be rejected.");
            }
        } else if (hasRole(authentication, "PROCUREMENT_OFFICER")) {
            if (request.getStatus() != PurchaseRequestStatus.PENDING_PROCUREMENT) {
                throw new IllegalStateException("Only requests awaiting Procurement approval can be rejected.");
            }
        } else {
            throw new AccessDeniedException("Only the Department Head or Procurement Officer can reject requests.");
        }

        request.setStatus(PurchaseRequestStatus.REJECTED);
        request.setReviewedBy(user.userId());
        request.setReviewedAt(LocalDateTime.now());
        request.setRejectionReason(rejectionReason.trim());
        PurchaseRequest saved = purchaseRequestRepository.save(request);
        return toResponse(purchaseRequestRepository.findWithItemsById(saved.getId()).orElseThrow());
    }

    private void ensureOwnDepartment(PurchaseRequest request, UserAuthenticationDetails user) {
        if (user.departmentId() == null || !user.departmentId().equals(request.getDepartmentId())) {
            throw new AccessDeniedException("Department Heads can review requests from their own department only.");
        }
    }

    private void checkCanView(PurchaseRequest request, Authentication authentication) {
        UserAuthenticationDetails user = getUserDetails(authentication);
        boolean privileged = hasRole(authentication, "ADMIN")
                || hasRole(authentication, "PROCUREMENT_OFFICER")
                || hasRole(authentication, "STOREKEEPER");
        boolean owner = request.getRequesterId().equals(user.userId());
        boolean ownDepartmentHead = hasRole(authentication, "DEPARTMENT_HEAD")
                && user.departmentId() != null && user.departmentId().equals(request.getDepartmentId());
        if (!privileged && !owner && !ownDepartmentHead) {
            throw new AccessDeniedException("You are not allowed to view this purchase request.");
        }
    }

    private UserAuthenticationDetails getUserDetails(Authentication authentication) {
        if (authentication == null || !(authentication.getDetails() instanceof UserAuthenticationDetails details)
                || details.userId() == null) {
            throw new AccessDeniedException("Authenticated user details are missing.");
        }
        return details;
    }

    private boolean hasRole(Authentication authentication, String role) {
        if (authentication == null) return false;
        return authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(authority -> authority.equals("ROLE_" + role) || authority.equals(role));
    }

    private PurchaseRequest getRequestEntity(Long id) {
        return purchaseRequestRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Purchase request not found with ID: " + id));
    }

    private PurchaseRequestResponse toResponse(PurchaseRequest request) {
        List<PurchaseRequestItemResponse> items = request.getItems().stream()
                .map(item -> new PurchaseRequestItemResponse(
                        item.getId(), item.getItemId(), item.getItemName(),
                        item.getRequestedQuantity(), item.getNotes()))
                .toList();
        return new PurchaseRequestResponse(
                request.getId(), request.getRequesterId(), request.getDepartmentId(),
                request.getReason(), request.getStatus(),
                request.getDepartmentHeadApprovedBy(), request.getDepartmentHeadApprovedAt(),
                request.getProcurementApprovedBy(), request.getProcurementApprovedAt(),
                request.getReviewedBy(), request.getReviewedAt(), request.getRejectionReason(),
                request.getCreatedAt(), request.getUpdatedAt(), items);
    }

    private PurchaseRequestSummaryResponse toSummaryResponse(PurchaseRequest request) {
        return new PurchaseRequestSummaryResponse(
                request.getId(), request.getRequesterId(), request.getDepartmentId(),
                request.getReason(), request.getStatus(), request.getCreatedAt());
    }
}
