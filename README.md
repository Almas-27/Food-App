# 🍕 FoodApp — Full-Stack Food Ordering Application

A production-ready full-stack food ordering platform built with **Spring Boot**, **MySQL**, **Spring Security + JWT**, and a **React.js** frontend.

---

## 🚀 Tech Stack

| Layer       | Technology                                        |
|-------------|---------------------------------------------------|
| Backend     | Java 17, Spring Boot, Spring Security, Spring Data JPA, Spring Mail |
| Auth        | JWT (jjwt 0.11.5), BCrypt password encoding       |
| Database    | MySQL 8.x                                         |
| Frontend    | React.js (Vite), Axios, React Router DOM, Lucide Icons |
| Build Tools | Maven 3.9+, npm 10+, Node.js 20+                  |

---

## 📁 Project Structure

```
Food APP/
├── src/
│   └── main/
│       ├── java/Food/App/demo/
│       │   ├── config/           # DataSeeder (auto seed DB on startup)
│       │   ├── controller/       # REST API controllers
│       │   │   ├── AuthController.java
│       │   │   ├── RestaurantController.java
│       │   │   ├── MenuItemController.java
│       │   │   ├── CartController.java
│       │   │   └── OrderController.java
│       │   ├── dto/              # Data Transfer Objects
│       │   ├── exception/        # Custom exceptions & GlobalExceptionHandler
│       │   ├── model/            # JPA Entities (User, Restaurant, MenuItem, etc.)
│       │   ├── repository/       # Spring Data JPA interfaces
│       │   ├── security/         # JWT utilities, filter, SecurityConfig
│       │   └── service/          # Business logic services
│       └── resources/
│           └── application.properties
├── frontend/                     # React Vite frontend
│   └── src/
│       ├── components/           # Navbar, Footer, ProtectedRoute
│       ├── context/              # AuthContext, CartContext
│       ├── pages/                # Login, Register, Home, Menu, Cart, Orders, AdminDashboard
│       └── services/             # api.js (Axios instance)
├── schema.sql                    # MySQL database schema
└── pom.xml
```

---

## ⚙️ Prerequisites

- Java 17 (Eclipse Adoptium recommended)
- Apache Maven 3.9+
- MySQL 8.x (running locally)
- Node.js 20+ and npm 10+

---

## 🗄️ Database Setup

1. Open **MySQL Workbench** or MySQL CLI and run:
```sql
CREATE DATABASE IF NOT EXISTS foodapp;
```

2. (Optional) Run the full schema from `schema.sql`:
```bash
mysql -u root -p foodapp < schema.sql
```

> **Note:** Spring Boot with `spring.jpa.hibernate.ddl-auto=update` will **auto-create all tables** on first startup. The `DataSeeder` will also seed default data.

---

## 🔧 Backend Configuration

Edit `src/main/resources/application.properties`:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/foodapp
spring.datasource.username=root
spring.datasource.password=shaikalmas786

# JWT (256-bit key - change in production!)
foodapp.jwt.secret=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
foodapp.jwt.expirationMs=86400000

# Email (replace with your Gmail + App Password, or leave for log-only mode)
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

> **Email Note:** If SMTP is not configured, the app will still run. Email content will be logged to `logs/foodapp.log` instead of being sent.

---

## ▶️ Running the Backend

```bash
# From root project folder (Food APP/)
.\mvnw.cmd spring-boot:run
```

The backend will start on **http://localhost:8080**

On first startup, `DataSeeder` will automatically populate:
- **Admin user:** `username: admin` / `password: admin123`
- **Regular user:** `username: user` / `password: user123`
- **2 sample restaurants** with **6 menu items** each

---

## 🌐 Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

The React app will run on **http://localhost:5173**

---

## 🔑 Default Login Credentials

| Role  | Username | Password  |
|-------|----------|-----------|
| Admin | `admin`  | `admin123`|
| User  | `user`   | `user123` |

---

## 🗺️ REST API Reference

### Auth
| Method | Endpoint          | Access  | Description           |
|--------|-------------------|---------|-----------------------|
| POST   | `/auth/register`  | Public  | Register a new user   |
| POST   | `/auth/login`     | Public  | Login and get JWT     |

### Restaurants
| Method | Endpoint             | Access         | Description              |
|--------|----------------------|----------------|--------------------------|
| GET    | `/restaurants`       | Public         | Get all restaurants      |
| GET    | `/restaurants/{id}`  | Public         | Get restaurant by ID     |
| POST   | `/restaurants`       | ADMIN only     | Create a new restaurant  |
| PUT    | `/restaurants/{id}`  | ADMIN only     | Update a restaurant      |
| DELETE | `/restaurants/{id}`  | ADMIN only     | Delete a restaurant      |

### Menu Items
| Method | Endpoint            | Access        | Description               |
|--------|---------------------|---------------|---------------------------|
| GET    | `/menu/{restId}`    | Public        | Get menu by restaurant ID |
| POST   | `/menu`             | ADMIN only    | Add a menu item           |
| PUT    | `/menu/{id}`        | ADMIN only    | Update a menu item        |
| DELETE | `/menu/{id}`        | ADMIN only    | Delete a menu item        |

### Cart
| Method | Endpoint                        | Access        | Description            |
|--------|---------------------------------|---------------|------------------------|
| GET    | `/cart`                         | Authenticated | View user's cart       |
| POST   | `/cart/add?menuItemId=&quantity=`| Authenticated| Add item to cart       |
| PUT    | `/cart/update/{id}?quantity=`   | Authenticated | Update item quantity   |
| DELETE | `/cart/remove/{id}`             | Authenticated | Remove item from cart  |
| DELETE | `/cart/clear`                   | Authenticated | Clear entire cart      |

### Orders
| Method | Endpoint                     | Access        | Description              |
|--------|------------------------------|---------------|--------------------------|
| POST   | `/orders`                    | Authenticated | Place order (from cart)  |
| PUT    | `/orders/cancel/{id}`        | Authenticated | Cancel an order          |
| GET    | `/orders/history`            | Authenticated | Get order history        |
| PUT    | `/orders/status/{id}?status=`| ADMIN only    | Update order status      |

---

## 🧪 Postman Testing Examples

### 1. Register
```http
POST http://localhost:8080/auth/register
Content-Type: application/json

{
  "username": "alice",
  "email": "alice@example.com",
  "password": "alice123",
  "role": "ROLE_USER"
}
```

### 2. Login (get JWT)
```http
POST http://localhost:8080/auth/login
Content-Type: application/json

{
  "username": "alice",
  "password": "alice123"
}
```
**Response:** `{ "token": "eyJ...", "role": "ROLE_USER", "id": 3, ... }`

### 3. Use JWT in subsequent requests
Add the header:
```
Authorization: Bearer eyJ...your_token_here...
```

### 4. Add to Cart
```http
POST http://localhost:8080/cart/add?menuItemId=1&quantity=2
Authorization: Bearer <token>
```

### 5. Place Order
```http
POST http://localhost:8080/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "address": "123 Baker Street, London",
  "phone": "+44 7000 123456"
}
```

---

## 📧 Email Setup (Gmail)

1. Enable 2-Factor Authentication on your Gmail account.
2. Go to **Google Account → Security → App Passwords**
3. Create an App Password for "Mail"
4. Copy the 16-character password into `application.properties`:
   ```properties
   spring.mail.username=your-gmail@gmail.com
   spring.mail.password=xxxx xxxx xxxx xxxx
   ```

---

## 🐙 GitHub Upload Steps

```bash
git init
git add .
git commit -m "Initial commit: FoodApp full-stack application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/foodapp.git
git push -u origin main
```

---

## 📝 Notes

- The `DataSeeder` only seeds data when the database is **completely empty** — it won't duplicate records.
- JWT tokens expire in **24 hours** (configurable via `foodapp.jwt.expirationMs`).
- In production, replace the JWT secret with a long random key and use environment variables.
