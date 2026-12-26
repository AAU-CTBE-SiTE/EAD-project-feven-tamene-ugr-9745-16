package com.hotel.procurement_service.repository;

import com.hotel.procurement_service.entity.PurchaseOrder;
import com.hotel.procurement_service.enums.PurchaseOrderStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PurchaseOrderRepository
        extends JpaRepository<PurchaseOrder, Long> {


    Optional<PurchaseOrder> findByPurchaseRequest_Id(Long requestId);

    boolean existsByPurchaseRequest_Id(Long requestId);

     List<PurchaseOrder> findAllByOrderByCreatedAtDesc();

     List<PurchaseOrder> findBySupplierIdOrderByCreatedAtDesc(
            Long supplierId);

     List<PurchaseOrder> findByStatusOrderByCreatedAtDesc(
            PurchaseOrderStatus status);

  @EntityGraph(attributePaths = "items")
    Optional<PurchaseOrder> findWithItemsById(Long id);
}

