# Full Stack Notification System

A production-ready notification system built with **Node.js (Express)** for the backend and **React (Material UI)** for the frontend. The system fetches notifications from an external evaluation service, supports filtering, pagination, and priority-based sorting.

---

## Features

- Fetch notifications from external evaluation API
- Logging middleware integration (mandatory — replaces all `console.log`)
- Priority-based notification sorting (Placement > Result > Event)
- Filter notifications by type (Event, Result, Placement)
- Pagination support with configurable page size
- Top 10 priority notifications view
- Clean, responsive UI with Material UI dark theme
- Environment-based configuration (no hardcoded secrets)

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Backend     | Node.js, Express.js                 |
| Frontend    | React, Material UI (MUI)            |
| HTTP Client | Axios                               |
| Logging     | Custom middleware + External Log API |
| Bundler     | Vite                                |

---

## Folder Structure

```
2311981130/
├── .env                          # Environment variables (ACCESS_TOKEN)
├── .gitignore                    # Git ignore rules
├── README.md                     # Project documentation
├── notification_system_design.md # System design document (6 stages)
│
├── logging_middleware/           # Reusable logging module
│   ├── log.js                    # Log() function — sends logs to eval service
│   └── package.json
│
├── notification_app_be/          # Backend (Express.js API)
│   ├── server.js                 # Entry point (port 5000)
│   ├── routes/
│   │   └── notificationRoutes.js # API route definitions
│   ├── controllers/
│   │   └── notificationController.js # Request/response handling
│   ├── services/
│   │   ├── notificationService.js    # External API integration
│   │   └── priorityService.js        # Priority sorting logic
│   └── middleware/
│       └── errorHandler.js           # Global error handler
│
├── notification_app_fe/          # Frontend (React + MUI)
│   ├── index.html                # HTML entry point
│   ├── vite.config.js            # Vite configuration
│   └── src/
│       ├── main.jsx              # React entry point
│       ├── App.jsx               # Root component with MUI theme
│       ├── index.css             # Global styles (dark theme)
│       ├── api/
│       │   └── notificationApi.js    # Backend API calls
│       ├── components/
│       │   ├── Header.jsx            # App header
│       │   ├── FilterBar.jsx         # Type filters + priority toggle
│       │   ├── NotificationCard.jsx  # Individual notification card
│       │   ├── NotificationList.jsx  # Notification list with states
│       │   └── PaginationControls.jsx# Pagination navigation
│       ├── hooks/
│       │   └── useNotifications.js   # State management hook
│       └── utils/
│           └── log.js                # Frontend logging utility
│
└── screenshots/                  # Screenshots for documentation
    ├── register.png
    ├── auth.png
    ├── log.png
    ├── backend.png
    └── frontend.png
```

---

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm

### 1. Environment Setup

Create a `.env` file in the project root:

```
ACCESS_TOKEN=YOUR_ACCESS_TOKEN_HERE
```

### 2. Backend

```bash
cd notification_app_be
npm install
npm start
```

Backend runs on: **http://localhost:5000**

### 3. Frontend

```bash
cd notification_app_fe
npm install
npm start
```

Frontend runs on: **http://localhost:3000**

---

## API Endpoints

| Method | Endpoint              | Description                          |
|--------|-----------------------|--------------------------------------|
| GET    | `/notifications`      | Fetch all notifications              |
| GET    | `/notifications/top`  | Fetch top 10 priority notifications  |
| GET    | `/health`             | Health check                         |

---

## Priority Logic

Notifications are sorted by:

1. **Type Priority**: Placement (highest) → Result → Event (lowest)
2. **Timestamp**: Latest first within the same type

Returns the **top 10** notifications.

---

## Screenshots

### Register API

![Register](./screenshots/register.png)

### Auth API

![Auth](./screenshots/auth.png)

### Logging Middleware

![Log](./screenshots/log.png)

### Backend API Response

![Backend](./screenshots/backend.png)

### Frontend UI

![Frontend](./screenshots/frontend.png)

---

## Important Notes

- **Logging Middleware**: All logging is done through the custom `Log()` function. `console.log` is **not used anywhere** in the project. Every log entry is sent to the external evaluation service API.

- **Token Security**: The access token is stored securely in the `.env` file and loaded via `dotenv`. No tokens are hardcoded in the source code.

- **Authorization**: All API calls to the external evaluation service include the `Authorization: Bearer <token>` header.

- **Error Handling**: The backend includes a global error handler middleware. All errors are logged and returned in a standardized JSON format.

---

## Author

**Ashok Kumar Mishra**
Roll No: 2311981130
Chitkara University
