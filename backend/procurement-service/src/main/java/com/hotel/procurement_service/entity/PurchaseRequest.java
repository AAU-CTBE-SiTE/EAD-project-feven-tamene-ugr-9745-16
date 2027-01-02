package com.hotel.procurement_service.entity;

import com.hotel.procurement_service.enums.PurchaseRequestStatus;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "purchase_requests")
public class PurchaseRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "requester_id", nullable = false)
    private Long requesterId;

    @Column(name = "department_id")
    private Long departmentId;

    @Column(nullable = false, length = 1000)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private PurchaseRequestStatus status = PurchaseRequestStatus.PENDING_DEPARTMENT_HEAD;

    @Column(name = "department_head_approved_by")
    private Long departmentHeadApprovedBy;

    @Column(name = "department_head_approved_at")
    private LocalDateTime departmentHeadApprovedAt;

    @Column(name = "procurement_approved_by")
    private Long procurementApprovedBy;

    @Column(name = "procurement_approved_at")
    private LocalDateTime procurementApprovedAt;

    // Retained for the final decision/rejection audit trail.
    @Column(name = "reviewed_by")
    private Long reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "rejection_reason", length = 1000)
    private String rejectionReason;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "purchaseRequest", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PurchaseRequestItem> items = new ArrayList<>();

    public PurchaseRequest() {}

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public void addItem(PurchaseRequestItem item) {
        items.add(item);
        item.setPurchaseRequest(this);
    }

    public Long getId() { return id; }
    public Long getRequesterId() { return requesterId; }
    public void setRequesterId(Long requesterId) { this.requesterId = requesterId; }
    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public PurchaseRequestStatus getStatus() { return status; }
    public void setStatus(PurchaseRequestStatus status) { this.status = status; }
    public Long getDepartmentHeadApprovedBy() { return departmentHeadApprovedBy; }
    public void setDepartmentHeadApprovedBy(Long value) { this.departmentHeadApprovedBy = value; }
    public LocalDateTime getDepartmentHeadApprovedAt() { return departmentHeadApprovedAt; }
    public void setDepartmentHeadApprovedAt(LocalDateTime value) { this.departmentHeadApprovedAt = value; }
    public Long getProcurementApprovedBy() { return procurementApprovedBy; }
    public void setProcurementApprovedBy(Long value) { this.procurementApprovedBy = value; }
    public LocalDateTime getProcurementApprovedAt() { return procurementApprovedAt; }
    public void setProcurementApprovedAt(LocalDateTime value) { this.procurementApprovedAt = value; }
    public Long getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(Long reviewedBy) { this.reviewedBy = reviewedBy; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public List<PurchaseRequestItem> getItems() { return items; }
}
