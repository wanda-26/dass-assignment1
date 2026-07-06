# Felicity — Event Management Platform

A full-stack event management web application built with the **MERN stack** (MongoDB, Express, React, Node.js). The platform enables institutes to manage events end-to-end — from creation and discovery to registration, ticketing, and merchandise sales.

## Features

### Role-Based Access

- **Participants** — Browse and register for events, follow clubs/organizers, view tickets with QR codes, and manage their profile.
- **Organizers** — Create and manage events (Normal & Merchandise types), track registrations, configure custom registration forms, and monitor ongoing events.
- **Admins** — Oversee the platform via a dedicated dashboard, manage clubs/organizers, and handle password-reset requests.

### Event Management

- Support for **Normal** and **Merchandise** event types.
- Full event lifecycle: **Draft → Published → Ongoing → Closed**.
- Configurable eligibility rules (IIIT / Non-IIIT / All), registration limits, deadlines, fees, and tags.
- Custom registration form builder with text, number, dropdown, and checkbox fields.
- Merchandise events with per-item stock tracking and purchase limits.

### Ticketing & Notifications

- Automatic **QR-code ticket generation** upon registration.
- Email confirmations with ticket attachment via **SendGrid**.

### Club & Organizer Discovery

- Participants can browse organizers/clubs, view their details, and follow them.

### Authentication & Security

- JWT-based authentication with bcrypt password hashing.
- Protected routes with role-based authorization.
- Admin-managed password reset request workflow.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS, Axios, Lucide Icons |
| Backend | Node.js, Express 5, Mongoose (MongoDB) |
| Services | SendGrid (email), qrcode (ticket generation) |
| Auth | JSON Web Tokens (JWT), bcryptjs |
