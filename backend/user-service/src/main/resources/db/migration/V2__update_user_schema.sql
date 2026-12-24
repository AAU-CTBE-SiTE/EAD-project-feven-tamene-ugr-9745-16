ALTER TABLE departments
    ADD COLUMN code VARCHAR(30) NOT NULL UNIQUE,
    ADD COLUMN description VARCHAR(255),
    ADD COLUMN active BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE TABLE roles (
                       id BIGINT NOT NULL AUTO_INCREMENT,
                       name VARCHAR(50) NOT NULL,
                       description VARCHAR(255),
                       PRIMARY KEY (id),
                       UNIQUE KEY uk_roles_name (name)
);

CREATE TABLE user_roles (
                            user_id BIGINT NOT NULL,
                            role_id BIGINT NOT NULL,
                            PRIMARY KEY (user_id, role_id),
                            CONSTRAINT fk_user_roles_user
                                FOREIGN KEY (user_id) REFERENCES users(id),
                            CONSTRAINT fk_user_roles_role
                                FOREIGN KEY (role_id) REFERENCES roles(id)
);

ALTER TABLE users
    ADD COLUMN phone VARCHAR(30),
    ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    MODIFY COLUMN password_hash VARCHAR(255) NOT NULL;

INSERT INTO roles (name, description) VALUES
                                          ('ADMIN', 'System administrator'),
                                          ('EMPLOYEE', 'Hotel employee'),
                                          ('DEPARTMENT_HEAD', 'Department head'),
                                          ('PROCUREMENT_OFFICER', 'Procurement officer'),
                                          ('STOREKEEPER', 'Inventory and storekeeper');

