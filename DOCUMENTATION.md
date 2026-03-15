# TransUnion Inventory Management System

## 1. Project Overview

A production-ready Inventory Management System built for TransUnion, featuring role-based access control (Admin and Customer), real-time dashboard analytics, product management with image uploads, shopping functionality with cart, and automated low-stock email alerts.

## 2. Tech Stack

| Layer      | Technology              | Version  | Purpose                                    |
|------------|-------------------------|----------|--------------------------------------------|
| Frontend   | React                   | 18.2.0   | UI framework (JavaScript only, no TS)      |
| Styling    | Tailwind CSS            | 3.4.1    | Utility-first CSS framework                |
| Charts     | Chart.js + react-chartjs-2 | 4.4.2 / 5.2.0 | Dashboard visualizations          |
| Parallax   | react-scroll-parallax   | 3.4.3    | Hero section animations                    |
| HTTP       | Axios                   | 1.6.7    | API communication                          |
| Routing    | react-router-dom        | 6.22.0   | Client-side routing                        |
| Backend    | Spring Boot             | 3.2.5    | REST API framework                         |
| Language   | Java (Azul Zulu)        | 21       | Backend language                           |
| Build      | Maven                   | 3.6.3+   | Dependency management                      |
| Database   | PostgreSQL              | 15.17    | Relational database                        |
| Security   | Spring Security + JWT   | jjwt 0.11.5 | Authentication & authorization          |
| ORM        | Spring Data JPA         | BOM      | Database access                            |
| Email      | Spring Mail             | BOM      | Low stock alert notifications              |
| Utility    | Lombok                  | 1.18.30  | Boilerplate reduction                      |

## 3. Database Schema

### 3.1 users
| Column     | Type        | Constraints                  |
|------------|-------------|------------------------------|
| id         | BIGSERIAL   | PRIMARY KEY                  |
| username   | VARCHAR     | UNIQUE, NOT NULL             |
| email      | VARCHAR     | UNIQUE, NOT NULL             |
| password   | VARCHAR     | NOT NULL (BCrypt hashed)     |
| role       | VARCHAR     | NOT NULL ('ADMIN'/'CUSTOMER')|
| created_at | TIMESTAMP   | DEFAULT NOW()                |

### 3.2 products
| Column          | Type        | Constraints                              |
|-----------------|-------------|------------------------------------------|
| id              | BIGSERIAL   | PRIMARY KEY                              |
| name            | VARCHAR     | NOT NULL                                 |
| description     | TEXT        |                                          |
| category        | VARCHAR     |                                          |
| price           | DECIMAL     | NOT NULL                                 |
| quantity         | INTEGER     | NOT NULL (current stock)                 |
| max_quantity    | INTEGER     | NOT NULL (set at creation, never changes)|
| total_units_sold| INTEGER     | DEFAULT 0                                |
| image_url       | VARCHAR     |                                          |
| is_available    | BOOLEAN     | DEFAULT TRUE (FALSE when qty=0)          |
| created_at      | TIMESTAMP   | DEFAULT NOW()                            |
| updated_at      | TIMESTAMP   |                                          |

### 3.3 orders
| Column            | Type      | Constraints                    |
|-------------------|-----------|--------------------------------|
| id                | BIGSERIAL | PRIMARY KEY                    |
| user_id           | BIGINT    | FK → users.id, NOT NULL        |
| product_id        | BIGINT    | FK → products.id, NOT NULL     |
| product_name      | VARCHAR   | Snapshot for display           |
| quantity_ordered  | INTEGER   | NOT NULL                       |
| quantity_remaining| INTEGER   | Stock AFTER order              |
| total_price       | DECIMAL   |                                |
| order_timestamp   | TIMESTAMP | DEFAULT NOW()                  |

### 3.4 cart_items
| Column     | Type      | Constraints                |
|------------|-----------|----------------------------|
| id         | BIGSERIAL | PRIMARY KEY                |
| user_id    | BIGINT    | FK → users.id, NOT NULL    |
| product_id | BIGINT    | FK → products.id, NOT NULL |
| quantity   | INTEGER   | NOT NULL                   |
| added_at   | TIMESTAMP | DEFAULT NOW()              |

### 3.5 stock_alerts
| Column        | Type      | Constraints                |
|---------------|-----------|----------------------------|
| id            | BIGSERIAL | PRIMARY KEY                |
| product_id    | BIGINT    | FK → products.id, NOT NULL |
| alert_type    | VARCHAR   | 'LOW_STOCK' or 'CRITICAL'  |
| alert_sent_at | TIMESTAMP | DEFAULT NOW()              |
| email_sent    | BOOLEAN   | DEFAULT FALSE              |

### Low Stock Rule
A product is considered **low stock** when: `quantity < 20% of max_quantity`.
`max_quantity` is locked at product creation and never modified.

### Relationships
- User (1) → (*) Order
- User (1) → (*) CartItem
- Product (1) → (*) Order
- Product (1) → (*) CartItem
- Product (1) → (*) StockAlert

## 4. API Reference

### 4.1 Authentication

#### POST /api/auth/register
- **Access:** Public
- **Body:** `{ "username": "string", "email": "string", "password": "string" }`
- **Success (200):** `{ "message": "Registration successful" }`
- **Error (400):** `{ "error": "Email already exists" }`

#### POST /api/auth/login
- **Access:** Public
- **Body:** `{ "email": "string", "password": "string" }`
- **Success (200):** `{ "token": "jwt", "role": "ADMIN|CUSTOMER", "username": "string", "userId": number }`
- **Error (401):** `{ "error": "Invalid email or password" }`

### 4.2 Dashboard (ADMIN only)

#### GET /api/dashboard/summary
- **Response:** `{ "totalItems": n, "totalUnitsSold": n, "totalRevenue": n.nn, "lowStockCount": n }`
- **Error (403):** Forbidden for CUSTOMER

#### GET /api/dashboard/recent-orders
- **Response:** `[{ "orderId": n, "productName": "s", "quantityRemaining": n, "orderTimestamp": "ts" }]`

#### GET /api/dashboard/revenue-chart
- **Response:** `[{ "date": "YYYY-MM-DD", "revenue": n.nn }]`

#### GET /api/dashboard/stock-chart
- **Response:** `[{ "productName": "s", "quantity": n, "maxQuantity": n }]`

### 4.3 Products (CUSTOMER only)

#### GET /api/products
- **Response:** Array of ProductResponse objects
- **Error (403):** Forbidden for ADMIN

### 4.4 Orders (CUSTOMER only)

#### POST /api/orders
- **Body:** `{ "productId": n, "quantityOrdered": n }`
- **Success (200):** `{ "orderId": n, "message": "Order placed successfully" }`
- **Error (400):** `{ "error": "Insufficient stock" }` or `{ "error": "Product not available" }`
- **Error (404):** `{ "error": "Product not found" }`
- **Error (403):** Forbidden for ADMIN

### 4.5 Cart (CUSTOMER only)

#### POST /api/cart
- **Body:** `{ "productId": n, "quantity": n }`
- **Behavior:** Updates quantity if row exists, inserts new row otherwise
- **Success (200):** `{ "message": "Item added to cart" }`

#### GET /api/cart
- **Response:** Array of CartItem entities with nested User and Product

#### DELETE /api/cart/{id}
- **Success (200):** `{ "message": "Item removed from cart" }`
- **Error (400):** If cart item doesn't belong to user

### 4.6 Inventory (ADMIN only)

#### GET /api/inventory
- **Response:** Array of ProductResponse objects

#### POST /api/inventory
- **Content-Type:** multipart/form-data
- **Fields:** name, description, category, price, quantity, image (file)
- **Behavior:** Sets max_quantity = quantity (locked), saves image to uploads/
- **Success (200):** ProductResponse

#### PUT /api/inventory/{id}
- **Body:** `{ "name", "description", "category", "price", "quantity" }`
- **Behavior:** Updates product, NEVER modifies max_quantity
- **Success (200):** ProductResponse

#### DELETE /api/inventory/{id}
- **Behavior:** Deletes associated cart_items first, then product
- **Success (200):** `{ "message": "Product deleted successfully" }`

## 5. Authentication Flow

1. **Registration:** User submits username, email, password → password BCrypt-encoded → saved with role CUSTOMER
2. **Login:** User submits email + password → `AuthenticationManager` validates → `JwtUtil` generates JWT → token returned with role, username, userId
3. **Authenticated Requests:** Frontend stores JWT in localStorage → Axios interceptor adds `Authorization: Bearer {token}` header → `JwtFilter` extracts and validates token → sets `SecurityContext`
4. **Token Expiry:** JWT expires after 24 hours → backend returns 401 → Axios response interceptor clears localStorage → redirects to /login
5. **Logout:** Frontend clears localStorage → redirects to /login

## 6. Role-Based Access Control

### Route Matrix
| Route       | ADMIN | CUSTOMER | Guest |
|-------------|-------|----------|-------|
| /login      | ✅    | ✅       | ✅    |
| /register   | ✅    | ✅       | ✅    |
| /dashboard  | ✅    | ❌→/buy  | ❌    |
| /buy        | ❌→/dashboard | ✅ | ❌  |
| /inventory  | ✅    | ❌→/buy  | ❌    |

### Frontend Guards
- `ProtectedRoute` component checks `token` and `role` from AuthContext
- Redirects unauthenticated users to /login
- Redirects wrong-role users to their home page

### Backend Security
- `SecurityConfig` uses `hasAuthority()` to restrict endpoints by role
- `JwtFilter` validates tokens before reaching controllers
- Spring Security returns 403 automatically for unauthorized role access

## 7. Low Stock Alert Logic

### Formula
```
isLowStock = product.quantity < (product.maxQuantity * 0.20)
```

### Trigger Chain
1. Customer places order via `POST /api/orders`
2. `OrderService.placeOrder()` decrements quantity, increments totalUnitsSold
3. `StockAlertService.checkAndAlert(product)` is called
4. If low stock condition met:
   - Creates `StockAlert` record in database
   - `EmailAlertService.sendLowStockAlert()` sends email via SMTP
   - Updates `email_sent` flag to true

### Visual Indicators
- **Dashboard:** Low Stock Items card turns RED when count > 0
- **Inventory Table:** Low stock rows highlighted with red/amber background
- **Buy Page:** Amber "⚠ Low Stock" badge on products with quantity < 10

## 8. How to Run Locally on Windows 11

### Prerequisites
```
java -version      → 21.x
javac -version     → 21.x
mvn --version      → 3.6.3+
psql --version     → 15.x
node --version     → 18.x+
npm --version      → 9.x+
```

### Step 1: PostgreSQL Setup
```sql
psql -U postgres
CREATE DATABASE inventory_db;
\q
```

### Step 2: Configure Environment (Optional)
Set environment variables or use defaults in application.properties:
```
set DB_USERNAME=postgres
set DB_PASSWORD=yourpassword
set JWT_SECRET=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
set MAIL_USERNAME=your_email@gmail.com
set MAIL_PASSWORD=your_app_password
```

### Step 3: Start Backend
```
cd inventory-management\backend
mvn spring-boot:run
```
Backend starts on http://localhost:8080. Data seeding runs automatically on first start.

### Step 4: Start Frontend
```
cd inventory-management\frontend
npm install
npm start
```
Frontend starts on http://localhost:3000.

### Step 5: Test Login
- **Admin:** admin@test.com / admin123 → redirects to /dashboard
- **Customer:** customer@test.com / customer123 → redirects to /buy

## 9. Environment Variables

| Variable       | Default                | Description                     |
|----------------|------------------------|---------------------------------|
| DB_USERNAME    | postgres               | PostgreSQL username              |
| DB_PASSWORD    | yourpassword           | PostgreSQL password              |
| JWT_SECRET     | (64-char hex string)   | HMAC-SHA256 signing key          |
| MAIL_USERNAME  | your_email@gmail.com   | SMTP sender email                |
| MAIL_PASSWORD  | your_app_password      | Gmail App Password               |

## 10. Known Limitations & Future Improvements

### Current Limitations
- Image upload stores files on local filesystem (not cloud storage)
- Email alerts require valid Gmail SMTP credentials with App Password
- No pagination on product lists or order logs
- Cart does not validate stock availability at add-to-cart time
- No password reset or email verification flow
- Single server deployment (no horizontal scaling consideration)

### Future Improvements
- Cloud image storage (AWS S3 / Azure Blob)
- Pagination and search/filter for products and orders
- WebSocket-based real-time dashboard updates
- Order history page for customers
- Multi-quantity order form on Buy page
- Product categories as a separate entity with CRUD
- Rate limiting on authentication endpoints
- Comprehensive unit and integration test suite
- Docker containerization with docker-compose
- CI/CD pipeline configuration
