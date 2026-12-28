
-- V1: Initialize Supplier and Inventory database

CREATE TABLE suppliers (
                           id BIGINT NOT NULL AUTO_INCREMENT,
                           name VARCHAR(150) NOT NULL,
                           email VARCHAR(150) DEFAULT NULL,
                           phone VARCHAR(30) DEFAULT NULL,
                           active TINYINT(1) NOT NULL DEFAULT 1,
                           PRIMARY KEY (id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


CREATE TABLE categories (
                            id BIGINT NOT NULL AUTO_INCREMENT,
                            name VARCHAR(100) NOT NULL,
                            PRIMARY KEY (id),
                            UNIQUE KEY name (name)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


CREATE TABLE items (
                       id BIGINT NOT NULL AUTO_INCREMENT,
                       name VARCHAR(150) NOT NULL,
                       category_id BIGINT NOT NULL,
                       unit VARCHAR(30) NOT NULL,
                       quantity_in_stock INT NOT NULL DEFAULT 0,
                       reorder_level INT NOT NULL DEFAULT 0,
                       active TINYINT(1) NOT NULL DEFAULT 1,
                       PRIMARY KEY (id),
                       KEY category_id (category_id),
                       CONSTRAINT items_ibfk_1
                           FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


CREATE TABLE goods_receipts (
                                id BIGINT NOT NULL AUTO_INCREMENT,
                                order_id BIGINT NOT NULL,
                                item_id BIGINT NOT NULL,
                                accepted_qty INT NOT NULL,
                                damaged_qty INT NOT NULL,
                                missing_qty INT NOT NULL,
                                received_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
                                PRIMARY KEY (id),
                                KEY item_id (item_id),
                                CONSTRAINT goods_receipts_ibfk_1
                                    FOREIGN KEY (item_id) REFERENCES items(id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;

