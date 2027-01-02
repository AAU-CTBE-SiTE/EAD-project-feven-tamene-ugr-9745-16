package com.hotel.procurement_service.repository;

import com.hotel.procurement_service.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    boolean existsByInvoiceNumber(String invoiceNumber);
    List<Invoice> findAllByOrderByCreatedAtDesc();
    List<Invoice> findByPurchaseOrder_IdOrderByCreatedAtDesc(Long purchaseOrderId);
}
