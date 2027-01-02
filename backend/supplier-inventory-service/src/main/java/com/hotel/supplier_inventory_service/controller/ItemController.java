package com.hotel.supplier_inventory_service.controller;

import com.hotel.supplier_inventory_service.entity.Item;
import com.hotel.supplier_inventory_service.service.ItemService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemService itemService;

    public ItemController(ItemService itemService) {
        this.itemService = itemService;
    }

    @PostMapping
    @PreAuthorize("hasRole('STOREKEEPER') and !hasRole('ADMIN')")
    public ResponseEntity<Item> createItem(@RequestBody Item item) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(itemService.createItem(item));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'STOREKEEPER', 'PROCUREMENT_OFFICER', 'EMPLOYEE', 'DEPARTMENT_HEAD')")
    public List<Item> getAllItems() {
        return itemService.getAllItems();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'STOREKEEPER', 'PROCUREMENT_OFFICER', 'EMPLOYEE', 'DEPARTMENT_HEAD')")
    public Item getItemById(@PathVariable Long id) {
        return itemService.getItemById(id);
    }

    @GetMapping("/category/{categoryId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'STOREKEEPER', 'PROCUREMENT_OFFICER', 'EMPLOYEE', 'DEPARTMENT_HEAD')")
    public List<Item> getItemsByCategory(@PathVariable Long categoryId) {
        return itemService.getItemsByCategory(categoryId);
    }

    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('ADMIN', 'STOREKEEPER', 'PROCUREMENT_OFFICER', 'EMPLOYEE', 'DEPARTMENT_HEAD')")
   public List<Item> getActiveItems() {
        return itemService.getActiveItems();
    }

    @GetMapping("/low-stock")
    @PreAuthorize("hasRole('STOREKEEPER') and !hasRole('ADMIN')")
    public List<Item> getLowStockItems() {
        return itemService.getLowStockItems();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('STOREKEEPER') and !hasRole('ADMIN')")
    public Item updateItem(
            @PathVariable Long id,
            @RequestBody Item item) {
        return itemService.updateItem(id, item);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('STOREKEEPER') and !hasRole('ADMIN')")
    public ResponseEntity<Void> deleteItem(@PathVariable Long id) {
        itemService.deleteItem(id);
        return ResponseEntity.noContent().build();
    }
}

