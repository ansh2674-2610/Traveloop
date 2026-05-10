# TravelLoop

A full-stack travel management platform built for the Odoo Hackathon.

TravelLoop connects **travelers**, **vendors**, and **admins** on one platform to manage travel packages, bookings, invoices, and analytics.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | PostgreSQL |
| Auth | JWT (JSON Web Tokens) |
| Charts | Recharts |

---

## Project Structure

```
travelloop/
├── client/                  # React frontend
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/      # Sidebar, Common UI components
│       ├── context/         # AuthContext (JWT state)
│       ├── pages/
│       │   ├── traveler/    # Traveler dashboard pages
│       │   ├── vendor/      # Vendor dashboard pages
│       │   └── admin/       # Admin dashboard pages
│       ├── utils/           # Axios API client
│       ├── App.js           # Routes
│       └── index.js
│
└── server/                  # Express backend
    ├── config/
    │   ├── db.js            # PostgreSQL connection
    │   ├── schema.js        # Auto table creation
    │   └── seed.js          # Demo data seeder
    ├── middleware/
    │   └── auth.js          # JWT middleware
    ├── routes/
    │   ├── auth.js          # Login, Register
    │   ├── packages.js      # Travel packages CRUD
    │   ├── bookings.js      # Booking management
    │   ├── users.js         # User/profile management
    │   ├── analytics.js     # Dashboard analytics
    │   ├── invoices.js      # Invoice retrieval
    │   ├── destinations.js  # Destinations list
    │   ├── reviews.js       # Package reviews
    │   └── recommendations.js # AI recommendation logic
    └── index.js             # Server entry point
```

---

## Prerequisites

- **Node.js** v18+ — https://nodejs.org
- **PostgreSQL** v14+ — https://www.postgresql.org
- **npm** v9+

---

## Setup Instructions

### Step 1: Create PostgreSQL Database

Open pgAdmin or psql and run:
```sql
CREATE DATABASE travelloop;
```

### Step 2: Configure Server Environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/travelloop
JWT_SECRET=travelloop_secret_key_2024_hackathon
NODE_ENV=development
```

> Replace `YOUR_PASSWORD` with your PostgreSQL password.

### Step 3: Install & Start Server

```bash
cd server
npm install
npm run dev
```

The server will:
1. ✅ Connect to PostgreSQL
2. ✅ Auto-create all tables
3. ✅ Seed demo data
4. ✅ Start on http://localhost:5000

### Step 4: Install & Start Client

Open a new terminal:
```bash
cd client
npm install
npm start
```

The React app will open on http://localhost:3000

---

## Demo Login Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@travelloop.com | password123 |
| Vendor 1 | raj@vendor.com | password123 |
| Vendor 2 | priya@vendor.com | password123 |
| Traveler 1 | arjun@traveler.com | password123 |
| Traveler 2 | sneha@traveler.com | password123 |

---

## Features by Role

### Traveler
- Browse & search travel packages
- View package details with itinerary
- Book packages with date & traveler count
- View & cancel bookings
- View & print invoices
- Budget estimator tool
- Personalized package recommendations
- Leave reviews for completed trips
- Profile with travel preferences

### Vendor
- Add / edit / delete travel packages
- Toggle package availability
- View & respond to booking requests (Accept/Reject/Complete)
- Revenue summary with charts
- Manage itinerary days per package

### Admin
- Platform-wide dashboard with stats
- User management (view, delete)
- Vendor management (verify/unverify)
- All bookings management
- Revenue and booking charts
- Popular destinations analytics

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/packages | Browse all packages |
| GET | /api/packages/:id | Package details |
| GET | /api/packages/vendor/my | Vendor's own packages |
| POST | /api/packages | Create package |
| PUT | /api/packages/:id | Update package |
| DELETE | /api/packages/:id | Delete package |
| GET | /api/bookings/my | Traveler's bookings |
| GET | /api/bookings/vendor/requests | Vendor's bookings |
| GET | /api/bookings/all | Admin: all bookings |
| POST | /api/bookings | Create booking |
| PUT | /api/bookings/:id/status | Accept/Reject booking |
| PUT | /api/bookings/:id/cancel | Cancel booking |
| GET | /api/invoices/:bookingId | Get invoice |
| GET | /api/analytics/overview | Admin analytics |
| GET | /api/analytics/vendor | Vendor analytics |
| GET | /api/analytics/traveler | Traveler analytics |
| GET | /api/recommendations | AI recommendations |
| POST | /api/recommendations/estimate | Budget estimator |
| GET | /api/destinations | All destinations |
| POST | /api/reviews | Add review |

---

## Environment Variables

### Server (`server/.env`)
```env
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/travelloop
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

### Client (`client/.env`)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## Built for Odoo Hackathon

This project demonstrates:
- **Full-stack CRUD** operations
- **Role-based access control** (JWT)
- **Normalized relational database** (PostgreSQL)
- **REST API architecture**
- **Clean, responsive UI** (Tailwind CSS)
- **Simple AI feature** (rule-based recommendations)
- **Business workflows** (booking → invoice → review cycle)

---

*Made with ❤️ for the Odoo Hackathon*
"# Traveloop" 
"# Traveloop" 
