package com.hotel.procurement_service.repository;

import com.hotel.procurement_service.entity.Quotation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface QuotationRepository extends JpaRepository<Quotation, Long> {

    List<Quotation> findByPurchaseRequestId(Long purchaseRequestId);

    List<Quotation> findBySupplierId(Long supplierId);

    Optional<Quotation> findByQuotationNumber(String quotationNumber);

    boolean existsByQuotationNumber(String quotationNumber);

    boolean existsByPurchaseRequestIdAndStatus(
            Long purchaseRequestId,
            String status
    );

    boolean existsByPurchaseRequestIdAndSupplierIdAndStatus(
            Long purchaseRequestId,
            Long supplierId,
            String status
    );
}