package com.hotel.supplier_inventory_service.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "goods_receipts")
public class GoodsReceipt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_id", nullable = false)
    private Long orderId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @Column(name = "accepted_qty", nullable = false)
    private Integer acceptedQty;

    @Column(name = "damaged_qty", nullable = false)
    private Integer damagedQty;

    @Column(name = "missing_qty", nullable = false)
    private Integer missingQty;

    @Column(name = "received_at")
    private LocalDateTime receivedAt;

    @PrePersist
    protected void onCreate() {
        if (receivedAt == null) receivedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }
    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }
    public Integer getAcceptedQty() { return acceptedQty; }
    public void setAcceptedQty(Integer acceptedQty) { this.acceptedQty = acceptedQty; }
    public Integer getDamagedQty() { return damagedQty; }
    public void setDamagedQty(Integer damagedQty) { this.damagedQty = damagedQty; }
    public Integer getMissingQty() { return missingQty; }
    public void setMissingQty(Integer missingQty) { this.missingQty = missingQty; }
    public LocalDateTime getReceivedAt() { return receivedAt; }
}
