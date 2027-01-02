package com.hotel.procurement_service.controller;

import com.hotel.procurement_service.dto.purchaseorder.request.CreatePurchaseOrderRequest;
import com.hotel.procurement_service.dto.purchaseorder.response.PurchaseOrderResponse;
import com.hotel.procurement_service.enums.PurchaseOrderStatus;
import com.hotel.procurement_service.service.PurchaseOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import com.hotel.procurement_service.dto.purchaseorder.request.UpdatePurchaseOrderStatusRequest;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import com.hotel.procurement_service.dto.purchaseorder.request.CancelPurchaseOrderRequest;

import java.util.List;

@RestController
@RequestMapping("/api/purchase-orders")
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    public PurchaseOrderController(
            PurchaseOrderService purchaseOrderService) {
        this.purchaseOrderService = purchaseOrderService;
    }

    // Create a purchase order
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('PROCUREMENT_OFFICER') and !hasRole('ADMIN')")
    public PurchaseOrderResponse createOrder(
            @Valid @RequestBody CreatePurchaseOrderRequest request) {

        return purchaseOrderService.createOrder(request);
    }

    // Get all purchase orders
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER')")
    public List<PurchaseOrderResponse> getAllOrders() {
        return purchaseOrderService.getAllOrders();
    }

    // Get one purchase order
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER')")
    public PurchaseOrderResponse getOrderById(
            @PathVariable Long id) {

        return purchaseOrderService.getOrderById(id);
    }

    // Get orders belonging to one supplier
    @GetMapping("/supplier/{supplierId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER')")
    public List<PurchaseOrderResponse> getOrdersBySupplier(
            @PathVariable Long supplierId) {

        return purchaseOrderService.getOrdersBySupplier(supplierId);
    }

    // Get orders by status
    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER')")
    public List<PurchaseOrderResponse> getOrdersByStatus(
            @PathVariable PurchaseOrderStatus status) {

        return purchaseOrderService.getOrdersByStatus(status);
    }
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('PROCUREMENT_OFFICER') and !hasRole('ADMIN')")
    public ResponseEntity<PurchaseOrderResponse> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePurchaseOrderStatusRequest request) {

        return ResponseEntity.ok(
                purchaseOrderService.updateOrderStatus(id, request)
        );
    }
    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasRole('PROCUREMENT_OFFICER') and !hasRole('ADMIN')")
    public ResponseEntity<PurchaseOrderResponse> cancelOrder(
            @PathVariable Long id,
            @Valid @RequestBody CancelPurchaseOrderRequest request) {

        return ResponseEntity.ok(
                purchaseOrderService.cancelOrder(id, request)
        );
    }
}
