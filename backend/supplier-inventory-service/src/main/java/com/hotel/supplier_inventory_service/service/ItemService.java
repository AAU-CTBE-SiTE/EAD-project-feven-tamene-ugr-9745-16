package com.hotel.supplier_inventory_service.service;

import com.hotel.supplier_inventory_service.entity.Category;
import com.hotel.supplier_inventory_service.entity.Item;
import com.hotel.supplier_inventory_service.repository.CategoryRepository;
import com.hotel.supplier_inventory_service.repository.ItemRepository;
import org.springframework.stereotype.Service;
import jakarta.persistence.EntityNotFoundException;

import java.util.List;

@Service
public class ItemService {

    private final ItemRepository itemRepository;
    private final CategoryRepository categoryRepository;

    public ItemService(
            ItemRepository itemRepository,
            CategoryRepository categoryRepository) {
        this.itemRepository = itemRepository;
        this.categoryRepository = categoryRepository;
    }

    public Item createItem(Item item) {
        validateStock(item);

        Long categoryId = item.getCategory().getId();

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                new EntityNotFoundException(
                        "Category not found with ID: " + categoryId
                ));
        item.setCategory(category);

        return itemRepository.save(item);
    }

    public List<Item> getAllItems() {
        return itemRepository.findAll();
    }

    public Item getItemById(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Item not found with ID: " + id
                        )
                );
    }

    public List<Item> getItemsByCategory(Long categoryId) {
        if (!categoryRepository.existsById(categoryId)) {
            throw new EntityNotFoundException(
                    "Category not found with ID: " + categoryId
            );
        }

        return itemRepository.findByCategoryId(categoryId);
    }

    public List<Item> getActiveItems() {
        return itemRepository.findByActiveTrue();
    }

    public List<Item> getLowStockItems() {
        return itemRepository.findLowStockItems();
    }

    public Item updateItem(Long id, Item updatedItem) {
        validateStock(updatedItem);

        Item existingItem = getItemById(id);

        Long categoryId = updatedItem.getCategory().getId();

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Category not found with ID: " + categoryId
                        ));
        existingItem.setName(updatedItem.getName());
        existingItem.setCategory(category);
        existingItem.setUnit(updatedItem.getUnit());
        existingItem.setQuantityInStock(updatedItem.getQuantityInStock());
        existingItem.setReorderLevel(updatedItem.getReorderLevel());
        existingItem.setActive(updatedItem.getActive());

        Item savedItem = itemRepository.save(existingItem);

        return itemRepository.findById(savedItem.getId())
                .orElseThrow(() ->
                        new EntityNotFoundException("Updated item could not be retrieved"));}

    public void deleteItem(Long id) {
        Item item = getItemById(id);
        itemRepository.delete(item);
    }

    private void validateStock(Item item) {
        if (item.getQuantityInStock() == null
                || item.getQuantityInStock() < 0) {
            throw new IllegalArgumentException(
                    "Stock quantity cannot be negative or empty"
            );
        }

        if (item.getReorderLevel() == null
                || item.getReorderLevel() < 0) {
            throw new IllegalArgumentException(
                    "Reorder level cannot be negative or empty"
            );
        }
    }}

