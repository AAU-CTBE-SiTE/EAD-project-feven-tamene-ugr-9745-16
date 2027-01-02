# HOVENTRA
### Hotel Procurement and Supplier Management System

HOVENTRA is a web-based enterprise application designed to simplify hotel procurement, supplier management, and inventory operations.

## About the Project

Hotels require various supplies for daily operations, including food, cleaning materials, maintenance equipment, and furniture.

Managing procurement manually can cause delays, inaccurate records, poor supplier coordination, and difficulties tracking expenses and inventory.

HOVENTRA provides a centralized platform where:

- Hotel employees submit purchase requests.
- Department Heads review and approve requests within their departments.
- Procurement Officers provide final approval, manage suppliers, compare quotations, and create purchase orders.
- Storekeepers record delivered goods, manage goods receipts, and monitor inventory.
- Administrators manage user accounts, roles, and departments.

The system follows a **microservices architecture** to support modularity, maintainability, and scalability.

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
| Role-Based Access Control | Completed |
| User and Department Management | Completed |
| Supplier Management | Completed |
| Category Management | Completed |
| Item & Inventory Management | Completed |
| Procurement Service | Completed |
| Two-Stage Purchase Approval Workflow | Completed |
| Supplier Quotation Management | Completed |
| Purchase Order Management | Completed |
| Goods Receipt Management | Completed |
| Invoice Management | Completed |
| Global Exception Handling | Completed |
| Input Validation | Completed |
| JWT Authentication and Authorization Testing | Completed |
| Eureka Registration & Gateway Integration | Completed |
| Centralized Swagger Documentation | Completed |
| Database Schema Review | Completed |
| Flyway Database Migrations | Completed |
| Frontend Development | Completed |
| Frontend and Backend Integration | Completed |
| Role-Based Workflow Testing | Completed |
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
- React Router

### Database
- MySQL

### AI & DevOps
- Spring AI
- Docker and Docker Compose
- GitHub Actions

## System Architecture

HOVENTRA follows a microservices architecture consisting of:

- **Config Server:** Centralized configuration management.
- **Eureka Discovery Server:** Service discovery and registration.
- **API Gateway:** Central entry point for client requests.
- **User Service:** User management, authentication, roles, and departments.
- **Supplier & Inventory Service:** Supplier, category, item, inventory, and goods receipt management.
- **Procurement Service:** Purchase requests, approval workflows, quotations, purchase orders, and invoices.

Each business microservice manages its own MySQL database.

## User Roles and Responsibilities

### Administrator
- Create and manage user accounts.
- Assign roles and departments.
- Update and deactivate user accounts.
- View purchase requests and their progress.
- Cannot approve or reject purchase requests or quotations.

### Employee
- Submit purchase requests.
- View personal purchase requests and their statuses.
- Track request progress.
- Cannot approve or reject requests.

### Department Head
- Review purchase requests from their department.
- Approve or reject requests at the first approval stage.
- Cannot approve requests belonging to other departments.

### Procurement Officer
- Review requests after Department Head approval.
- Provide final procurement approval or rejection.
- Manage suppliers and supplier quotations.
- Compare supplier quotations and select an offer.
- Create and manage purchase orders.
- Record and manage invoices.

### Storekeeper
- View purchase request information.
- Record goods received against purchase orders.
- Monitor inventory and stock levels.
- Cannot approve or reject purchase requests.

## Procurement Workflow

The application implements a two-stage purchase approval process followed by procurement and delivery management.

1. **Purchase Request:** An Employee creates a purchase request.
2. **Department Approval:** The Department Head reviews and approves or rejects the request.
3. **Procurement Approval:** The Procurement Officer reviews the department-approved request and provides final approval.
4. **Supplier Quotations:** The Procurement Officer creates and compares supplier quotations.
5. **Supplier Selection:** An accepted quotation identifies the selected supplier.
6. **Purchase Order:** The Procurement Officer creates a purchase order using the accepted quotation.
7. **Goods Receipt:** The Storekeeper records the delivered goods.
8. **Inventory Update:** Received quantities are reflected in inventory.
9. **Invoice Management:** Invoices are recorded, verified, and tracked through payment.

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

### Migration Versions

| Microservice | Migration Versions |
|---|---|
| User Service | V1, V2, V3 |
| Procurement Service | V1, V2, V3, V4 |
| Supplier & Inventory Service | V1 |

Database management tasks include:

- Reviewing database tables, columns, indexes, primary keys, and foreign-key relationships.
- Comparing Java entity mappings with MySQL database structures.
- Managing schema changes through versioned SQL migration scripts.
- Reconciling existing database migration history.
- Preserving existing user accounts and role assignments during schema updates.
- Validating database schemas against Hibernate entity mappings.

## Testing & Verification

The following functionality and integration checks have been tested:

### Backend and Infrastructure
- Backend microservices successfully compile and package.
- Eureka Discovery Server registers the business services.
- API Gateway routes requests to the three business services.
- Centralized Swagger documentation provides access to the business service definitions.
- JWT authentication and authorization have been tested.
- Unauthenticated requests to protected endpoints return HTTP 401.
- Authenticated requests using valid JWT tokens access protected endpoints.
- Global exception handling and input validation have been tested.
- Missing resources return HTTP 404.
- Invalid input returns HTTP 400.
- Duplicate resource cases return HTTP 409.

### Frontend and Business Workflows
- Frontend production build completes successfully using `npm run build`.
- Login and role-based navigation have been tested.
- User and department management interfaces are available to administrators.
- Employees can create and view their purchase requests.
- Department Heads can approve or reject requests at the first approval stage.
- Procurement Officers can approve or reject requests at the second approval stage.
- Administrators cannot approve or reject purchase requests.
- Storekeepers can view requests without approval permissions.
- Supplier records can be created and displayed.
- Supplier quotations can be created and reviewed.
- Accepted quotations can be used to create purchase orders.
- Purchase order details and item information can be viewed.
- Storekeepers can record goods receipts.
- Inventory quantities update after goods receipt.
- Invoices can be recorded, verified, and marked as paid.

## Project Information

- **Project Name:** HOVENTRA
- **Project Type:** Enterprise Web Application
- **Domain:** Hotel Procurement and Supplier Management
- **Architecture:** Microservices
- **Backend Development:** Completed
- **Frontend Development:** Completed
- **Business Workflow Testing:** Completed
- **Remaining Development:** AI Integration, Docker, and CI/CD

## Future Enhancements

- AI-powered procurement assistance and analysis using Spring AI.
- Containerization of microservices using Docker.
- Service orchestration using Docker Compose.
- Automated build and deployment workflows using GitHub Actions.

