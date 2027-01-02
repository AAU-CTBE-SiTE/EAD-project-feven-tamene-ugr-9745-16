package com.hotel.procurement_service.service;

import com.hotel.procurement_service.dto.purchaseorder.request.CreatePurchaseOrderRequest;
import com.hotel.procurement_service.dto.purchaseorder.request.PurchaseOrderItemRequest;
import com.hotel.procurement_service.dto.purchaseorder.request.UpdatePurchaseOrderStatusRequest;
import com.hotel.procurement_service.dto.purchaseorder.response.PurchaseOrderItemResponse;
import com.hotel.procurement_service.dto.purchaseorder.response.PurchaseOrderResponse;
import com.hotel.procurement_service.entity.PurchaseOrder;
import com.hotel.procurement_service.entity.PurchaseOrderItem;
import com.hotel.procurement_service.entity.PurchaseRequest;
import com.hotel.procurement_service.entity.PurchaseRequestItem;
import com.hotel.procurement_service.enums.PurchaseOrderStatus;
import com.hotel.procurement_service.enums.PurchaseRequestStatus;
import com.hotel.procurement_service.repository.PurchaseOrderRepository;
import com.hotel.procurement_service.repository.PurchaseRequestRepository;
import com.hotel.procurement_service.repository.QuotationRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.hotel.procurement_service.dto.purchaseorder.request.CancelPurchaseOrderRequest;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@Transactional
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PurchaseRequestRepository purchaseRequestRepository;
    private final QuotationRepository quotationRepository;

    public PurchaseOrderService(
            PurchaseOrderRepository purchaseOrderRepository,
            PurchaseRequestRepository purchaseRequestRepository,
            QuotationRepository quotationRepository) {
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.purchaseRequestRepository = purchaseRequestRepository;
        this.quotationRepository = quotationRepository;
    }
    // Update purchase order status
    public PurchaseOrderResponse updateOrderStatus(
            Long orderId,
            UpdatePurchaseOrderStatusRequest request) {

        PurchaseOrder order = purchaseOrderRepository.findById(orderId)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Purchase Order not found with ID: " + orderId));

        PurchaseOrderStatus newStatus = request.status();

        if (order.getStatus() == PurchaseOrderStatus.COMPLETED
                || order.getStatus() == PurchaseOrderStatus.CANCELLED) {
            throw new IllegalStateException(
                    "Cannot update a completed or cancelled Purchase Order");
        }

        boolean allowedTransition =
                (order.getStatus() == PurchaseOrderStatus.CREATED
                        && newStatus == PurchaseOrderStatus.SENT)
                || (order.getStatus() == PurchaseOrderStatus.SENT
                        && newStatus == PurchaseOrderStatus.CONFIRMED)
                || (order.getStatus() == PurchaseOrderStatus.CONFIRMED
                        && (newStatus == PurchaseOrderStatus.PARTIALLY_RECEIVED
                            || newStatus == PurchaseOrderStatus.COMPLETED))
                || (order.getStatus() == PurchaseOrderStatus.PARTIALLY_RECEIVED
                        && newStatus == PurchaseOrderStatus.COMPLETED);
        if (!allowedTransition) {
            throw new IllegalStateException(
                    "Invalid purchase order status transition from "
                            + order.getStatus() + " to " + newStatus + ".");
        }

        order.setStatus(newStatus);

        purchaseOrderRepository.save(order);

        return getOrderById(orderId);
    }

    // Cancel a purchase order
    public PurchaseOrderResponse cancelOrder(
            Long orderId,
            CancelPurchaseOrderRequest request) {

        PurchaseOrder order = purchaseOrderRepository.findById(orderId)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Purchase Order not found with ID: " + orderId));

        if (order.getStatus() == PurchaseOrderStatus.COMPLETED) {
            throw new IllegalStateException(
                    "A completed Purchase Order cannot be cancelled.");
        }

        if (order.getStatus() == PurchaseOrderStatus.CANCELLED) {
            throw new IllegalStateException(
                    "This Purchase Order is already cancelled.");
        }

        String existingNotes = order.getNotes() == null
                ? ""
                : order.getNotes();

        String updatedNotes = existingNotes.isBlank()
                ? "Cancellation reason: " + request.reason()
                : existingNotes + "\nCancellation reason: " + request.reason();

        order.setNotes(updatedNotes);
        order.setStatus(PurchaseOrderStatus.CANCELLED);

        purchaseOrderRepository.save(order);

        return getOrderById(orderId);
    }

    // Create a purchase order from an approved purchase request
    public PurchaseOrderResponse createOrder(
            CreatePurchaseOrderRequest request) {

        // Find the original purchase request
        PurchaseRequest purchaseRequest =
                purchaseRequestRepository
                        .findWithItemsById(request.purchaseRequestId())
                        .orElseThrow(() ->
                                new EntityNotFoundException(
                                        "Purchase request not found."));

        // Only approved requests can become purchase orders
        if (purchaseRequest.getStatus()
                != PurchaseRequestStatus.APPROVED) {

            throw new IllegalStateException(
                    "Only approved purchase requests can become orders.");
        }

        // A purchase order must use the supplier selected through an accepted quotation.
        boolean selectedQuotationExists =
                quotationRepository.existsByPurchaseRequestIdAndSupplierIdAndStatus(
                        request.purchaseRequestId(), request.supplierId(), "ACCEPTED");
        if (!selectedQuotationExists) {
            throw new IllegalStateException(
                    "Select a supplier from an accepted quotation before creating a purchase order.");
        }

        // Prevent duplicate purchase orders
        if (purchaseOrderRepository.existsByPurchaseRequest_Id(
                request.purchaseRequestId())) {

            throw new IllegalStateException(
                    "A purchase order already exists for this request.");
        }

        // Validate expected delivery date
        if (request.expectedDeliveryDate() != null
                && request.expectedDeliveryDate().isBefore(LocalDate.now())) {

            throw new IllegalArgumentException(
                    "Expected delivery date cannot be in the past.");
        }

        // Build a lookup of the items in the approved request
        Map<Long, PurchaseRequestItem> requestedItems = new HashMap<>();

        for (PurchaseRequestItem item : purchaseRequest.getItems()) {
            requestedItems.put(item.getItemId(), item);
        }

        // Create the purchase order
        PurchaseOrder order = new PurchaseOrder();

        order.setPurchaseRequest(purchaseRequest);
        order.setSupplierId(request.supplierId());
        order.setSupplierName(request.supplierName().trim());
        order.setExpectedDeliveryDate(request.expectedDeliveryDate());
        order.setNotes(request.notes());
        order.setStatus(PurchaseOrderStatus.CREATED);

        BigDecimal totalAmount = BigDecimal.ZERO;

        Set<Long> processedItemIds = new HashSet<>();

        // Add and calculate each order item
        for (PurchaseOrderItemRequest itemRequest : request.items()) {

            // Prevent duplicate item entries
            if (!processedItemIds.add(itemRequest.itemId())) {
                throw new IllegalArgumentException(
                        "Duplicate item ID: " + itemRequest.itemId());
            }

            // Check that the item belongs to the approved request
            PurchaseRequestItem requestedItem =
                    requestedItems.get(itemRequest.itemId());

            if (requestedItem == null) {
                throw new IllegalArgumentException(
                        "Item " + itemRequest.itemId()
                                + " does not belong to this purchase request.");
            }

            // Do not order more than the requested quantity
            if (itemRequest.quantity()
                    > requestedItem.getRequestedQuantity()) {

                throw new IllegalArgumentException(
                        "Order quantity exceeds requested quantity for "
                                + requestedItem.getItemName());
            }

            // Validate price
            if (itemRequest.unitPrice() == null
                    || itemRequest.unitPrice().compareTo(BigDecimal.ZERO) < 0) {

                throw new IllegalArgumentException(
                        "Unit price cannot be negative or null.");
            }

            // Calculate line total
            BigDecimal lineTotal = itemRequest.unitPrice()
                    .multiply(BigDecimal.valueOf(itemRequest.quantity()))
                    .setScale(2, RoundingMode.HALF_UP);

            PurchaseOrderItem orderItem = new PurchaseOrderItem();

            orderItem.setItemId(requestedItem.getItemId());
            orderItem.setItemName(requestedItem.getItemName());
            orderItem.setQuantity(itemRequest.quantity());
            orderItem.setUnitPrice(
                    itemRequest.unitPrice().setScale(2, RoundingMode.HALF_UP));
            orderItem.setLineTotal(lineTotal);

            order.addItem(orderItem);

            totalAmount = totalAmount.add(lineTotal);
        }

        // Set the automatically calculated order total
        order.setTotalAmount(
                totalAmount.setScale(2, RoundingMode.HALF_UP));

        // Save the order and update the original request
        PurchaseOrder savedOrder = purchaseOrderRepository.save(order);

        purchaseRequest.setStatus(PurchaseRequestStatus.ORDERED);
        purchaseRequestRepository.save(purchaseRequest);

        // Return the saved order with its items
        return getOrderById(savedOrder.getId());
    }

    // Retrieve one purchase order
    @Transactional(readOnly = true)
    public PurchaseOrderResponse getOrderById(Long id) {

        PurchaseOrder order = purchaseOrderRepository
                .findWithItemsById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Purchase order not found with ID: " + id));

        return toResponse(order);
    }

    // Retrieve all purchase orders
    @Transactional(readOnly = true)
    public List<PurchaseOrderResponse> getAllOrders() {

        return purchaseOrderRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Retrieve orders belonging to a supplier
    @Transactional(readOnly = true)
    public List<PurchaseOrderResponse> getOrdersBySupplier(
            Long supplierId) {

        return purchaseOrderRepository
                .findBySupplierIdOrderByCreatedAtDesc(supplierId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Retrieve orders by status
    @Transactional(readOnly = true)
    public List<PurchaseOrderResponse> getOrdersByStatus(
            PurchaseOrderStatus status) {

        return purchaseOrderRepository
                .findByStatusOrderByCreatedAtDesc(status)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Convert entity into response DTO
    private PurchaseOrderResponse toResponse(PurchaseOrder order) {

        List<PurchaseOrderItemResponse> items =
                order.getItems()
                        .stream()
                        .map(item -> new PurchaseOrderItemResponse(
                                item.getId(),
                                item.getItemId(),
                                item.getItemName(),
                                item.getQuantity(),
                                item.getUnitPrice(),
                                item.getLineTotal()
                        ))
                        .toList();

        return new PurchaseOrderResponse(
                order.getId(),
                order.getPurchaseRequest().getId(),
                order.getSupplierId(),
                order.getSupplierName(),
                order.getOrderDate(),
                order.getExpectedDeliveryDate(),
                order.getStatus(),
                order.getTotalAmount(),
                order.getNotes(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                items
        );
    }
}
