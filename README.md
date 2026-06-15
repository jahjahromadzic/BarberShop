# Barber Shop Management System

Production-oriented multi-tenant Barber Shop Management System built with ASP.NET Core Web API, Entity Framework Core, PostgreSQL, React, TypeScript and Vite.

The platform allows multiple barber shops to operate on the same application instance while maintaining strict tenant isolation, ownership boundaries and secure access control.

---

# Overview

Barber Shop Management System is a SaaS-ready solution designed for barber shops, beauty salons and appointment-based businesses.

The system provides:

* Online appointment booking
* Client management
* Employee management
* Owner management
* Reviews and ratings
* Inventory management
* Notification system
* Time off approval workflow
* Multi-tenant architecture
* Secure authentication and authorization

---

# Technology Stack

## Backend

* ASP.NET Core Web API
* Entity Framework Core
* PostgreSQL
* JWT Authentication
* Refresh Tokens
* MailKit
* MimeKit
* Swagger/OpenAPI

## Frontend

* React
* TypeScript
* Vite
* Tailwind CSS

## Infrastructure

* Docker
* PostgreSQL
* Git
* GitHub

---

# Multi-Tenant SaaS Architecture

The application is designed as a multi-tenant SaaS platform.

Multiple barber shops can operate on the same backend and database while remaining fully isolated.

Each shop has its own:

* Employees
* Services
* Service Categories
* Appointments
* Reviews
* Inventory
* Notifications
* Working Hours
* Time Off Requests

Tenant isolation is enforced across all modules.

---

# Authentication & Authorization

## Authentication

Features:

* JWT Authentication
* Refresh Tokens
* Refresh Token Rotation
* User Registration
* User Login
* User Logout
* Current User Endpoint
* Forgot Password
* Reset Password
* Change Password

## Authorization

Role-Based Authorization with support for:

* CLIENT
* EMPLOYEE
* OWNER

---

# Security Features

Implemented security mechanisms:

* JWT Bearer Authentication
* Refresh Token Rotation
* Refresh Token Revocation
* Password Reset Tokens
* Password Reset Email Flow
* Progressive Account Lockout
* Built-in Rate Limiting
* Security Audit Logging
* Ownership Validation
* Tenant Isolation
* Centralized Exception Handling

---

# Appointment Management

## Appointment Statuses

* PENDING
* CONFIRMED
* COMPLETED
* CANCELLED
* NO_SHOW

## Status Flow

PENDING

* CONFIRMED
* CANCELLED

CONFIRMED

* COMPLETED
* CANCELLED
* NO_SHOW

## Features

* Appointment Booking
* Available Slots Calculation
* Appointment Search
* Appointment Details
* Status Management
* Cancellation Rules
* Employee Assignment
* Snapshot Pricing
* Snapshot Duration
* Booking Spam Protection
* Tenant Isolation

---

# Client Portal

## Dashboard

* Next Appointment
* Popular Services
* Notification Summary

## Appointments

* Upcoming Appointments
* Completed Appointments
* Cancelled Appointments

## Reviews

* My Reviews
* Pending Reviews

## Favorites

* Add Favorite Service
* Remove Favorite Service
* List Favorite Services

## Profile

* Update Profile
* Change Password

---

# Public Shop API

Public endpoints allow customers to browse shop information before authentication.

Available features:

* Shop Information
* Service Categories
* Services
* Employees
* Popular Services
* Available Appointment Slots

Public API supports explicit shop context for multi-tenant frontends.

---

# Employee Portal

## Dashboard

* Today's Appointments
* Schedule Summary
* Assigned Appointments
* Time Off Summary

## Appointment Management

Employees can:

* View their appointments
* Confirm appointments
* Complete appointments
* Mark appointments as NO_SHOW
* Cancel appointments

Employees cannot:

* Access appointments belonging to other employees
* Modify appointments assigned to another employee

## Time Off Requests

Employees can:

* Create Requests
* View Their Requests

Statuses:

* PENDING
* APPROVED
* REJECTED

---

# Owner Portal

## Dashboard

* Today's Appointments
* Employee Summary
* Revenue Overview
* Low Stock Overview
* Review Overview

## Management

Owners can manage:

* Employees
* Services
* Service Categories
* Working Hours
* Time Off Requests
* Inventory
* Reviews
* Shop Settings

## Analytics

* Occupancy Rate
* Returning Client Rate
* Most Popular Service
* Revenue Overview

---

# Time Off Approval Workflow

Production-ready request and approval workflow.

Employee:

Create Request

↓

PENDING

Owner:

PENDING

* APPROVED
* REJECTED

Rules:

* Only APPROVED requests block bookings
* PENDING requests do not block bookings
* APPROVED and REJECTED are terminal states

Audit fields:

* ReviewedByUserId
* ReviewedAt
* ReviewNote

---

# Reviews

Rules:

* One review per appointment
* Rating range 1–5
* Comment length up to 1000 characters
* Reviews allowed only for COMPLETED appointments

---

# Inventory Management

Owner-only module.

Features:

* Inventory CRUD
* Low Stock Monitoring
* Unique Item Name Per Shop

---

# Notification System

## In-App Notifications

### Client

* Appointment Booked
* Appointment Confirmed
* Appointment Cancelled
* Appointment Completed
* Appointment No Show

### Employee

* Appointment Booked
* Appointment Cancelled

### Owner

* Appointment Booked
* Appointment Cancelled

## Email Notifications

Implemented using:

* MailKit
* MimeKit
* SMTP

Emails are sent for:

* Password Reset
* Appointment Booking
* Appointment Confirmation
* Appointment Cancellation

The email subsystem is designed as a best-effort service and never blocks business operations.

---

# Frontend Features

## Landing Page

Modern responsive landing page for public visitors.

## Authentication

* Login
* Registration
* Forgot Password
* Reset Password

## Dashboards

### Client Dashboard

* Upcoming appointments
* Booking management
* Favorites
* Reviews

### Employee Dashboard

* Assigned appointments
* Schedule management
* Time off requests

### Owner Dashboard

* Business overview
* Employee management
* Service management
* Inventory overview
* Analytics

## Appointment Booking

* Service selection
* Employee selection
* Available slots
* Booking confirmation

## Reviews & Ratings

Clients can leave reviews after completed appointments.

---

# Frontend Project Structure

src/

├── api/

├── assets/

├── components/

├── features/

├── hooks/

├── pages/

├── routes/

├── types/

└── utils/

---

# Architecture

The application uses a generic service architecture designed for scalability and maintainability.

## Generic Components

* BaseSearchObject
* PagedResult
* IBaseService
* IBaseCRUDService
* BaseService
* BaseCRUDService
* BaseController
* BaseCRUDController

## Design Patterns

### Template Method Pattern

Used in:

* BaseService
* BaseCRUDService

### Facade Pattern

Used in:

* AppointmentBookingFacade

### Strategy Pattern

Used in:

* Notification Delivery

### Factory Pattern

Used in:

* Notification Creation

---

# Health Checks

Endpoint:

GET /health

Checks:

* API Health
* PostgreSQL Connectivity

---

# API Documentation

Swagger/OpenAPI available in Development mode.

Features:

* JWT Bearer Integration
* Interactive API Testing
* Authorize Button Support

---

# Configuration

Environment-specific configuration:

* appsettings.json
* appsettings.Development.json
* appsettings.Production.json

Sensitive values should be provided through environment variables.

Examples:

* ConnectionStrings__DefaultConnection
* Jwt__Key
* EmailSettings__Host
* EmailSettings__Username
* EmailSettings__Password

---

# Running Locally

## Requirements

Backend:

* .NET SDK
* PostgreSQL
* Docker (optional)

Frontend:

* Node.js
* npm

## Backend

Apply migrations:

dotnet ef database update

Run API:

dotnet run

Swagger:

[https://localhost:{PORT}/swagger](https://localhost:{PORT}/swagger)

Health Check:

[https://localhost:{PORT}/health](https://localhost:{PORT}/health)

## Frontend

Install dependencies:

npm install

Run application:

npm run dev

Default URL:

http://localhost:5173

---

# Project Status

Current Status: MVP Complete

Implemented:

* Authentication
* Authorization
* Appointment Management
* Client Portal
* Employee Portal
* Owner Portal
* Public Shop API
* Reviews
* Inventory Management
* Notifications
* Email Integration
* Time Off Approval Workflow
* Multi-Tenant SaaS Architecture
* Security Hardening
* Frontend Integration

The system is production-oriented and ready for further customization, deployment and client onboarding.
