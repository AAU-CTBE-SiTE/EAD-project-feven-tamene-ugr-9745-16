package com.hotel.procurement_service.repository;

import com.hotel.procurement_service.entity.PurchaseRequest;
import com.hotel.procurement_service.enums.PurchaseRequestStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PurchaseRequestRepository
        extends JpaRepository<PurchaseRequest, Long> {

    List<PurchaseRequest> findAllByOrderByCreatedAtDesc();

    List<PurchaseRequest> findByRequesterIdOrderByCreatedAtDesc(
            Long requesterId
    );

    List<PurchaseRequest> findByDepartmentIdOrderByCreatedAtDesc(
            Long departmentId
    );

    List<PurchaseRequest> findByStatusOrderByCreatedAtDesc(
            PurchaseRequestStatus status
    );

    @EntityGraph(attributePaths = "items")
    Optional<PurchaseRequest> findWithItemsById(Long id);
}
