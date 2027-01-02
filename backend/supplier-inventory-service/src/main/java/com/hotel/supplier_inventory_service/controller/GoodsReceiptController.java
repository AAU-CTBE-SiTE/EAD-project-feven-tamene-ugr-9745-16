package com.hotel.supplier_inventory_service.controller;

import com.hotel.supplier_inventory_service.dto.CreateGoodsReceiptRequest;
import com.hotel.supplier_inventory_service.dto.GoodsReceiptResponse;
import com.hotel.supplier_inventory_service.service.GoodsReceiptService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/receipts")
public class GoodsReceiptController {

    private final GoodsReceiptService goodsReceiptService;

    public GoodsReceiptController(GoodsReceiptService goodsReceiptService) {
        this.goodsReceiptService = goodsReceiptService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('STOREKEEPER') and !hasRole('ADMIN')")
    public List<GoodsReceiptResponse> createReceipt(@Valid @RequestBody CreateGoodsReceiptRequest request) {
        return goodsReceiptService.createReceipt(request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER')")
    public List<GoodsReceiptResponse> getAllReceipts() {
        return goodsReceiptService.getAllReceipts();
    }

    @GetMapping("/order/{orderId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROCUREMENT_OFFICER', 'STOREKEEPER')")
    public List<GoodsReceiptResponse> getReceiptsByOrder(@PathVariable Long orderId) {
        return goodsReceiptService.getReceiptsByOrder(orderId);
    }
}
