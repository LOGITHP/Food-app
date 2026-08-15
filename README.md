# TableNet - Restaurant POS & Online Ordering System

Welcome to **TableNet**, a modern, full-stack Restaurant Dine-in & Online Food Ordering Application inspired by high-end POS (Point of Sale) and KDS (Kitchen Display) systems.

## 🚀 Features

- **Authentication & Roles**: Secure JWT-based authentication. Roles include Customer, Staff/Waiter, and Admin/Kitchen.
- **Customer Dashboard**: View menus, add items to a cart, place orders, and check out.
- **Staff / Waiter Dashboard**: Manage dine-in tables, view table statuses (available, occupied), and manage orders for specific tables.
- **Kitchen Display System (KDS)**: Real-time order tracking, updating order status (pending, preparing, ready, served).
- **Service Requests**: Customers can ping waiters for assistance directly from their table.
- **Zero-Config Database**: Uses a local JSON-backed mock database to run instantly without needing Docker or a MongoDB installation!

## 🛠️ Technology Stack

**Frontend:**
- **Framework:** React.js (Vite)
- **Styling:** Tailwind CSS v3
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Routing:** React Router v6
- **HTTP Client:** Axios

**Backend:**
- **Framework:** FastAPI (Python 3.11+)
- **Validation:** Pydantic v2
- **Authentication:** JWT (JSON Web Tokens) with OAuth2 password bearer & bcrypt hashing
- **Database:** Local JSON-backed MockDB (Zero-setup architecture to bypass MongoDB requirements)

## 📁 Project Structure

```
Food_App/
│
├── backend/                  # FastAPI Backend Application
│   ├── app/                  
│   │   ├── config.py         # App configurations and secrets
│   │   ├── database.py       # JSON mock database implementation 
│   │   ├── main.py           # FastAPI entry point & CORS configuration
│   │   ├── models/           # Pydantic schemas (user, menu, order, table)
│   │   ├── routes/           # API Endpoints (auth, menu, orders, tables)
│   │   └── security.py       # JWT hashing and validation logic
│   └── requirements.txt      # Python dependencies
│
└── frontend/                 # React.js Frontend Application
    ├── src/
    │   ├── components/       # Reusable UI components (Navbar, Button)
    │   ├── context/          # React Context (AuthContext for global auth state)
    │   ├── pages/            # Page components (Login, Register, Menu, Dashboard)
    │   ├── App.jsx           # Main App routing configuration
    │   ├── index.css         # Global Tailwind directives
    │   └── main.jsx          # React DOM rendering
    ├── package.json          # Node.js dependencies
    ├── tailwind.config.js    # Tailwind theme configuration
    └── vite.config.js        # Vite build configuration
```

## ⚙️ How It's Implemented

### 1. Authentication Flow
- When a user registers or logs in on the Frontend (`Login.jsx`, `Register.jsx`), an Axios POST request is made to the FastAPI backend (`/api/auth/login`).
- The backend verifies the password using `bcrypt` and generates a secure JSON Web Token (JWT).
- The token is saved in `localStorage` on the frontend by `AuthContext`, which automatically attaches it to the `Authorization` header of all future API requests.

### 2. State Management
- `AuthContext` handles the global user state. If a user reloads the page, it uses the token to fetch the `me` endpoint and re-hydrate the user object.
- Individual pages (`Menu.jsx`, `Dashboard.jsx`) manage their local state for items and cart using React's `useState` and `useEffect`.

### 3. Database Layer
- To make local execution seamless, the application uses a custom `JSONDatabase` inside `backend/app/database.py`. 
- It mocks the asynchronous MongoDB motor collection syntax (e.g., `db.users.find_one()`, `db.orders.insert_one()`), but securely writes data to a local `local_db.json` file. 
- This means you can run the app immediately without needing to install Docker or MongoDB, and all data is persistently saved!

### 4. UI/UX Design
- **Tailwind CSS** provides rapid, modern styling with soft rounded corners (`rounded-3xl`) and vibrant colors.
- **Framer Motion** powers the smooth page transitions and micro-animations (e.g., items sliding in, buttons scaling on click).
- **Lucide React** provides clean and scalable SVG icons across the interface.

## 🏃‍♂️ Getting Started (Running Locally)

### 1. Start the Backend
Open a terminal and navigate to the `backend` folder:
```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
*The backend API will be running at `http://localhost:8000`. You can view the automatic interactive API documentation at `http://localhost:8000/docs`.*

### 2. Start the Frontend
Open a separate terminal and navigate to the `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```
*The frontend React application will be running at `http://localhost:5173`.*

## 📖 Using the App

1. **Sign Up:** Go to `http://localhost:5173/register` and create an account. You can choose your role (Customer, Staff, or Admin).
2. **Customer View:** If you register as a Customer, you will be redirected to the Menu where you can browse items and add them to your cart.
3. **Staff/Waiters:** If you register as Staff, you will be taken to the Waiter Dashboard to view KDS orders and manage tables.
