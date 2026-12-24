CREATE TABLE departments (
                             id BIGINT NOT NULL AUTO_INCREMENT,
                             name VARCHAR(100) NOT NULL,
                             PRIMARY KEY (id),
                             UNIQUE KEY uk_departments_name (name)
);

CREATE TABLE users (
                       id BIGINT NOT NULL AUTO_INCREMENT,
                       full_name VARCHAR(150) NOT NULL,
                       email VARCHAR(150) NOT NULL,
                       password_hash VARCHAR(100) NOT NULL,
                       role VARCHAR(30) NOT NULL,
                       department_id BIGINT,
                       active BOOLEAN NOT NULL DEFAULT TRUE,
                       PRIMARY KEY (id),
                       UNIQUE KEY uk_users_email (email),
                       KEY idx_users_department (department_id),
                       CONSTRAINT fk_users_department
                           FOREIGN KEY (department_id) REFERENCES departments(id)
);
