package com.hotel.procurement_service.controller;

import com.hotel.procurement_service.dto.purchaseorder.request.CreatePurchaseOrderRequest;
import com.hotel.procurement_service.dto.purchaseorder.response.PurchaseOrderResponse;
import com.hotel.procurement_service.enums.PurchaseOrderStatus;
import com.hotel.procurement_service.service.PurchaseOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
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
    public PurchaseOrderResponse createOrder(
            @Valid @RequestBody CreatePurchaseOrderRequest request) {

        return purchaseOrderService.createOrder(request);
    }

    // Get all purchase orders
    @GetMapping
    public List<PurchaseOrderResponse> getAllOrders() {
        return purchaseOrderService.getAllOrders();
    }

    // Get one purchase order
    @GetMapping("/{id}")
    public PurchaseOrderResponse getOrderById(
            @PathVariable Long id) {

        return purchaseOrderService.getOrderById(id);
    }

    // Get orders belonging to one supplier
    @GetMapping("/supplier/{supplierId}")
    public List<PurchaseOrderResponse> getOrdersBySupplier(
            @PathVariable Long supplierId) {

        return purchaseOrderService.getOrdersBySupplier(supplierId);
    }

    // Get orders by status
    @GetMapping("/status/{status}")
    public List<PurchaseOrderResponse> getOrdersByStatus(
            @PathVariable PurchaseOrderStatus status) {

        return purchaseOrderService.getOrdersByStatus(status);
    }
    @PutMapping("/{id}/status")
    public ResponseEntity<PurchaseOrderResponse> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePurchaseOrderStatusRequest request) {

        return ResponseEntity.ok(
                purchaseOrderService.updateOrderStatus(id, request)
        );
    }
    @PutMapping("/{id}/cancel")
    public ResponseEntity<PurchaseOrderResponse> cancelOrder(
            @PathVariable Long id,
            @Valid @RequestBody CancelPurchaseOrderRequest request) {

        return ResponseEntity.ok(
                purchaseOrderService.cancelOrder(id, request)
        );
    }
}
