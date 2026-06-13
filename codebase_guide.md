# FolksFood Codebase Architecture Guide

Welcome to the **FolksFood** codebase guide! This document explains the architecture of the application, the role of each file, and how the components connect to form a full-stack student cafe discovery platform.

---

## 1. Project Directory Structure Overview

The project is structured as a full-stack monorepo with the React frontend in the root folder and the Node/Express backend in the `/backend` subfolder:

```text
folksfood/
├── backend/                  # Node.js/Express Backend
│   ├── db/                   # Database Pool Setup, SQL Schema, Init/Seeding
│   ├── middleware/           # Authentication Verification Middleware
│   ├── routes/               # API Router Handlers (Auth, Cafes, Reviews, etc.)
│   ├── index.js              # Express App Entry Point
│   └── package.json          # Backend Dependencies & Scripts
│
├── src/                      # React/Vite/TypeScript Frontend
│   ├── assets/               # Static images/icons
│   ├── components/           # UI Components (Navbar, Cards, Modals)
│   ├── context/              # Global State (AuthContext)
│   ├── data/                 # Static fallback or mock data
│   ├── services/             # API connection client (Fetch calls)
│   ├── types/                # TypeScript interfaces/types definitions
│   ├── App.tsx               # Main Application Layout & Controller
│   ├── main.jsx              # Vite Entry Mount point
│   └── index.css             # Tailwind / Global CSS Styles
│
├── package.json              # Frontend Dependencies & Scripts
└── tailwind.config.js        # Tailwind CSS Configuration
```

---

## 2. Frontend Architecture (React + Vite + TypeScript)

### Global State & API Communication
* **`src/context/AuthContext.tsx`**: Manages the logged-in student's state. It stores the JWT token in `localStorage`, decodes user details, and provides login, registration, and logout functions globally.
* **`src/services/api.ts`**: The core API communication layer. It exports a structured `api` object (containing `api.auth`, `api.cafes`, `api.reviews`, `api.users`, and `api.savedCafes`) that runs standard HTTP `fetch` requests with appropriate JWT authorization headers.

### Core Views & Components
* **`src/App.tsx`**: The main page shell. It manages search terms, filter states (category, budget, distance, sorting), and coordinates between the interactive map, the list of cafe cards, and active modals.
* **`src/components/`**:
  * **`Navbar.tsx`**: Navigation header containing the platform logo, search input, "Add Cafe" button, and user dropdown.
  * **`Hero.tsx`**: Large visual banner with quick filter categories (Tea, Coffee, Burgers, etc.).
  * **`Map.tsx`**: Integrated map component using **Leaflet**. Displays interactive pins for cafes and centers around selected locations.
  * **`CafeCard.tsx`**: Renders cards in the main grid showing images, ratings, budget ratings, distance, and quick bookmark buttons.
  * **`CafeDetails.tsx`**: Detailed view containing full description, contact info, review list, rating histograms, and the review submit form.
  * **`AuthModal.tsx`**: Simple pop-up for Student Signup/Login, including Google Sign-In support.
  * **`AddCafeModal.tsx`**: Multi-step form for submitting a new cafe with coordinates, address, tags, and photos.
  * **`UserProfileModal.tsx`**: Dashboard displaying user's submitted cafes, reviews, saved spots, and profile editors.
  * **`BudgetAssistant.tsx`**: Widget designed to help students discover spots within custom budget constraints.

---

## 3. Backend Architecture (Node.js + Express + PostgreSQL)

The backend is a REST API powered by Express that queries a PostgreSQL database.

* **`backend/index.js`**: Initializes the Express app, attaches security headers via `helmet`, enables `cors` (allowing requests from your frontend), handles rate-limiting, and mounts the API routes.
* **`backend/db/`**:
  * **`index.js`**: Configures the PostgreSQL connection pool using pg. Automatically enables production SSL parameters for database providers like Supabase/Neon.
  * **`schema.sql`**: The SQL schema setting up relational tables (`users`, `cafes`, `cafe_images`, `reviews`, `saved_cafes`).
  * **`init.js`**: Schema execution and seed script creating default cafes, mock student reviews, and test accounts.
* **`backend/middleware/auth.js`**: Validates JWTs sent in the `Authorization: Bearer <token>` header, attaching user IDs to authenticated requests.
* **`backend/routes/`**:
  * **`auth.js`**: Endpoints for signing up, signing in, Google OAuth validation, and token verification.
  * **`cafes.js`**: Handles listing cafes (incorporating database-level search, pagination, and distance calculations), adding new cafes, and cafe approval.
  * **`reviews.js`**: Creates, edits, and deletes user reviews, updating the target cafe's average rating scores.
  * **`savedCafes.js`**: Bookmarking endpoints allowing students to save or unsave spots.
  * **`users.js`**: Retrieves specific stats (e.g. contribution count) and listing bookmarks.
  * **`search.js`**: Handles query suggestions for autocomplete.

---

## 4. End-to-End Data Flow

The diagram below outlines how user actions on the frontend flow to the database:

```mermaid
sequenceDiagram
    autonumber
    actor User as Student Browser
    participant FE as Frontend UI (App.tsx)
    participant API as API Client (api.ts)
    participant BE as Express API Router
    participant DB as PostgreSQL Database

    User->>FE: Applies Category Filter (e.g., Cafe)
    FE->>API: api.cafes.getAll({ category: 'Cafe' })
    API->>BE: GET /api/cafes?category=Cafe (JWT in Headers)
    BE->>DB: SELECT * FROM cafes WHERE category = 'Cafe'...
    DB-->>BE: Returns matching cafe rows
    BE-->>API: Returns JSON data
    API-->>FE: Resolves promise with data
    FE->>User: Re-renders Map pins and Cafe Grid
```

---

## 5. Summary Matrix: Who talks to whom?

| Frontend Action | API Client Method | Express Route | Database Table(s) Accessed |
|---|---|---|---|
| Opening the App | `api.cafes.getAll(...)` | `GET /api/cafes` | `cafes`, `reviews` |
| Submitting a Review | `api.reviews.create(...)` | `POST /api/reviews` | `reviews`, `cafes` (updates stats) |
| Bookmarking a spot | `api.savedCafes.save(...)` | `POST /api/saved-cafes` | `saved_cafes` |
| Updating Profile | `api.users.updateProfile(...)` | `PUT /api/users/profile` | `users` |
| Submitting a Cafe | `api.cafes.create(...)` | `POST /api/cafes` | `cafes`, `cafe_images` |
