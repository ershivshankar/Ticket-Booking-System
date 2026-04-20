# 🎟️ CampusTix – IT Department Event Ticket Booking System

_A modern, full-stack event ticketing platform designed for college IT department events, offering seamless booking, payment simulation, and user authentication using React, Node.js, and Neon PostgreSQL._

---

## 📌 Table of Contents
- <a href="#overview">Overview</a>
- <a href="#business-problem">Business Problem</a>
- <a href="#core-features">Core Features</a>
- <a href="#tools--technologies">Tools & Technologies</a>
- <a href="#project-structure">Project Structure</a>
- <a href="#database-architecture">Database Architecture</a>
- <a href="#api--backend-design">API & Backend Design</a>
- <a href="#user-interface">User Interface</a>
- <a href="#how-to-run-this-project">How to Run This Project</a>
- <a href="#future-scope">Future Scope</a>
- <a href="#author--contact">Author & Contact</a>

---
<h2><a class="anchor" id="overview"></a>Overview</h2>

CampusTix is a complete full-stack event ticket booking system built specifically for college IT department events. The platform allows students to browse upcoming events, view event details (start time, end time, remaining slots), book tickets, and complete payments — all behind a secure login system. It is built using **React (Vite)** for an interactive frontend, **Node.js/Express** for robust backend API services, and **Prisma ORM with Neon PostgreSQL** for secure, serverless database management.

---
<h2><a class="anchor" id="business-problem"></a>Business Problem</h2>

College event management suffers from manual, paper-based ticket processes that are error-prone and time-consuming. This project aims to:
- Provide a digital platform for students to discover and book IT department event tickets.
- Implement a secure login system so only registered students can book tickets.
- Display real-time slot availability with visual progress bars.
- Handle end-to-end booking and payment workflows with robust validation and database persistence.

---
<h2><a class="anchor" id="core-features"></a>Core Features</h2>

- **Secure Authentication:** Register & Login system with bcrypt password hashing — booking pages are accessible only after login.
- **Multi-Event Dashboard:** A responsive grid showcasing all upcoming IT department events with category filters, emoji banners, slot progress bars, and ticket prices.
- **Event Detail Modal:** Clicking any event opens a modal displaying start date/time, end date/time, event duration, venue, remaining slots, and a Book Now button.
- **Booking Form:** Collects attendee details — Full Name, Email, Department (dropdown), Phone Number, and Number of Tickets — with full client and server-side validation.
- **Payment Page:** Three payment method tabs — UPI (with ID validation), Card (with live card preview), Net Banking — simulating a real payment gateway.
- **Booking Confirmation Ticket:** A styled digital ticket displays Booking ID, attendee info, event date/time, amount paid, and payment status after successful payment.
- **Real-time Slot Deduction:** Available tickets are atomically decremented in the database upon booking confirmation.

---

<h2><a class="anchor" id="tools--technologies"></a>Tools & Technologies</h2>

- **Frontend:** React.js (Vite), Vanilla CSS (Glassmorphism Design), Inter Google Font, Axios
- **Backend:** Node.js, Express.js, bcryptjs
- **Database & ORM:** PostgreSQL (Neon DB – Serverless), Prisma ORM
- **State Management:** React `useState` / `useEffect` with localStorage for session persistence

---
<h2><a class="anchor" id="project-structure"></a>Project Structure</h2>

```text
Rev 2 project/
│
├── frontend/                        # React (Vite) Application
│   ├── src/
│   │   ├── pages/                   # Page Components
│   │   │   ├── LoginPage.jsx        # Login screen
│   │   │   ├── RegisterPage.jsx     # Registration screen
│   │   │   ├── Dashboard.jsx        # Event listing grid with filters
│   │   │   ├── BookingPage.jsx      # Attendee details & order summary
│   │   │   ├── PaymentPage.jsx      # UPI / Card / Net Banking payment
│   │   │   ├── SuccessPage.jsx      # Booking confirmation ticket
│   │   │   └── PageStyles.css       # Unified styles for all pages
│   │   ├── components/
│   │   │   └── EventModal.jsx       # Event details popup modal
│   │   ├── services/
│   │   │   └── api.js               # Axios API calls (auth, events, bookings)
│   │   ├── App.jsx                  # State-based router & auth guard
│   │   └── index.css                # Global CSS variables & base styles
│   └── package.json
│
├── backend/                         # Node.js Express API
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js    # Register & Login logic
│   │   │   ├── eventController.js   # Event CRUD + multi-event seeding
│   │   │   └── bookingController.js # Booking creation + payment update
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── eventRoutes.js
│   │   │   └── bookingRoutes.js
│   │   └── server.js                # Express app entry point
│   ├── prisma/
│   │   └── schema.prisma            # User, Event, Booking models
│   └── package.json
│
└── README.md
```

---
<h2><a class="anchor" id="database-architecture"></a>Database Architecture</h2>

**Relational Mapping handled by Prisma with Neon PostgreSQL:**

- **User Table:** Stores hashed passwords, name, email, and links to bookings.
- **Event Table:** Stores event name, department, startDate, endDate, venue, ticketPrice, totalTickets, availableTickets, description, category, and imageEmoji.
- **Booking Table:** Tracks attendee info (userName, email, department, phone), ticketsBooked, totalAmount, paymentStatus, and references both Event and User via Foreign Keys.

**Key Constraint:** Ticket deduction and booking creation are handled in a **Prisma `$transaction`** to ensure atomicity — no double-booking can occur.

---
<h2><a class="anchor" id="api--backend-design"></a>API & Backend Design</h2>

**Authentication Endpoints:**
- `POST /api/auth/register` – Registers a new user with bcrypt-hashed password.
- `POST /api/auth/login` – Validates credentials and returns user session data.

**Event Endpoints:**
- `GET /api/events` – Returns all upcoming events ordered by start date.
- `GET /api/events/:id` – Returns a single event by ID.

**Booking Endpoints:**
- `POST /api/bookings` – Creates a booking and atomically deducts available tickets.
- `PATCH /api/bookings/:id/pay` – Marks a booking's paymentStatus as `"paid"`.
- `GET /api/bookings` – Returns all bookings with event details.

---
<h2><a class="anchor" id="user-interface"></a>User Interface</h2>

- **Design System:** Full glassmorphism dark theme with animated blob backgrounds, smooth card hover effects, and gradient text.
- **Event Grid:** Responsive auto-fill grid with category filter chips, emoji banners, slot progress bars, and live availability badges.
- **Event Modal:** Clean popup with start/end time, duration calculation, venue, remaining slots bar, and real-time booking progress.
- **Booking Flow:** Two-column layout — attendee form on left, live order summary on right — with a `+/-` ticket counter.
- **Payment Page:** Tabbed interface (UPI / Card / Net Banking) with a live card preview that updates as the user types.
- **Success Ticket:** Styled digital ticket with dashed divider, booking ID, all attendee details, and a green PAID status badge.

---
<h2><a class="anchor" id="how-to-run-this-project"></a>How to Run This Project</h2>

### Prerequisites
- Node.js v18+
- A Neon PostgreSQL database (free tier at [neon.tech](https://neon.tech))

### 1. Clone the Repository
```bash
git clone https://github.com/ershivshankar/Ticket-Booking-System.git
cd Ticket-Booking-System
```

### 2. Run the Backend
Open a terminal and navigate to the backend folder:
```bash
cd backend
npm install
```

Create a `.env` file in `/backend` with your Neon DB connection string:
```env
DATABASE_URL="postgresql://your_user:your_password@your_host/neondb?sslmode=require"
PORT=5000
```

Run Prisma migrations and start the server:
```bash
npx prisma migrate dev --name init
npm start
```

The backend will start at `http://localhost:5000` and auto-seed 6 IT Department events.

### 3. Run the Frontend
Open a **second terminal** and navigate to the frontend folder:
```bash
cd frontend
npm install
npm run dev
```

### 4. Access the Application
Open your browser and go to: `http://localhost:5173`

> **Note:** Register a new account first, then log in to access the event dashboard and booking system.

---
<h2><a class="anchor" id="future-scope"></a>Future Scope</h2>

- Integrate a live payment gateway (Razorpay / Stripe) for real transactions.
- Add an Admin Dashboard to create, edit, and delete events dynamically.
- Implement email confirmation using Nodemailer after successful booking.
- Add QR code generation for digital event entry passes.
- Deploy frontend on Vercel and backend on Railway/Render for public access.

---
<h2><a class="anchor" id="author--contact"></a>Author & Contact</h2>

**SHIV SHANKAR YADAV**  
Full Stack Developer  
📧 Email: shivshankaryadav02@gmail.com  
🔗 [LinkedIn](https://www.linkedin.com/in/shiv/)  
🔗 [GitHub](https://github.com/ershivshankar)
