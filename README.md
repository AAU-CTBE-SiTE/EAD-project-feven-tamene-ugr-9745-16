# HOVENTRA
### Hotel Procurement and Supplier Management System

HOVENTRA is a web-based enterprise application designed to simplify hotel procurement, supplier management, and inventory operations.

## About the Project

Hotels require various supplies for daily operations, including food, cleaning materials, maintenance equipment, and furniture.

Managing procurement manually can cause delays, inaccurate records, poor supplier coordination, and difficulties tracking expenses and inventory.

HOVENTRA provides a centralized platform where:

- Hotel departments submit supply requests.
- Managers review and approve requests.
- Procurement officers manage suppliers and quotations.
- Storekeepers record deliveries and monitor inventory.

The system uses a **microservices architecture** to support modularity, maintainability, and scalability.

## Development Progress

| Component | Status |
|---|---|
| Project Setup | Completed |
| Microservices Infrastructure | Completed |
| Config Server | Completed |
| Eureka Discovery Server | Completed |
| API Gateway | Completed |
| MySQL Database Integration | Completed |
| User Service & Authentication | Completed |
| Supplier Management | Completed |
| Category Management | Completed |
| Item & Inventory Management | Completed |
| Procurement Service | Completed |
| Global Exception Handling | Completed |
| Input Validation | Completed |
| JWT Authentication Testing | Completed |
| Eureka Registration & Gateway Integration | Completed |
| Centralized Swagger Documentation | Completed |
| Database Schema Review | Completed |
| Flyway Database Migrations | Completed |
| Frontend Development | Pending |
| AI Integration | Pending |
| Docker & CI/CD | Pending |

## Technology Stack

### Backend
- Java 21
- Spring Boot
- Spring Cloud Gateway
- Netflix Eureka
- Spring Cloud Config
- Spring Data JPA / Hibernate
- Spring Security
- JWT Authentication
- BCrypt Password Encryption
- Flyway Database Migration
- Springdoc OpenAPI / Swagger

### Frontend
- React
- Vite
- JavaScript

### Database
- MySQL

### AI & DevOps
- Spring AI
- Docker and Docker Compose
- GitHub Actions

## Architecture

HOVENTRA follows a microservices architecture consisting of:

- **Config Server:** Centralized configuration management.
- **Eureka Server:** Service discovery and registration.
- **API Gateway:** Central entry point for client requests.
- **User Service:** User management, roles, and authentication.
- **Supplier & Inventory Service:** Supplier, category, and item management.
- **Procurement Service:** Purchase requests and procurement workflows.

Each business microservice manages its own MySQL database.

## Backend Application Ports

| Application | Port |
|---|---:|
| Config Server | 8889 |
| Eureka Discovery Server | 8761 |
| API Gateway | 8080 |
| User Service | 8081 |
| Procurement Service | 8082 |
| Supplier & Inventory Service | 8083 |

## API Documentation – Swagger UI

HOVENTRA uses Springdoc OpenAPI and Swagger UI to provide interactive API documentation for its microservices.

The API Gateway provides centralized access to all three business services through one Swagger interface.

**Centralized Swagger UI:**

http://localhost:8080/swagger-ui/index.html

### Available API Documentation

| Microservice | Direct Swagger UI |
|---|---|
| User Service | http://localhost:8081/swagger-ui/index.html |
| Procurement Service | http://localhost:8082/swagger-ui/index.html |
| Supplier & Inventory Service | http://localhost:8083/swagger-ui/index.html |

The centralized Swagger interface provides:

- Interactive API endpoint documentation.
- Request and response schema descriptions.
- Documentation for all three business services.
- Centralized API access through the Spring Cloud Gateway.
- Support for testing protected endpoints using JWT authentication.

## Database Management & Flyway Migrations

HOVENTRA uses MySQL for persistent data storage and Flyway for version-controlled database schema management.

The application maintains three separate databases:

| Database | Microservice |
|---|---|
| `user_db` | User Service |
| `procurement_db` | Procurement Service |
| `inventory_db` | Supplier & Inventory Service |

Flyway manages database schema changes through versioned SQL migration scripts.

### Migration Status

| Microservice | Migration Versions | Status |
|---|---|---|
| User Service | V1, V2, V3 | Validated |
| Procurement Service | V1 | Validated |
| Supplier & Inventory Service | V1 | Validated |

Completed database management tasks include:

- Reviewed database tables, columns, indexes, primary keys, and foreign-key relationships.
- Compared Java entity mappings with existing MySQL database structures.
- Reconstructed the missing Supplier & Inventory V1 migration from the existing database schema.
- Reconciled the Supplier & Inventory Flyway migration checksum.
- Added User Service V3 to remove the obsolete single-role column.
- Successfully validated all three services' Flyway migration histories.
- Verified Hibernate schema validation using `ddl-auto: validate`.
- Created database backups before migration reconciliation.
- Verified that existing user accounts and role assignments were preserved.

## Testing & Verification

The backend has successfully passed the following verification checks:

- Backend microservices successfully compile and package with Java 21 compatibility.
- Eureka Discovery Server successfully registers the business services.
- API Gateway successfully routes requests to the three business services.
- Centralized Swagger documentation provides access to all three service definitions.
- Swagger requests use the API Gateway address (`http://localhost:8080`).
- JWT authentication and authorization responses have been tested.
- Unauthenticated requests to protected endpoints return HTTP 401.
- Login with valid test credentials returns HTTP 200.
- Authenticated requests using a valid JWT successfully access protected endpoints.
- Global exception handling has been tested.
- Missing resources return HTTP 404.
- Invalid input returns HTTP 400.
- Duplicate category and email cases return HTTP 409.
- Supplier, category, and item operations have been tested.
- Gateway health-check endpoints for all three business services return HTTP 200.
- Flyway successfully validated the migration history of all three databases.
- User Service successfully applied migration V3.
- Procurement Service successfully validated its V1 migration during startup.
- Supplier & Inventory Service successfully validated its reconstructed V1 migration during startup.
- Hibernate successfully initialized against all three existing database schemas.
- Existing user accounts and role assignments were verified after migration.

## Project Information

- **Project Name:** HOVENTRA
- **Type:** Enterprise Web Application
- **Domain:** Hotel Procurement and Supplier Management
- **Architecture:** Microservices
- **Development Stage:** Backend Core Development and Database Migration Management Completed; Frontend, AI Integration, and DevOps Implementation Pending.
