# LuxeSalon - Full-Stack Salon Booking Platform

A modern, high-performance, full-stack Salon & Spa Booking Platform built with **Node.js, Express, SQLite/PostgreSQL, React (Vite), Tailwind CSS, and React Native (Expo)**.

---

## ✨ Features & Architecture

### 1. Customer Experience (Web & Mobile)
- **Search & Discover**: Find verified salons by City (Chennai, Coimbatore, Bangalore, Madurai, etc.) and category (Haircut, Spa & Massage, Hydra-Facial, Keratin, Beard Grooming, Nails).
- **Stylist Profiles**: View stylist certifications, ratings, and experience.
- **Dynamic Slot Availability**: 15/30-minute interval slots calculated dynamically based on stylist working shifts, salon operating hours, and service duration.
- **Atomic Booking Flow**: Pay at Salon / Pay Online options with instant ticket receipt.
- **My Bookings**: View upcoming appointments, status badges (`CONFIRMED`, `COMPLETED`, `CANCELLED`), and cancel appointments with 1 click.

### 2. Salon Owner Portal
- **Dashboard & KPIs**: Real-time revenue tracking, today's appointments count, active stylists roster, and treatment catalog.
- **Appointment Management**: Live appointment list with one-click status transitions (`Complete`, `Cancel`, `No-Show`).
- **Services & Pricing Manager**: Add, edit, or delete treatments with custom duration (e.g. 45 mins) and price (₹ INR).
- **Stylist Roster & Working Shifts**: Configure start/end working hours to automate slot generation and assign specialized services.
- **Salon Profile Settings**: Update business address, operating hours, phone, and photos.

### 3. Platform Admin Dashboard
- **Platform Analytics**: Gross Merchandise Value (GMV), Total Bookings count, Registered Customers, Active Stylists.
- **City Revenue Breakdown**: View revenue metrics across Chennai, Coimbatore, Bangalore.
- **Salon Verification Queue**: Approve, Activate, or Suspend partner salons.
- **User Management**: View all customer and salon owner accounts.

### 4. 🛡️ Concurrency & Double-Booking Prevention Engine
- Prevents race conditions when two customers attempt to reserve the exact same stylist and time slot at the exact same moment.
- Uses **Atomic Database Transactions** (`BEGIN IMMEDIATE` / `EXCLUSIVE` transactions with rollback on collision).
- Overlap collision formula: `(new_start < existing_end) AND (new_end > existing_start)`.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+)
- npm

### 1. Start the Backend API Server
```bash
cd backend
npm install
npm start
```
- Server starts on `http://localhost:5000`
- Database automatically initializes with SQLite WAL mode and seeds sample demo data.

### 2. Start the Frontend React Web App
```bash
cd frontend
npm install
npm run dev
```
- Web app starts on `http://localhost:3000`

---

## 🔑 Demo Accounts (Pre-seeded for instant testing)

| Role | Email | Password | Features |
|---|---|---|---|
| **Customer** | `customer@demo.com` | `customer123` | Book slots, view my appointments, cancel |
| **Salon Owner** | `karthik@luxevelvet.com` | `owner123` | Manage Luxe Velvet Salon, services, stylists, bookings |
| **Platform Admin** | `admin@salonplatform.com` | `admin123` | Platform revenue stats, salon approvals, user control |

> **Tip:** You can also use the **"Demo Switcher"** button in the top navbar or login page to switch roles instantly with 1 click!

---

## 🧪 Double-Booking Concurrency Verification Test

Run the automated concurrency collision test to simulate 2 simultaneous requests hitting the same stylist slot:
```bash
cd backend
node test_concurrency.js
```
Expected output:
```
Request 1 Result: 201 SUCCESS (Booking Created: BK-XXXXXX-XXXX)
Request 2 Result: 409 DOUBLE_BOOKING_CONFLICT: This time slot was just taken by another customer.
✅ DOUBLE-BOOKING PREVENTION TEST PASSED: Exactly 1 reservation succeeded!
```
