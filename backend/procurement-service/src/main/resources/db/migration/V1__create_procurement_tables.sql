
-- V1: Create the core procurement database tables

CREATE TABLE purchase_requests (
                                   id BIGINT NOT NULL AUTO_INCREMENT,
                                   requester_id BIGINT NOT NULL,
                                   department_id BIGINT NULL,
                                   reason VARCHAR(1000) NOT NULL,
                                   status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
                                   reviewed_by BIGINT NULL,
                                   reviewed_at DATETIME NULL,
                                   rejection_reason VARCHAR(1000) NULL,
                                   created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                   updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
                                       ON UPDATE CURRENT_TIMESTAMP,

                                   PRIMARY KEY (id),
                                   INDEX idx_purchase_request_status (status),
                                   INDEX idx_purchase_request_requester (requester_id)
);

CREATE TABLE purchase_request_items (
                                        id BIGINT NOT NULL AUTO_INCREMENT,
                                        purchase_request_id BIGINT NOT NULL,
                                        item_id BIGINT NOT NULL,
                                        item_name VARCHAR(255) NOT NULL,
                                        requested_quantity INT NOT NULL,
                                        notes VARCHAR(500) NULL,

                                        PRIMARY KEY (id),
                                        INDEX idx_request_items_request (purchase_request_id),

                                        CONSTRAINT fk_request_items_request
                                            FOREIGN KEY (purchase_request_id)
                                                REFERENCES purchase_requests(id)
                                                ON DELETE CASCADE,

                                        CONSTRAINT chk_request_quantity
                                            CHECK (requested_quantity > 0)
);

CREATE TABLE purchase_orders (
                                 id BIGINT NOT NULL AUTO_INCREMENT,
                                 purchase_request_id BIGINT NOT NULL,
                                 supplier_id BIGINT NOT NULL,
                                 supplier_name VARCHAR(255) NOT NULL,
                                 order_date DATE NOT NULL,
                                 expected_delivery_date DATE NULL,
                                 status VARCHAR(30) NOT NULL DEFAULT 'CREATED',
                                 total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
                                 notes VARCHAR(1000) NULL,
                                 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                 updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
                                     ON UPDATE CURRENT_TIMESTAMP,

                                 PRIMARY KEY (id),
                                 UNIQUE KEY uk_purchase_order_request (purchase_request_id),
                                 INDEX idx_purchase_order_supplier (supplier_id),
                                 INDEX idx_purchase_order_status (status),

                                 CONSTRAINT fk_purchase_order_request
                                     FOREIGN KEY (purchase_request_id)
                                         REFERENCES purchase_requests(id),

                                 CONSTRAINT chk_purchase_order_total
                                     CHECK (total_amount >= 0)
);

CREATE TABLE purchase_order_items (
                                      id BIGINT NOT NULL AUTO_INCREMENT,
                                      purchase_order_id BIGINT NOT NULL,
                                      item_id BIGINT NOT NULL,
                                      item_name VARCHAR(255) NOT NULL,
                                      quantity INT NOT NULL,
                                      unit_price DECIMAL(12,2) NOT NULL,
                                      line_total DECIMAL(12,2) NOT NULL,

                                      PRIMARY KEY (id),
                                      INDEX idx_order_items_order (purchase_order_id),

                                      CONSTRAINT fk_order_items_order
                                          FOREIGN KEY (purchase_order_id)
                                              REFERENCES purchase_orders(id)
                                              ON DELETE CASCADE,

                                      CONSTRAINT chk_order_item_quantity
                                          CHECK (quantity > 0),

                                      CONSTRAINT chk_order_item_price
                                          CHECK (unit_price >= 0),

                                      CONSTRAINT chk_order_item_total
                                          CHECK (line_total >= 0)
);
