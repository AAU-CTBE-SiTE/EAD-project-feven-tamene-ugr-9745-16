package com.hotel.procurement_service.service;

import com.hotel.procurement_service.dto.invoice.CreateInvoiceRequest;
import com.hotel.procurement_service.dto.invoice.InvoiceResponse;
import com.hotel.procurement_service.entity.Invoice;
import com.hotel.procurement_service.entity.PurchaseOrder;
import com.hotel.procurement_service.enums.InvoiceStatus;
import com.hotel.procurement_service.enums.PurchaseOrderStatus;
import com.hotel.procurement_service.repository.InvoiceRepository;
import com.hotel.procurement_service.repository.PurchaseOrderRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;

    public InvoiceService(InvoiceRepository invoiceRepository, PurchaseOrderRepository purchaseOrderRepository) {
        this.invoiceRepository = invoiceRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
    }

    public InvoiceResponse createInvoice(CreateInvoiceRequest request) {
        PurchaseOrder order = purchaseOrderRepository.findById(request.purchaseOrderId())
                .orElseThrow(() -> new EntityNotFoundException("Purchase order not found."));
        if (order.getStatus() == PurchaseOrderStatus.CANCELLED) {
            throw new IllegalStateException("Invoices cannot be recorded against a cancelled purchase order.");
        }
        if (!order.getSupplierId().equals(request.supplierId())
                || !order.getSupplierName().equalsIgnoreCase(request.supplierName().trim())) {
            throw new IllegalArgumentException("Invoice supplier must match the purchase order supplier.");
        }
        if (request.dueDate() != null && request.dueDate().isBefore(request.invoiceDate())) {
            throw new IllegalArgumentException("Invoice due date cannot be before invoice date.");
        }
        if (invoiceRepository.existsByInvoiceNumber(request.invoiceNumber().trim())) {
            throw new IllegalStateException("Invoice number already exists.");
        }

        Invoice invoice = new Invoice();
        invoice.setPurchaseOrder(order);
        invoice.setInvoiceNumber(request.invoiceNumber().trim());
        invoice.setSupplierId(request.supplierId());
        invoice.setSupplierName(request.supplierName().trim());
        invoice.setInvoiceDate(request.invoiceDate());
        invoice.setDueDate(request.dueDate());
        invoice.setAmount(request.amount());
        invoice.setNotes(request.notes());
        invoice.setStatus(InvoiceStatus.RECEIVED);
        return toResponse(invoiceRepository.save(invoice));
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getAllInvoices() {
        return invoiceRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getInvoicesByOrder(Long orderId) {
        return invoiceRepository.findByPurchaseOrder_IdOrderByCreatedAtDesc(orderId)
                .stream().map(this::toResponse).toList();
    }

    public InvoiceResponse updateStatus(Long id, InvoiceStatus nextStatus) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Invoice not found."));
        InvoiceStatus current = effectiveStatus(invoice);
        boolean allowed =
                (current == InvoiceStatus.RECEIVED && (nextStatus == InvoiceStatus.VERIFIED || nextStatus == InvoiceStatus.CANCELLED))
                || (current == InvoiceStatus.VERIFIED && (nextStatus == InvoiceStatus.PAID || nextStatus == InvoiceStatus.CANCELLED))
                || (current == InvoiceStatus.OVERDUE && (nextStatus == InvoiceStatus.PAID || nextStatus == InvoiceStatus.CANCELLED));
        if (!allowed) {
            throw new IllegalStateException("Invalid invoice status transition from " + current + " to " + nextStatus + ".");
        }
        invoice.setStatus(nextStatus);
        return toResponse(invoiceRepository.save(invoice));
    }

    private InvoiceStatus effectiveStatus(Invoice invoice) {
        if (invoice.getStatus() == InvoiceStatus.VERIFIED
                && invoice.getDueDate() != null && invoice.getDueDate().isBefore(LocalDate.now())) {
            return InvoiceStatus.OVERDUE;
        }
        return invoice.getStatus();
    }

    private InvoiceResponse toResponse(Invoice invoice) {
        return new InvoiceResponse(
                invoice.getId(), invoice.getPurchaseOrder().getId(), invoice.getInvoiceNumber(),
                invoice.getSupplierId(), invoice.getSupplierName(), invoice.getInvoiceDate(),
                invoice.getDueDate(), invoice.getAmount(), effectiveStatus(invoice),
                invoice.getNotes(), invoice.getCreatedAt());
    }
}
