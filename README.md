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
| Database Schema & Flyway Migrations | In Progress |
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

## Testing & Verification

The backend has successfully passed the following verification checks:

- All six Spring Boot applications build and start successfully.
- All four client applications register with Eureka.
- API Gateway successfully routes requests to all three business services.
- Centralized Swagger documentation successfully displays all three service definitions.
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

## Project Information

- **Project Name:** HOVENTRA
- **Type:** Enterprise Web Application
- **Domain:** Hotel Procurement and Supplier Management
- **Architecture:** Microservices
- **Development Stage:** Backend Development Completed for Current Scope; Frontend and Remaining Integrations in Progress.