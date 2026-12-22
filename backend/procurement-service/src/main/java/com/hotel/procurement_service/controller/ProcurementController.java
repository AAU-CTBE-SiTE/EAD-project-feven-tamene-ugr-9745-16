package com.hotel.procurement_service.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/procurement")
public class ProcurementController {

    @GetMapping("/ping")
    public String ping() {
        return "Procurement Service is working!";
    }
}
