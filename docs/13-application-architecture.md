# TerraFactum — Application Architecture
**Document:** 13-application-architecture.md

**Version:** 1.0.0  
**Status:** Draft (Phase 0)  
**Project:** TerraFactum

---

# 1. Purpose

This document defines the application architecture of TerraFactum.

The architecture describes:

- How frontend and backend communicate
- How business logic is organized
- How data flows through the application
- How security is implemented
- How the system can scale in the future

The architecture follows Laravel conventions while keeping the foundation ready for a future multi-farm SaaS platform.

---

# 2. Architecture Overview

TerraFactum follows a monolithic application architecture.

```
Browser

    ↓

React Components
(Inertia.js)

    ↓

Laravel Routes

    ↓

Controllers

    ↓

Actions / Services

    ↓

Models

    ↓

PostgreSQL Database
```

---

# 3. Application Type

Architecture:

```
Laravel Monolith + Inertia SPA
```

Characteristics:

- Single repository
- Single deployment
- Server-side routing
- Client-side page transitions
- Shared authentication
- Shared database layer

---

# 4. Technology Layers

```
┌─────────────────────────┐
│       User Interface    │
│ React + Inertia +       │
│ Tailwind CSS            │
└────────────┬────────────┘
             │
             ↓
┌─────────────────────────┐
│       Application       │
│ Laravel Controllers     │
│ Actions + Services      │
└────────────┬────────────┘
             │
             ↓
┌─────────────────────────┐
│        Domain           │
│ Models + Policies       │
│ Business Rules          │
└────────────┬────────────┘
             │
             ↓
┌─────────────────────────┐
│       Database          │
│ PostgreSQL              │
└─────────────────────────┘
```

---

# 5. Frontend Architecture

## Technology

```
React

Inertia.js

Tailwind CSS

Vite
```

---

## Responsibilities

Frontend handles:

- User interface
- Interaction
- Client-side state
- Forms
- Component rendering
- Page transitions

---

# 6. Inertia Architecture

Inertia connects Laravel and React without requiring a separate API.

Flow:

```
User Request

↓

Laravel Route

↓

Controller

↓

Inertia Response

↓

React Page Component

↓

Browser
```

Example:

```php
return Inertia::render(
    'Products/Index',
    [
        'products' => $products
    ]
);
```

---

# 7. Backend Architecture

Laravel handles:

- Routing
- Authentication
- Authorization
- Business logic
- Database operations
- File management
- Notifications

---

# 8. Controller Responsibility

Controllers should remain thin.

Controllers handle:

- Request receiving
- Validation triggering
- Calling business logic
- Returning responses

Example:

```
ProductController

    ↓

CreateProduct Action

    ↓

Product Model
```

Controllers should not contain complex business rules.

---

# 9. Action Layer

Location:

```
app/Actions/
```

Actions represent individual business operations.

Examples:

```
CreateProduct

UpdateBooking

PublishBlogPost

UploadMedia
```

Purpose:

- Keep logic reusable
- Keep controllers clean
- Improve testing

---

# 10. Service Layer

Location:

```
app/Services/
```

Services handle reusable system operations.

Examples:

```
MediaService

SEOService

NotificationService

BookingService
```

---

# 11. Model Layer

Location:

```
app/Models/
```

Models represent database entities.

Examples:

```
Farm

User

Product

Livestock

Booking

BlogPost
```

Responsibilities:

- Relationships
- Query scopes
- Data casting
- Basic model behavior

---

# 12. Database Architecture

Database:

```
PostgreSQL
```

Architecture:

```
Farm

↓

Farm Owned Data

↓

Users

Products

Livestock

Bookings

Content
```

Every business entity contains:

```
farm_id
```

to maintain farm ownership.

---

# 13. Multi-Farm Data Isolation

Important rule:

Every query must respect farm ownership.

Example:

User:

```
farm_id = 1
```

Can access:

```
Products
where farm_id = 1
```

Cannot access:

```
Products
where farm_id = 2
```

Protection layers:

- Policies
- Middleware
- Query Scopes

---

# 14. Authentication Architecture

Authentication handled by Laravel.

Flow:

```
Login

↓

Authentication

↓

Session Created

↓

User Identified

↓

Permission Checked

↓

Access Granted
```

---

# 15. Authorization Architecture

Authorization uses:

```
Roles

+

Permissions

+

Policies
```

Example:

```
User

↓

Role

↓

Permission

↓

Policy

↓

Allowed Action
```

---

# 16. Permission Flow

Example:

Updating Product:

```
Request

↓

Product Policy

↓

Check User Permission

↓

Check Farm Ownership

↓

Allow / Deny
```

---

# 17. File Storage Architecture

Storage handled by Laravel Filesystem.

Structure:

```
storage/app/public/

├── farms/
├── products/
├── livestock/
├── blog/
└── gallery/
```

---

# 18. Media Management

All uploaded files are managed through:

```
Media Model
```

Supports:

- Images
- Videos
- Documents
- Gallery assets

---

# 19. Event Architecture

Future events:

```
BookingCreated

ProductPublished

UserRegistered

FarmCreated
```

Used for:

- Notifications
- Logging
- Automation

---

# 20. Queue Architecture

Long-running tasks should use queues.

Examples:

```
Email Sending

Image Processing

Report Generation

Notifications
```

---

# 21. Notification Architecture

Laravel Notifications handle:

Channels:

```
Email

Database

Future SMS

Future Push
```

Examples:

```
Booking Confirmation

New Inquiry

Account Verification
```

---

# 22. Caching Strategy

Future caching areas:

```
Product Listings

Blog Pages

Farm Information

Analytics
```

Possible drivers:

```
Redis

Database Cache
```

---

# 23. Testing Architecture

Testing layers:

```
Unit Tests

↓

Feature Tests

↓

Browser Tests
```

---

## Unit Tests

Test:

- Services
- Actions
- Helpers

---

## Feature Tests

Test:

- Routes
- Permissions
- Workflows

---

## Browser Tests

Test:

- User experience
- Forms
- Navigation

---

# 24. Deployment Architecture

Production:

```
User

↓

Web Server

↓

Laravel Application

↓

PostgreSQL

↓

Storage
```

Required services:

```
PHP

Nginx

PostgreSQL

Queue Worker

Scheduler
```

---

# 25. Future SaaS Architecture

Future evolution:

```
Platform

↓

Multiple Farms

↓

Farm Users

↓

Farm Data
```

Additional modules:

```
Subscriptions

Billing

Plans

Organizations

Integrations
```

---

# 26. Architecture Principles

TerraFactum follows:

- Laravel conventions
- Thin controllers
- Reusable business logic
- Secure data isolation
- Component-driven frontend
- Farm-centric architecture
- Incremental scalability

---

# Architecture Statement

> TerraFactum uses a Laravel monolithic architecture powered by Inertia and React. The system keeps frontend experience modern while maintaining Laravel's simplicity, security, and productivity. The architecture is intentionally designed around farms as the core business entity, allowing the platform to evolve from a single agricultural website into a scalable multi-farm SaaS ecosystem.