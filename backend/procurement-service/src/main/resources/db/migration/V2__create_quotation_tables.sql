-- V2: Create quotation tables

CREATE TABLE quotations (
                            id BIGINT NOT NULL AUTO_INCREMENT,
                            purchase_request_id BIGINT NOT NULL,
                            supplier_id BIGINT NOT NULL,
                            supplier_name VARCHAR(255) NOT NULL,
                            quotation_number VARCHAR(100) NOT NULL,
                            quotation_date DATE NOT NULL,
                            valid_until DATE NULL,
                            status VARCHAR(30) NOT NULL DEFAULT 'SUBMITTED',
                            total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
                            notes VARCHAR(1000) NULL,
                            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
                                ON UPDATE CURRENT_TIMESTAMP,

                            PRIMARY KEY (id),
                            UNIQUE KEY uk_quotation_number (quotation_number),
                            INDEX idx_quotation_request (purchase_request_id),
                            INDEX idx_quotation_supplier (supplier_id),
                            INDEX idx_quotation_status (status),

                            CONSTRAINT fk_quotation_request
                                FOREIGN KEY (purchase_request_id)
                                    REFERENCES purchase_requests(id),

                            CONSTRAINT chk_quotation_total
                                CHECK (total_amount >= 0)
);

CREATE TABLE quotation_items (
                                 id BIGINT NOT NULL AUTO_INCREMENT,
                                 quotation_id BIGINT NOT NULL,
                                 item_id BIGINT NOT NULL,
                                 item_name VARCHAR(255) NOT NULL,
                                 quantity INT NOT NULL,
                                 unit_price DECIMAL(12,2) NOT NULL,
                                 line_total DECIMAL(12,2) NOT NULL,

                                 PRIMARY KEY (id),
                                 INDEX idx_quotation_items_quotation (quotation_id),

                                 CONSTRAINT fk_quotation_items_quotation
                                     FOREIGN KEY (quotation_id)
                                         REFERENCES quotations(id)
                                         ON DELETE CASCADE,

                                 CONSTRAINT chk_quotation_item_quantity
                                     CHECK (quantity > 0),

                                 CONSTRAINT chk_quotation_item_price
                                     CHECK (unit_price >= 0),

                                 CONSTRAINT chk_quotation_item_total
                                     CHECK (line_total >= 0)
);