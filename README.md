# 🍔 FOODBUDDY — Smart Restaurant POS & Dine-in Ordering System

Welcome to **FOODBUDDY**, a modern, full-stack Restaurant Dine-in & Online Food Ordering Application inspired by high-end **Point-of-Sale (POS)** and **Kitchen Display System (KDS)** platforms.

It models three distinct real-world personas — **Customer**, **Waiter/Staff**, and **Kitchen/Admin** — and gives each one a dedicated, role-segregated experience secured at both the **React-route** and **FastAPI-endpoint** layers.

---

## 🚀 Features

- 🍔 **Customer Dine-In Menu & Cart** — Browse curated dishes, filter by category (Starters, Main Course, Pizzas & Burgers, Desserts, Beverages), toggle Veg / Non-Veg, customize items, view an interactive cart drawer with tax calculation, and place orders directly to the kitchen.
- 🛎️ **Live Waiter Assistance Calls** — Customers can ring the waiter from their table for service, water, condiments, or the bill, with instant feedback.
- 🤵 **Staff & Waiter Floor Management** — Live floor view of tables (T1–T10) with real-time status indicators (Available, Seated, Waiting, Needs Help, Cleaned). Click any table to inspect active orders and update status.
- 👨‍🍳 **Kitchen Display System (KDS)** — 3-column real-time order lifecycle manager: **New Orders → Preparing → Ready for Pickup → Served/Completed**.
- 🔐 **Role-Based Authentication & Access Control** — JWT + bcrypt authentication with route guards on the frontend and self-registration policy on the backend. A customer can never reach the KDS or Waiter pages, and vice versa.
- 📦 **MongoDB + Auto-Seeding** — On startup the seed routine creates 10 tables, 13 menu items, and 3 demo users (if not already present). State persists in a named Docker volume.
- 🐳 **100% Docker & Docker-Compose Ready** — Spin up FastAPI backend, React frontend, and MongoDB with one command.

---

## 🛠️ Technology Stack

### Frontend
| Concern        | Choice                          |
| :------------- | :------------------------------ |
| Framework      | React 19 (Vite 8)               |
| Styling        | Tailwind CSS v3                 |
| Animations     | Framer Motion                   |
| Icons          | Lucide React                    |
| Routing        | React Router v7                 |
| HTTP client    | Axios                           |
| Linter         | oxlint                          |

### Backend
| Concern          | Choice                                            |
| :--------------- | :------------------------------------------------ |
| Framework        | FastAPI (Python 3.11+)                            |
| Validation       | Pydantic v2                                       |
| Auth             | JWT (python-jose) + bcrypt                        |
| Database driver  | Motor (async MongoDB driver)                       |
| Database         | MongoDB 7 (`foodbuddy` database)                  |
| Settings         | pydantic-settings (env-driven)                    |

### Infrastructure
- Docker + Docker Compose orchestrate three services: `backend`, `frontend`, `mongodb`.
- `mongodb_data` named volume persists the `foodbuddy` database between container restarts.

---

## 🔐 Role-Based Access Control

Every account has exactly one role: `customer`, `staff`, or `admin`. The application shows only the routes the user may access and refuses to render any route not assigned to their role.

### Per-role routes

| Role        | Allowed page        | Route     | Disallowed pages        |
| :---------- | :------------------ | :-------- | :---------------------- |
| `customer`  | Customer Menu       | `/menu`   | `/waiter`, `/kitchen`   |
| `staff`     | Waiter Floor        | `/waiter` | `/menu`, `/kitchen`     |
| `admin`     | Kitchen Display     | `/kitchen`| `/menu`, `/waiter`       |

### How it's enforced

1. **Frontend (`ProtectedRoute`)** — Wrapped around each protected `<Route>` in `App.jsx`. If no user is signed in it redirects to `/login`; if the user's role isn't in `allowedRoles` it redirects to `/denied` (Access Denied page offering a "Back to my dashboard" button).
2. **Frontend (`Navbar`)** — Renders only the nav link relevant to the current user's role, eliminating confusing dead links. The brand logo always routes to the user's home page.
3. **Frontend (`Login`)** — A signed-in user visiting `/login` is auto-redirected to their own dashboard.
4. **Frontend (`Register`)** — The role selector was removed; self-registration always creates a `customer`. A friendly banner explains that staff/admin accounts are provisioned by an administrator.
5. **Backend (`/register`)** — The FastAPI endpoint rejects any request with `role: "staff"` or `role: "admin"` with HTTP **403 Forbidden** and forces the stored role to `customer` (defense-in-depth — even if an attacker calls the API directly).

> ⚠️ Staff and Kitchen accounts can therefore **only** be obtained via the seeded demo accounts (or by an administrator adding them to MongoDB directly) — never by public registration.

---

## 🐳 Quick Start with Docker

```bash
docker compose up --build
```

Once the containers are healthy:

| Service                         | URL                                               |
| :------------------------------ | :------------------------------------------------ |
| Frontend (customer-facing UI)   | http://localhost:5173                             |
| Backend API & Swagger docs      | http://localhost:8000/docs                        |
| Backend root (status JSON)      | http://localhost:8000/                            |
| MongoDB                         | `mongodb://localhost:27017` (container: `mongodb`) |

Useful follow-ups:

```bash
docker compose logs -f backend       # tail backend logs
docker compose down                   # stop the stack (data persists)
docker compose down -v               # stop and wipe the MongoDB volume
docker exec foodbuddy-mongodb mongosh foodbuddy --eval "db.users.find()"
```

---

## 🏃‍♂️ Running Locally (Without Docker)

### 1. Start MongoDB

Run a local MongoDB on the default port `27017` (Docker is the easiest way):

```bash
docker run -d --name mongo -p 27017:27017 mongo:latest
```

### 2. Start the backend

```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1         # Windows PowerShell
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The backend reads MongoDB URL from env (or `backend/.env`):

```
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=foodbuddy
JWT_SECRET_KEY=09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
```

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Set the backend URL when running locally (defaults to `http://localhost:8000/api`):

```
VITE_API_URL=http://localhost:8000/api
```

Open http://localhost:5173 in your browser.

---

## 👥 Default Demo Accounts

Use the one-click **Quick Demo Logins** buttons on the login page, or the credentials below:

| Role                | Email                       | Password      | Lands on  |
| :------------------ | :-------------------------- | :------------ | :-------- |
| 🍽️  Customer        | `customer@foodbuddy.com`   | `password123` | `/menu`   |
| 🤵  Waiter / Staff  | `waiter@foodbuddy.com`      | `password123` | `/waiter` |
| 👨‍🍳  Kitchen / Admin | `admin@foodbuddy.com`       | `password123` | `/kitchen`|

> Demo users are seeded on first startup. If their password hash ever falls out of sync with `password123`, the seed routine automatically re-hashes them in place on next boot — so the Quick Demo buttons always work.

---

## 🌐 Backend API Reference

Base URL: `/api` — all routes below are prefixed as shown. JSON request/response unless noted.

### Authentication (`/api/auth`)
| Method | Path           | Body / Params                                                                 | Returns        | Notes                                            |
| :----- | :------------- | :---------------------------------------------------------------------------- | :------------- | :----------------------------------------------- |
| POST   | `/register`    | `{ name, email, password, role }` *(role must be `customer`)*                 | `UserResponse` | Self-registration of staff/admin returns **403** |
| POST   | `/login`       | form: `username` (= email), `password` — *or* JSON `{ email, password }`       | `{ access_token, token_type }` | OAuth2 password flow |
| GET    | `/me`          | *requires* `Authorization: Bearer <token>`                                    | `UserResponse` | Current user profile                              |

### Menu (`/api/menu`)
| Method | Path  | Body                | Returns                  | Notes                          |
| :----- | :---- | :------------------ | :----------------------- | :----------------------------- |
| GET    | `/`   | —                   | `List[MenuItemResponse]` | Optional `?category=Starters`  |
| POST   | `/`   | `MenuItemCreate`    | `MenuItemResponse`       | Create a new dish              |

### Orders (`/api/orders`)
| Method | Path                      | Body             | Returns                  | Notes                                  |
| :----- | :----------------------- | :--------------- | :----------------------- | :------------------------------------- |
| GET    | `/`                      | —                | `List[OrderResponse]`    | Optional `?status=`, `?table_id=`      |
| POST   | `/`                      | `OrderCreate`    | `OrderResponse`          | Creates order, seats the linked table  |
| PUT    | `/{order_id}/status`     | `OrderUpdateStatus` | `OrderResponse`       | Status lifecycle: new→preparing→ready→served |

### Tables (`/api/tables`)
| Method | Path                    | Body                | Returns                  | Notes                                              |
| :----- | :--------------------- | :------------------ | :----------------------- | :------------------------------------------------- |
| GET    | `/`                    | —                   | `List[TableResponse]`    | Floor view                                         |
| POST   | `/`                    | `TableCreate`       | `TableResponse`          | Add a new table                                    |
| PUT    | `/{table_id}/status`   | `TableUpdateStatus` | `TableResponse`          | Can be looked up by `table_number` (e.g. `T1`) or `_id` |

### Service Requests (`/api/services`)
| Method | Path                       | Body                   | Returns                          | Notes                                  |
| :----- | :------------------------- | :--------------------- | :------------------------------- | :------------------------------------- |
| GET    | `/`                        | —                      | `List[ServiceRequestResponse]`   | Optional `?status=pending` (default)   |
| POST   | `/`                        | `ServiceRequestCreate` | `ServiceRequestResponse`         | Sets the table to `help_needed`        |
| PUT    | `/{request_id}/resolve`    | —                      | `ServiceRequestResponse`         | Marks resolved; resets table if no other pending calls remain |

### Example — login & get profile
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -d "username=customer@foodbuddy.com&password=password123" \
  -H "Content-Type: application/x-www-form-urlencoded"

# {"access_token":"eyJhbGciOi...","token_type":"bearer"}

curl http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer eyJhbGciOi..."
```

### Example — register is rejected for non-customer roles
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Hacker","email":"h@x.com","password":"pw","role":"admin"}'

# HTTP/1.1 403 Forbidden
# {"detail":"Self-registration is only allowed for customer accounts. Staff and admin accounts are provisioned by an administrator."}
```

---

## 🗄️ Database Schema (MongoDB `foodbuddy`)

All collections are auto-created by MongoDB on first insert. The seed routine populates `tables`, `menu_items`, and `users` on startup if empty.

### `users`
```json
{
  "_id":       ObjectId("..."),
  "name":      "Customer Demo",
  "email":     "customer@foodbuddy.com",     // unique, lowercased on write
  "role":      "customer",                   // "customer" | "staff" | "admin"
  "hashed_password": "$2b$12$...",           // bcrypt
  "created_at": ISODate("...")
}
```

### `menu_items`
```json
{
  "_id":          ObjectId("..."),
  "name":         "Creamy Butter Chicken",
  "category":     "Main Course",            // Starters | Pizzas & Burgers | Main Course | Desserts | Beverages
  "price":        460.0,
  "image_url":    "https://...",
  "is_veg":       false,
  "is_available": true
}
```

### `tables`
```json
{
  "_id":              ObjectId("..."),
  "table_number":     "T1",                  // unique
  "status":           "open",                 // open | seated | waiting | help_needed | cleaned
  "current_order_id": "65f...",              // Order._id as string, or null
  "seated_at":        null
}
```

### `orders`
```json
{
  "_id":         ObjectId("..."),
  "table_id":    "T3",                        // references tables.table_number
  "items": [
    { "item_id": "65f...", "name": "...", "quantity": 2, "price": 280.0 }
  ],
  "subtotal":   560.0,
  "tax":        28.0,
  "total":      588.0,
  "order_code": "#I9UE4J",
  "status":     "new",                       // new | preparing | ready | served | completed
  "created_at": ISODate("...")
}
```

### `service_requests`
```json
{
  "_id":          ObjectId("..."),
  "table_number": "T3",
  "type":         "waiter",                   // waiter | condiments | bill | water
  "status":       "pending",                  // pending | resolved
  "timestamp":    ISODate("...")
}
```

---

## 📁 Project Structure

```
Food_App/
├── backend/                          # FastAPI Backend
│   ├── app/
│   │   ├── auth/
│   │   │   ├── jwt_handler.py         # JWT encode/decode (python-jose)
│   │   │   └── security.py            # bcrypt hash & verify
│   │   ├── models/
│   │   │   ├── order.py               # Pydantic: Order, OrderItem
│   │   │   ├── menu.py                # Pydantic: MenuItem
│   │   │   ├── table.py               # Pydantic: Table, ServiceRequest
│   │   │   └── user.py                # Pydantic: User, Token
│   │   ├── routes/
│   │   │   ├── auth_routes.py         # /api/auth  — register (customer-only), login, me
│   │   │   ├── menu_routes.py         # /api/menu
│   │   │   ├── order_routes.py        # /api/orders
│   │   │   ├── table_routes.py        # /api/tables
│   │   │   └── service_routes.py      # /api/services
│   │   ├── config.py                  # env-driven settings (Mongo URL, JWT)
│   │   ├── database.py                # Motor client, DB proxy, seed_database()
│   │   └── main.py                    # FastAPI app, CORS, lifespan (seed), routers
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                          # React + Vite Frontend
│   ├── src/
│   │   ├── api/
│   │   │   └── axiosClient.js         # Axios instance + Bearer token interceptor
│   │   ├── components/
│   │   │   ├── Navbar.jsx             # Role-aware navigation
│   │   │   ├── ProtectedRoute.jsx     # Role-based route guard
│   │   │   ├── FoodCard.jsx
│   │   │   ├── OrderTicket.jsx
│   │   │   └── TableCard.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx        # login / register / logout / user state
│   │   │   └── CartContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx              # + auto-redirect to role home if signed in
│   │   │   ├── Register.jsx           # customer-only self-registration
│   │   │   ├── AccessDenied.jsx        # shown when wrong role visits a guarded route
│   │   │   ├── CustomerMenu.jsx        # /menu       (customer)
│   │   │   ├── WaiterDashboard.jsx    # /waiter     (staff)
│   │   │   └── KitchenKDS.jsx        # /kitchen    (admin)
│   │   ├── App.jsx                    # Routes wired with <ProtectedRoute>
│   │   ├── main.jsx                   # React DOM root
│   │   └── index.css                  # Tailwind directives
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── Dockerfile
│
└── docker-compose.yml                 # backend + frontend + mongodb orchestration
```

---

## 🏗️ Architecture Overview

```
        ┌────────────────────┐                ┌─────────────────────┐
        │   Browser (React)  │                │   Browser (React)   │
        │   Customer / Staff │                │   Admin / Kitchen   │
        └─────────┬──────────┘                └──────────┬──────────┘
                  │ Axios + JWT (Bearer)                 │
                  ▼                                       ▼
        ┌─────────────────────────────────────────────────────────┐
        │            FastAPI backend  (port 8000)                  │
        │  /api/auth · /api/menu · /api/orders                     │
        │  /api/tables · /api/services                             │
        │  ProtectedRoute-equivalent role policy on /register      │
        └────────────────────────────┬────────────────────────────┘
                                     │ Motor (async)
                                     ▼
                          ┌────────────────────┐
                          │   MongoDB 7         │   database: foodbuddy
                          │   container         │   collections: users,
                          │   port 27017        │   menu_items, tables,
                          └────────────────────┘   orders, service_requests

  Frontend SPA  (Vite dev server, port 5173)
   ├── React Router v7 with <ProtectedRoute allowedRoles={[...]}>
   ├── Each role sees only its own page; wrong-role URL → /denied
   └── Navbar renders only the nav link matching the user's role
```

---

## 🔑 Environment Variables

### Backend (docker-compose or local `.env`)
| Variable                      | Default                                                        | Purpose                            |
| :---------------------------- | :------------------------------------------------------------- | :--------------------------------- |
| `MONGODB_URL`                 | `mongodb://localhost:27017` (local) / `mongodb://mongodb:27017` (Docker) | MongoDB connection string |
| `DATABASE_NAME`               | `foodbuddy`                                                    | Database name                      |
| `JWT_SECRET_KEY`              | `09d25e094faa...`                                              | HMAC secret for signing JWTs       |
| `JWT_ALGORITHM`               | `HS256`                                                        | JWT signing algorithm             |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440`                                                         | Token lifetime (24h)               |

### Frontend (build-time, Vite)
| Variable       | Default                          | Purpose                              |
| :------------- | :------------------------------- | :----------------------------------- |
| `VITE_API_URL`  | `http://localhost:8000/api`      | Base URL for backend API requests    |

---

## 🧪 Smoke Testing the Stack

After `docker compose up --build`, verify the role protection with curl:

```bash
# 1. Customer logs in
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -d "username=customer@foodbuddy.com&password=password123" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  | python -c "import sys,json;print(json.load(sys.stdin)['access_token'])")

curl -s http://localhost:8000/api/auth/me -H "Authorization: Bearer $TOKEN"
# {"name":"Customer Demo","email":"customer@foodbuddy.com","role":"customer","id":"..."}

# 2. Self-registration as staff/admin is rejected
curl -i -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Hacker","email":"h@x.com","password":"pw","role":"admin"}'
# HTTP/1.1 403 Forbidden
```

In the browser, also verify:
- Visit `/kitchen` while logged in as customer → redirected to `/denied`.
- Visit `/menu` while logged in as staff → redirected to `/denied`.
- Click the brand logo on any page → returns to the current user's home.
- A not-logged-in visitor on `/menu` is sent to `/login`.

---

## 📜 License

This project is provided as-is for educational and demonstration purposes.
