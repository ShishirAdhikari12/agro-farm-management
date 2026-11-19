# TerraFactum — Route Map
**Document:** 09-route-map.md

**Version:** 1.0.0  
**Status:** Draft (Phase 0)  
**Project:** TerraFactum

---

# 1. Purpose

This document defines the routing architecture of TerraFactum.

The routing system is designed to be:

- Clean
- SEO Friendly
- RESTful
- Role-based
- Scalable
- SaaS Ready

The same route structure should support both the initial single-farm deployment and future multi-farm SaaS deployments.

---

# 2. Route Categories

TerraFactum routes are divided into the following sections:

```
Public Website

Authentication

Customer Dashboard

Admin Dashboard

API

Future SaaS
```

---

# 3. Route Structure

```
/

├── Public
├── Auth
├── Dashboard
├── Admin
├── API
└── Future SaaS
```

---

# 4. Public Website Routes

## Home

```
GET /
```

---

## About

```
GET /about
```

---

## Products

```
GET /products
```

Product Details

```
GET /products/:slug
```

---

## Product Categories

```
GET /products/category/:slug
```

---

## Livestock

```
GET /livestock
```

Livestock Details

```
GET /livestock/:slug
```

---

## Services

```
GET /services
```

Service Details

```
GET /services/:slug
```

---

## Agrotourism

```
GET /agrotourism
```

Package Details

```
GET /agrotourism/:slug
```

---

## Gallery

```
GET /gallery
```

---

## Blog

```
GET /blog
```

Blog Category

```
GET /blog/category/:slug
```

Blog Details

```
GET /blog/:slug
```

---

## Testimonials

```
GET /testimonials
```

---

## FAQ

```
GET /faq
```

---

## Contact

```
GET /contact
```

---

## Privacy Policy

```
GET /privacy
```

---

## Terms & Conditions

```
GET /terms
```

---

# 5. Authentication Routes

Login

```
GET /login
POST /login
```

---

Register

```
GET /register
POST /register
```

---

Logout

```
POST /logout
```

---

Forgot Password

```
GET /forgot-password
POST /forgot-password
```

---

Reset Password

```
GET /reset-password/:token
POST /reset-password
```

---

Verify Email

```
GET /verify-email/:token
```

---

# 6. Customer Dashboard Routes

Dashboard Home

```
GET /dashboard
```

---

Profile

```
GET /dashboard/profile

PATCH /dashboard/profile
```

---

Bookings

```
GET /dashboard/bookings
```

Booking Details

```
GET /dashboard/bookings/:id
```

---

Wishlist (Future)

```
GET /dashboard/wishlist
```

---

Notifications

```
GET /dashboard/notifications
```

---

Settings

```
GET /dashboard/settings

PATCH /dashboard/settings
```

---

# 7. Admin Dashboard

Dashboard

```
GET /admin
```

---

Products

```
GET    /admin/products

GET    /admin/products/create

POST   /admin/products

GET    /admin/products/:id

GET    /admin/products/:id/edit

PATCH  /admin/products/:id

DELETE /admin/products/:id
```

---

Product Categories

```
GET /admin/product-categories
```

---

Livestock

```
GET /admin/livestock

POST /admin/livestock

PATCH /admin/livestock/:id

DELETE /admin/livestock/:id
```

---

Services

```
GET /admin/services
```

---

Agrotourism Packages

```
GET /admin/packages
```

---

Bookings

```
GET /admin/bookings

PATCH /admin/bookings/:id
```

---

Blog

```
GET /admin/blog

POST /admin/blog

PATCH /admin/blog/:id

DELETE /admin/blog/:id
```

---

Gallery

```
GET /admin/gallery
```

---

Testimonials

```
GET /admin/testimonials
```

---

Pages

```
GET /admin/pages
```

---

Media Library

```
GET /admin/media
```

---

Users

```
GET /admin/users
```

---

Roles

```
GET /admin/roles
```

---

SEO

```
GET /admin/seo
```

---

Settings

```
GET /admin/settings
```

---

Analytics

```
GET /admin/analytics
```

---

Audit Logs

```
GET /admin/audit-logs
```

---

# 8. API Routes

Versioning

```
/api/v1
```

---

Authentication

```
POST /api/v1/auth/login

POST /api/v1/auth/logout

POST /api/v1/auth/register
```

---

Products

```
GET    /api/v1/products

POST   /api/v1/products

GET    /api/v1/products/:id

PATCH  /api/v1/products/:id

DELETE /api/v1/products/:id
```

---

Categories

```
GET /api/v1/product-categories
```

---

Livestock

```
GET /api/v1/livestock
```

---

Services

```
GET /api/v1/services
```

---

Packages

```
GET /api/v1/packages
```

---

Bookings

```
GET /api/v1/bookings

POST /api/v1/bookings
```

---

Blog

```
GET /api/v1/blog
```

---

Gallery

```
GET /api/v1/gallery
```

---

Media

```
GET /api/v1/media
```

---

Users

```
GET /api/v1/users
```

---

Settings

```
GET /api/v1/settings
```

---

# 9. Route Guards

## Public

Accessible to everyone.

Examples

```
/

Products

Blog

Gallery

Contact
```

---

## Authenticated

Requires login.

Examples

```
/dashboard

/dashboard/profile

/dashboard/bookings
```

---

## Administrator

Requires Administrator role.

Examples

```
/admin

/admin/products

/admin/users

/admin/settings
```

---

# 10. Dynamic Routes

Examples

```
/products/:slug

/blog/:slug

/livestock/:slug

/agrotourism/:slug

/dashboard/bookings/:id
```

---

# 11. Route Naming Rules

Routes should always:

- Be lowercase
- Use hyphens
- Avoid underscores
- Be descriptive
- Be SEO friendly

Correct

```
/book-visit

/product-categories

/organic-honey
```

Avoid

```
/BookVisit

/book_visit

/ProductList
```

---

# 12. Breadcrumb Structure

Example

```
Home

↓

Products

↓

Honey

↓

Organic Honey
```

---

# 13. Future SaaS Routes

When TerraFactum becomes SaaS:

```
/app

/app/dashboard

/app/farms

/app/settings

/app/billing

/app/subscription

/app/team

/app/api-keys

/app/integrations

/app/activity
```

Platform Administration

```
/platform

/platform/farms

/platform/users

/platform/subscriptions

/platform/plans

/platform/billing

/platform/analytics
```

---

# 14. URL Philosophy

URLs should be:

- Predictable
- RESTful
- Human-readable
- Search engine friendly
- Stable

URLs should never expose implementation details or database IDs when a slug is available for public content.

---

# 15. Future Internationalization

Reserved structure

```
/en/products

/ne/products

/hi/products
```

Language support can be introduced without changing the existing route architecture.

---

# 16. Route Map Overview

```
/
│
├── Public Website
│   ├── Home
│   ├── About
│   ├── Products
│   ├── Livestock
│   ├── Services
│   ├── Agrotourism
│   ├── Gallery
│   ├── Blog
│   ├── Testimonials
│   ├── FAQ
│   └── Contact
│
├── Authentication
│   ├── Login
│   ├── Register
│   ├── Forgot Password
│   └── Reset Password
│
├── Customer Dashboard
│   ├── Profile
│   ├── Bookings
│   ├── Notifications
│   └── Settings
│
├── Admin Dashboard
│   ├── Products
│   ├── Livestock
│   ├── Services
│   ├── Packages
│   ├── Blog
│   ├── Gallery
│   ├── Users
│   ├── Media
│   ├── SEO
│   ├── Analytics
│   └── Settings
│
└── API
    └── /api/v1
```

---

# Route Map Statement

> TerraFactum follows a modular, RESTful, and scalable routing strategy. Public, customer, administrator, and API routes are clearly separated to improve maintainability, security, and future expansion into a multi-farm SaaS platform without requiring major restructuring.