# 🧺 LaundryMate – MVP

LaundryMate is a modern web application that connects customers to nearby laundry shops. It allows users to find, book, and review laundry services while enabling shop owners to manage their orders, pricing, and reports efficiently.

---

## 🚀 Tech Stack

| Tool | Purpose | Description |
|------|----------|-------------|
| **Next.js 13** | Frontend & Backend | Full-stack React framework for pages, APIs, and server actions |
| **Prisma ORM** | Database ORM | Type-safe ORM for PostgreSQL database management |
| **PostgreSQL** | Database | Stores all data including shops, users, bookings, and reviews |
| **Clerk** | Authentication | Handles user sign-in, sign-up, and secure session management |
| **React Query (TanStack)** | Data fetching | Handles caching, background refetching, and server state management |
| **TailwindCSS + ShadCN/UI + Radix UI** | Styling | Utility-first CSS and accessible UI components |
| **Pusher** | Real-time updates | Sends instant notifications for bookings, reviews, and shop updates |
| **Framer Motion** | Animations | Adds smooth transitions and microinteractions |
| **Leaflet + React-Leaflet** | Map Integration | Displays shop locations and supports distance-based searches |
| **jsPDF + jsPDF-Autotable** | PDF Generation | Creates PDF reports with optional shop logo and order summaries |

---

## ⚙️ Installation

### 1️⃣ Clone the Repository
```bash
git clone git@gitlab.com:adamkmuy/laundry-mate.git
cd laundrymate/apps/web
```

### 2️⃣ Install Dependencies
```bash
npm install
```

### 3️⃣ Setup Environment Variables
Create a `.env` file in the project root and include:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/laundrymate"
DIRECT_URL="postgresql://user:password@localhost:5432/laundrymate"

NEXT_PUBLIC_PUSHER_KEY="your_pusher_key"
PUSHER_SECRET="your_pusher_secret"
PUSHER_APP_ID="your_pusher_app_id"
PUSHER_CLUSTER="your_pusher_cluster"

CLERK_PUBLISHABLE_KEY="your_clerk_publishable_key"
CLERK_SECRET_KEY="your_clerk_secret_key"

NEXTAUTH_SECRET="some-random-secret"
```

### 4️⃣ Setup Prisma
Generate the Prisma client and sync your database:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

---

### 5️⃣ Run the Application
Start the local development server:
```bash
npm run dev
```

Then open:  
👉 **http://localhost:3000**

---

## 🧩 Core Features

### 👕 Shop Listings
Browse nearby laundry shops with service menus, prices, and distance indicators.

### 🧾 Booking System
Create, track, and manage laundry orders with transparent status updates.

### 📦 Shop Admin Dashboard
Manage your laundry shop’s services, pricing, and order statuses.

### ⭐ Customer Reviews
Only verified customers (with completed bookings) can post reviews.

### 🔔 Real-Time Notifications (via Pusher)
Shop owners and customers receive instant updates when:
- A new booking is placed  
- Booking status changes  
- A review is posted  

### 🧭 Map Integration
Uses **Leaflet** to display shop locations and calculate distances from users.

### 🧠 Authentication (via Clerk)
Secure authentication flow with:
- Email and password sign-in  
- User sessions and roles (Customer / Shop Owner)

### 🧾 PDF Reports
Generates downloadable PDF summaries of bookings and reviews using **jsPDF**.  
Optionally includes the shop’s logo in the report header.

---

## 🧱 Folder Structure

```
📦 src
 ┣ 📂app
 ┃ ┣ 📂api              # Backend API routes
 ┃ ┣ 📂(dashboard)      # Authenticated shop owner dashboard
 ┃ ┣ 📂(customer)       # Customer booking and review pages
 ┃ ┗ 📜layout.tsx
 ┣ 📂components         # Shared React components
 ┣ 📂lib                # Utility functions (Prisma, Pusher, etc.)
 ┣ 📂hooks              # React Query + custom hooks
 ┣ 📂styles             # Global CSS and Tailwind setup
 ┗ 📂types              # Shared TypeScript types
```

---

## 👨‍💻 Author
**NGARAN DIDI**  

📧 [your.email@example.com]  

---

## 🪪 License
This project is licensed under the **MIT License**.

---

## 🏁 Summary
LaundryMate MVP demonstrates a modern, scalable, and modular architecture for managing laundry services online. Built using cutting-edge web technologies, it provides a foundation for a fully production-ready SaaS platform.
