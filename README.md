# 🍔 FOODBUDDY - Smart Restaurant POS & Dine-in Ordering System

Welcome to **FOODBUDDY**, a modern, full-stack Restaurant Dine-in & Online Food Ordering Application inspired by high-end POS (Point of Sale) and KDS (Kitchen Display) systems.

---

## 🚀 Features

- **🍔 Customer Dine-In Menu & Cart**: Browse curated dishes, filter by category (Starters, Main Course, Pizzas & Burgers, Desserts, Beverages), toggle Veg/Non-Veg, customize items, view interactive cart drawer with tax calculation, and place orders directly to the kitchen.
- **🛎️ Live Waiter Assistance Calls**: Customers can ring the waiter from their table for service, water, condiments, or the bill with instant feedback.
- **🤵 Staff & Waiter Floor Management**: Live floor view of tables (T1-T10) with real-time status indicators (Available, Occupied, Waiting Food, Needs Help, Cleaned). Click any table to inspect active orders and update table status.
- **👨‍🍳 Kitchen Display System (KDS)**: 3-column real-time order lifecycle manager: **New Orders** $\rightarrow$ **Preparing** $\rightarrow$ **Ready for Pickup** $\rightarrow$ **Served/Completed**.
- **🔐 Role-Based Authentication**: Secure JWT-based authentication for Customers, Staff/Waiters, and Kitchen/Admins, with single-click demo logins.
- **📦 Zero-Config & Auto-Seeding Database**: Automatically seeds restaurant tables, menu items, and test users on first launch.
- **🐳 100% Docker & Docker-Compose Ready**: Spin up the entire full-stack application (FastAPI backend, React frontend, MongoDB) with a single command.

---

## 🛠️ Technology Stack

**Frontend:**
- **Framework:** React.js (Vite)
- **Styling:** Tailwind CSS v3
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Routing:** React Router v7
- **HTTP Client:** Axios

**Backend:**
- **Framework:** FastAPI (Python 3.11+)
- **Validation:** Pydantic v2
- **Authentication:** JWT (JSON Web Tokens) with OAuth2 password bearer & bcrypt
- **Database:** Local JSON-backed MockDB with MongoDB motor compatibility and auto-seeding

---

## 🐳 Quick Start with Docker

Run the entire application in containers:

```bash
docker compose up --build
```

- **Frontend Application:** [http://localhost:5173](http://localhost:5173)
- **Backend API & Swagger Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)
- **MongoDB:** `mongodb://localhost:27017`

---

## 🏃‍♂️ Running Locally (Without Docker)

### 1. Start the Backend
```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 👥 Default Demo Accounts

You can log in instantly using the demo buttons on the login page:

| Role | Email | Password | Destination |
| :--- | :--- | :--- | :--- |
| **🍽️ Customer** | `customer@foodbuddy.com` | `password123` | `/menu` |
| **🤵 Waiter / Staff** | `waiter@foodbuddy.com` | `password123` | `/waiter` |
| **👨‍🍳 Kitchen / Admin** | `admin@foodbuddy.com` | `password123` | `/kitchen` |

---

## 📁 Project Structure

```
Food_App/
│
├── backend/                  # FastAPI Backend Application
│   ├── app/                  
│   │   ├── config.py         # App configurations (database: foodbuddy)
│   │   ├── database.py       # JSON mock database & auto-seeder
│   │   ├── main.py           # FastAPI entry point & CORS configuration
│   │   ├── models/           # Pydantic schemas (user, menu, order, table)
│   │   ├── routes/           # API Endpoints (auth, menu, orders, tables, services)
│   │   └── security.py       # JWT hashing and validation logic
│   ├── requirements.txt      # Python dependencies (with bcrypt pin)
│   └── Dockerfile            # Backend Docker image
│
├── frontend/                 # React.js Frontend Application
│   ├── src/
│   │   ├── api/              # Axios client configuration
│   │   ├── components/       # UI components (Navbar, FoodCard, TableCard, OrderTicket)
│   │   ├── context/          # React Context (AuthContext, CartContext)
│   │   ├── pages/            # Page components (CustomerMenu, WaiterDashboard, KitchenKDS, Login, Register)
│   │   ├── App.jsx           # Main App routing
│   │   └── main.jsx          # React DOM root
│   ├── package.json          # Node dependencies
│   ├── tailwind.config.js    # Tailwind styling tokens
│   ├── vite.config.js        # Vite config with Docker host & polling watch
│   └── Dockerfile            # Frontend Docker image
│
└── docker-compose.yml        # Full-stack Docker compose orchestration
```
