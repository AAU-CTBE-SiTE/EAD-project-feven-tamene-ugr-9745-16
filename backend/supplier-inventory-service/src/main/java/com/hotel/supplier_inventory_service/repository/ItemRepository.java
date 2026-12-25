
package com.hotel.supplier_inventory_service.repository;

import com.hotel.supplier_inventory_service.entity.Item;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ItemRepository extends JpaRepository<Item, Long> {

    @Override
    @EntityGraph(attributePaths = "category")
    List<Item> findAll();

    @Override
    @EntityGraph(attributePaths = "category")
    Optional<Item> findById(Long id);

    @EntityGraph(attributePaths = "category")
    List<Item> findByCategoryId(Long categoryId);

    @EntityGraph(attributePaths = "category")
    List<Item> findByActiveTrue();

    @EntityGraph(attributePaths = "category")
    @Query("SELECT i FROM Item i WHERE i.quantityInStock <= i.reorderLevel")
    List<Item> findLowStockItems();
}


