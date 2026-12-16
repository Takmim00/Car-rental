# Carola — Full-Stack Car Rental Platform (Next.js + TypeScript)

## Overview
**Carola** is a full-stack car rental platform built with **Next.js (App Router)**, **TypeScript**, **MongoDB**, **Firebase Authentication**, and **Tailwind CSS**. Both the frontend UI and backend REST API routes live together in a single Next.js TypeScript project.

> **Previous Version:** The legacy Vite + React JS client code is preserved on the `legacy-react-vite` branch.

## Tech Stack
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS + DaisyUI
- **Backend API:** Next.js Route Handlers (`src/app/api/**`)
- **Database:** MongoDB (`mongodb` Node.js driver)
- **Authentication:** Firebase Auth + HTTP-only JWT cookies (`jsonwebtoken`)
- **Media Uploads:** Cloudinary (`react-dropzone`)
- **Data Visualization:** Chart.js (`react-chartjs-2`)

## Features
- Browse, search, sort (by date or daily price), and switch between Grid & List views for available cars
- User authentication (Email/Password + Google Sign-In) with HTTP-only JWT cookie protection
- Add new cars with drag-and-drop Cloudinary image uploads
- Manage listed cars (update car details, delete cars, sort listings)
- Book cars, view bookings, modify booking date ranges, cancel bookings, and view price analytics charts
- Responsive design with desktop navbar and mobile bottom navigation bar

## API Routes
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/jwt` | Issue HTTP-only JWT auth cookie |
| `GET` | `/api/logout` | Clear JWT auth cookie |
| `GET` | `/api/cars` | List cars with search & sorting |
| `GET` | `/api/cars/limit` | Latest 6 cars for homepage |
| `GET` / `DELETE` | `/api/cars/[id]` | Fetch or delete a car by ID |
| `GET` | `/api/car/[id]` | Fetch single car details |
| `POST` | `/api/add-car` | Create a new car listing |
| `GET` | `/api/myCars` | Fetch cars listed by a specific user |
| `PUT` | `/api/updateCars/[id]` | Update car details |
| `POST` | `/api/addBooking` | Book a car and increment `bookingCount` |
| `GET` | `/api/books/[email]` | Fetch authenticated user's bookings (JWT-protected) |
| `PATCH` | `/api/books/[id]` | Cancel a booking |
| `PATCH` | `/api/books/dates/[id]` | Modify booking dates and confirm |

## Setup & Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Takmim00/Car-rental-client.git
   cd Car-rental-client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env.local` and fill in your Firebase, Cloudinary, MongoDB, and JWT credentials.
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   npm start
   ```
