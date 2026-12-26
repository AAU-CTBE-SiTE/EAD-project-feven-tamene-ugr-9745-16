package com.hotel.procurement_service.repository;

import com.hotel.procurement_service.entity.PurchaseRequestItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PurchaseRequestItemRepository
        extends JpaRepository<PurchaseRequestItem, Long> {

    List<PurchaseRequestItem> findByPurchaseRequest_Id(Long purchaseRequestId);
}

