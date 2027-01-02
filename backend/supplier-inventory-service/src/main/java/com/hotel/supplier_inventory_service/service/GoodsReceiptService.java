package com.hotel.supplier_inventory_service.service;

import com.hotel.supplier_inventory_service.dto.CreateGoodsReceiptRequest;
import com.hotel.supplier_inventory_service.dto.GoodsReceiptItemRequest;
import com.hotel.supplier_inventory_service.dto.GoodsReceiptResponse;
import com.hotel.supplier_inventory_service.entity.GoodsReceipt;
import com.hotel.supplier_inventory_service.entity.Item;
import com.hotel.supplier_inventory_service.repository.GoodsReceiptRepository;
import com.hotel.supplier_inventory_service.repository.ItemRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.HashSet;
import java.util.Set;

@Service
@Transactional
public class GoodsReceiptService {

    private final GoodsReceiptRepository goodsReceiptRepository;
    private final ItemRepository itemRepository;

    public GoodsReceiptService(GoodsReceiptRepository goodsReceiptRepository, ItemRepository itemRepository) {
        this.goodsReceiptRepository = goodsReceiptRepository;
        this.itemRepository = itemRepository;
    }

    public List<GoodsReceiptResponse> createReceipt(CreateGoodsReceiptRequest request) {
        List<GoodsReceipt> saved = new java.util.ArrayList<>();
        Set<Long> processedItemIds = new HashSet<>();
        for (GoodsReceiptItemRequest line : request.items()) {
            if (!processedItemIds.add(line.itemId())) {
                throw new IllegalArgumentException("An item can appear only once in a single goods receipt.");
            }
            if (line.acceptedQty() + line.damagedQty() + line.missingQty() <= 0) {
                throw new IllegalArgumentException("Each receipt line must record at least one accepted, damaged, or missing unit.");
            }
            Item item = itemRepository.findById(line.itemId())
                    .orElseThrow(() -> new EntityNotFoundException("Inventory item not found: " + line.itemId()));
            if (!Boolean.TRUE.equals(item.getActive())) {
                throw new IllegalStateException("Inactive inventory items cannot receive stock.");
            }
            item.setQuantityInStock(item.getQuantityInStock() + line.acceptedQty());
            itemRepository.save(item);

            GoodsReceipt receipt = new GoodsReceipt();
            receipt.setOrderId(request.orderId());
            receipt.setItem(item);
            receipt.setAcceptedQty(line.acceptedQty());
            receipt.setDamagedQty(line.damagedQty());
            receipt.setMissingQty(line.missingQty());
            saved.add(goodsReceiptRepository.save(receipt));
        }
        return saved.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<GoodsReceiptResponse> getAllReceipts() {
        return goodsReceiptRepository.findAllByOrderByReceivedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<GoodsReceiptResponse> getReceiptsByOrder(Long orderId) {
        return goodsReceiptRepository.findByOrderIdOrderByReceivedAtDesc(orderId).stream().map(this::toResponse).toList();
    }

    private GoodsReceiptResponse toResponse(GoodsReceipt receipt) {
        return new GoodsReceiptResponse(
                receipt.getId(), receipt.getOrderId(), receipt.getItem().getId(),
                receipt.getItem().getName(), receipt.getAcceptedQty(),
                receipt.getDamagedQty(), receipt.getMissingQty(), receipt.getReceivedAt());
    }
}
