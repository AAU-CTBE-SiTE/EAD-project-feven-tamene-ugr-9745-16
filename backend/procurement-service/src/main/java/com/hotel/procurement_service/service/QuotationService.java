package com.hotel.procurement_service.service;

import com.hotel.procurement_service.dto.request.CreateQuotationRequest;
import com.hotel.procurement_service.dto.request.QuotationItemRequest;
import com.hotel.procurement_service.dto.response.QuotationItemResponse;
import com.hotel.procurement_service.dto.response.QuotationResponse;
import com.hotel.procurement_service.entity.Quotation;
import com.hotel.procurement_service.entity.QuotationItem;
import com.hotel.procurement_service.repository.QuotationRepository;
import com.hotel.procurement_service.repository.PurchaseRequestRepository;
import com.hotel.procurement_service.entity.PurchaseRequest;
import com.hotel.procurement_service.enums.PurchaseRequestStatus;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class QuotationService {

    private final QuotationRepository quotationRepository;
    private final PurchaseRequestRepository purchaseRequestRepository;

    public QuotationService(
            QuotationRepository quotationRepository,
            PurchaseRequestRepository purchaseRequestRepository) {
        this.quotationRepository = quotationRepository;
        this.purchaseRequestRepository = purchaseRequestRepository;
    }

    public QuotationResponse createQuotation(CreateQuotationRequest request) {
        PurchaseRequest purchaseRequest = purchaseRequestRepository.findById(request.purchaseRequestId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Purchase request not found with ID: " + request.purchaseRequestId()));
        if (purchaseRequest.getStatus() != PurchaseRequestStatus.APPROVED) {
            throw new IllegalStateException(
                    "Quotations can only be created after both approval stages are complete.");
        }

        if (request.validUntil() != null
                && request.validUntil().isBefore(request.quotationDate())) {
            throw new IllegalArgumentException(
                    "Quotation validity date cannot be before quotation date.");
        }

        if (quotationRepository.existsByQuotationNumber(
                request.quotationNumber())) {
            throw new IllegalArgumentException(
                    "Quotation number already exists.");
        }

        Quotation quotation = new Quotation();

        quotation.setPurchaseRequestId(request.purchaseRequestId());
        quotation.setSupplierId(request.supplierId());
        quotation.setSupplierName(request.supplierName());
        quotation.setQuotationNumber(request.quotationNumber());
        quotation.setQuotationDate(request.quotationDate());
        quotation.setValidUntil(request.validUntil());
        quotation.setNotes(request.notes());
        quotation.setStatus("SUBMITTED");

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (QuotationItemRequest itemRequest : request.items()) {

            BigDecimal lineTotal = itemRequest.unitPrice()
                    .multiply(BigDecimal.valueOf(itemRequest.quantity()));

            QuotationItem item = new QuotationItem();

            item.setItemId(itemRequest.itemId());
            item.setItemName(itemRequest.itemName());
            item.setQuantity(itemRequest.quantity());
            item.setUnitPrice(itemRequest.unitPrice());
            item.setLineTotal(lineTotal);

            quotation.addItem(item);

            totalAmount = totalAmount.add(lineTotal);
        }

        quotation.setTotalAmount(totalAmount);

        return toResponse(quotationRepository.save(quotation));
    }

    @Transactional(readOnly = true)
    public List<QuotationResponse> getAllQuotations() {

        return quotationRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public QuotationResponse getQuotationById(Long id) {

        Quotation quotation = quotationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Quotation not found with ID: " + id));

        return toResponse(quotation);
    }

    @Transactional(readOnly = true)
    public List<QuotationResponse> getQuotationsByPurchaseRequest(
            Long purchaseRequestId) {

        return quotationRepository
                .findByPurchaseRequestId(purchaseRequestId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<QuotationResponse> getQuotationsBySupplier(Long supplierId) {

        return quotationRepository.findBySupplierId(supplierId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public QuotationResponse updateQuotationStatus(
            Long id, String status) {

        Quotation quotation = quotationRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Quotation not found with ID: " + id));

        PurchaseRequest purchaseRequest = purchaseRequestRepository.findById(quotation.getPurchaseRequestId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Purchase request not found with ID: " + quotation.getPurchaseRequestId()));
        if (purchaseRequest.getStatus() != PurchaseRequestStatus.APPROVED) {
            throw new IllegalStateException("Only quotations for fully approved purchase requests can be reviewed.");
        }

        if (!status.equals("ACCEPTED") && !status.equals("REJECTED")) {
            throw new IllegalArgumentException(
                    "Quotation status must be ACCEPTED or REJECTED.");
        }

        if (!quotation.getStatus().equals("SUBMITTED")) {
            throw new IllegalStateException(
                    "Only submitted quotations can be reviewed.");
        }

        if (status.equals("ACCEPTED")) {

            if (quotation.getValidUntil() != null
                    && quotation.getValidUntil().isBefore(LocalDate.now())) {
                throw new IllegalStateException(
                        "This quotation has expired.");
            }

            boolean alreadyAccepted =
                    quotationRepository.existsByPurchaseRequestIdAndStatus(
                            quotation.getPurchaseRequestId(),
                            "ACCEPTED"
                    );

            if (alreadyAccepted) {
                throw new IllegalStateException(
                        "Another quotation has already been accepted for this purchase request.");
            }
        }

        quotation.setStatus(status);

        return toResponse(quotationRepository.save(quotation));
    }

    private QuotationResponse toResponse(Quotation quotation) {

        List<QuotationItemResponse> items = quotation.getItems()
                .stream()
                .map(item -> new QuotationItemResponse(
                        item.getId(),
                        item.getItemId(),
                        item.getItemName(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getLineTotal()))
                .toList();

        return new QuotationResponse(
                quotation.getId(),
                quotation.getPurchaseRequestId(),
                quotation.getSupplierId(),
                quotation.getSupplierName(),
                quotation.getQuotationNumber(),
                quotation.getQuotationDate(),
                quotation.getValidUntil(),
                quotation.getStatus(),
                quotation.getTotalAmount(),
                quotation.getNotes(),
                quotation.getCreatedAt(),
                quotation.getUpdatedAt(),
                items);
    }
}


