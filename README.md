# Banquet Booking & Management System

A web app for managing banquet hall reservations. Customers can browse halls, request a booking, and track its status. Banquet staff can confirm reservations, schedule events, record payments and refunds, and print invoices from the admin dashboard.

## Features

- **Customer website:** Browse halls and facilities, submit booking requests, check booking status by reference, and send inquiries or feedback.
- **Admin dashboard:** Review pending bookings, confirm or cancel reservations, manage halls and customers, view the event calendar, and respond to messages through the Customer Inbox.
- **Payments and reporting:** Record payments and refunds, track outstanding balances, print invoices, and review expenses and reports.

A refund reduces the net amount paid and recalculates the balance. For example, recording a PKR 25,000 refund on a fully paid PKR 150,000 booking changes the amount paid to PKR 125,000 and the remaining balance to PKR 25,000.

## Tech stack

The frontend uses React, Vite, Material UI, FullCalendar, and Recharts. It connects to a separate Express API backed by MongoDB. The API handles bookings, admin sessions, contact messages, and feedback.

## Run locally

1. In the separate backend project, configure `MONGODB_URI` in `.env` and run `npm run dev`. The API defaults to port **5000**. Provision an admin account with `npm run admin:create` in the backend project.
2. In this frontend repo, run:

   ```bash
   npm ci
   npm run dev
   ```

3. Open the URL Vite prints. Set the backend's `FRONTEND_ORIGIN` to that exact origin. Vite forwards requests under `/api` to Express. If the API runs at a different address, set `BANQUET_API_TARGET` in this repo's `.env.local` and restart Vite:

   ```dotenv
   BANQUET_API_TARGET=http://127.0.0.1:5001
   ```

4. Sign in at `/admin/login` and add an active hall in **Hall Management** if the database is empty. In a separate browser session, submit a request at `/booking`, then check **Pending Bookings** in the admin dashboard. Use **Refresh** to load it immediately.

## Build and serve

Run `npm run build` and then `npm start`, or serve the build with a web server that forwards `/api` to Express. Set the backend's allowed origin to the deployed website's origin and enable secure cookies when serving over HTTPS.

## Import older records

In admin **Settings**, use **Export Old Browser Data** and pass the export to the backend's legacy importer. The importer also accepts the previous SQLite inbox file.

### Entry points
- `/` - public system overview for customers and administrators; no API calls.
- `/customer` - existing guest-facing banquet website with halls, availability, booking requests and reviews.
- `/admin/login` - administrator sign-in and password recovery. Admin dashboard pages remain protected.
