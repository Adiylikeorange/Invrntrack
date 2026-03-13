# Smart Inventory Management System (InvenTrack)

A full-stack web application that helps colleges manage lab and library inventory efficiently with real-time tracking, QR codes, analytics dashboards, and smart alerts.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite + TailwindCSS v4 |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| Charts | Recharts |
| QR Codes | qrcode (server) + qrcode.react (client) |

## Features

- **Authentication** — Login, Signup, Guest login, Role-based access (Admin/Staff)
- **Dashboard** — Stats cards, bar charts, pie charts, category breakdown, recent items
- **Inventory CRUD** — Add, edit, delete items with image upload
- **QR Codes** — Auto-generated for every item
- **Low Stock Alerts** — Automatic notifications when items fall below threshold
- **Search & Filter** — By name, category, availability, sort order
- **Activity Logs** — Full audit trail of all actions
- **Responsive UI** — Sidebar navigation, mobile-friendly

## Prerequisites

- **Node.js** v18+ and npm
- **MongoDB** running locally on `mongodb://localhost:27017` (or update `.env`)

## Quick Start

```bash
# 1. Install all dependencies
npm run install:all

# 2. Seed the database with sample data
npm run seed

# 3. Start both backend and frontend
npm run dev
```

The app will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | admin123 |
| Staff | staff@college.edu | staff123 |

## Project Structure

```
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js            # JWT protect & admin middleware
│   │   └── upload.js          # Multer image upload
│   ├── models/
│   │   ├── User.js            # User schema
│   │   ├── InventoryItem.js   # Inventory item schema
│   │   ├── ActivityLog.js     # Activity log schema
│   │   └── Notification.js    # Notification schema
│   ├── routes/
│   │   ├── auth.js            # Auth endpoints
│   │   ├── inventory.js       # CRUD + search/filter
│   │   ├── dashboard.js       # Stats & analytics
│   │   ├── activityLogs.js    # Activity log listing
│   │   └── notifications.js   # Alert management
│   ├── utils/
│   │   └── generateToken.js   # JWT helper
│   ├── uploads/               # Uploaded images
│   ├── seed.js                # Database seeder
│   ├── server.js              # Express entry point
│   └── .env                   # Environment variables
├── frontend/
│   └── src/
│       ├── api/axios.js       # API client with interceptors
│       ├── context/AuthContext.jsx
│       ├── components/
│       │   ├── Layout.jsx     # Main layout with sidebar
│       │   ├── Sidebar.jsx    # Navigation sidebar
│       │   └── ProtectedRoute.jsx
│       └── pages/
│           ├── Landing/       # Public landing page
│           ├── Auth/          # Login & Signup
│           ├── Dashboard/     # Analytics dashboard
│           ├── Inventory/     # List, Add/Edit, Detail
│           ├── ActivityLogs/  # Audit trail
│           └── Settings/      # Profile & notifications
└── package.json               # Root scripts with concurrently
```

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login with email/password |
| POST | `/api/auth/guest` | Guest login |
| GET | `/api/auth/me` | Get current user |

### Inventory
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/inventory` | List items (search, filter, paginate) |
| GET | `/api/inventory/:id` | Get single item |
| POST | `/api/inventory` | Create item (multipart/form-data) |
| PUT | `/api/inventory/:id` | Update item |
| DELETE | `/api/inventory/:id` | Delete item |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Overview statistics |
| GET | `/api/dashboard/category-stats` | Per-category breakdown |
| GET | `/api/dashboard/recent-items` | Last 5 items added |
| GET | `/api/dashboard/monthly-stats` | Monthly trends (6 months) |

### Activity Logs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/activity-logs` | List logs with filter/pagination |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | List notifications |
| PUT | `/api/notifications/read-all` | Mark all as read |
| GET | `/api/notifications/unread-count` | Unread count |

## Database Schemas

### User
- name, email, password (hashed), role (admin/staff), isGuest

### InventoryItem
- name, description, category, quantity, minStockLevel, location, condition, image, qrCode, addedBy

### ActivityLog
- user, action, itemName, details, timestamps

### Notification
- message, type, item, read, timestamps

## Environment Variables (backend/.env)

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-inventory
JWT_SECRET=smart_inventory_jwt_secret_key_2024
NODE_ENV=development
```
