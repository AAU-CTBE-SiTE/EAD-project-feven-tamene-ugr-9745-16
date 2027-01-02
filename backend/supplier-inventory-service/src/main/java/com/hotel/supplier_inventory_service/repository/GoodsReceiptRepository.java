package com.hotel.supplier_inventory_service.repository;

import com.hotel.supplier_inventory_service.entity.GoodsReceipt;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GoodsReceiptRepository extends JpaRepository<GoodsReceipt, Long> {
    @EntityGraph(attributePaths = "item")
    List<GoodsReceipt> findAllByOrderByReceivedAtDesc();

    @EntityGraph(attributePaths = "item")
    List<GoodsReceipt> findByOrderIdOrderByReceivedAtDesc(Long orderId);
}
