
package com.hotel.supplier_inventory_service.repository;

import com.hotel.supplier_inventory_service.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SupplierRepository extends JpaRepository<Supplier, Long> {
}
