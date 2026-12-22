package com.hotel.supplier_inventory_service.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/suppliers")
public class SupplierInventoryController {

    @GetMapping("/ping")
    public String ping() {
        return "Supplier and Inventory Service is working!";
    }
}
