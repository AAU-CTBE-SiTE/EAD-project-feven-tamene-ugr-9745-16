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
| Procurement Service | In Progress |
| Database Schema & Flyway Migrations | In Progress |
| Frontend Development | Pending |
| AI Integration | Pending |
| Docker & CI/CD | Pending |

## Technology Stack

- Java 21
- Spring Boot 3.x / compatible Spring Boot version
- Spring Cloud Gateway
- Netflix Eureka
- Spring Cloud Config
- React + Vite + JavaScript
- MySQL
- Spring Data JPA / Hibernate
- Spring Security
- JWT Authentication
- BCrypt Password Encryption
- Spring AI
- Springdoc OpenAPI / Swagger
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

## Project Information

- **Project Name:** HOVENTRA
- **Type:** Enterprise Web Application
- **Domain:** Hotel Procurement and Supplier Management
- **Architecture:** Microservices
- **Status:** In Development