# TerraFactum — Information Architecture
**Document:** 05-information-architecture.md

**Version:** 1.0.0  
**Status:** Draft (Phase 0)  
**Project:** TerraFactum

---

# 1. Purpose

This document defines the complete information architecture of TerraFactum.

It establishes:

- Site structure
- Navigation hierarchy
- Public pages
- Admin dashboard
- Future SaaS architecture
- User flows
- URL structure

The architecture is designed to support both:

- Version 1 (Single Farm)
- Future Multi-Tenant SaaS

---

# 2. Architecture Principles

The architecture should be:

- Simple
- Scalable
- Modular
- SEO Friendly
- Mobile Friendly
- Future SaaS Ready

No major restructuring should be required when moving from a single farm implementation to a multi-tenant platform.

---

# 3. High-Level Architecture

```text
TerraFactum Platform
│
├── Public Website
├── Authentication
├── Customer Dashboard
├── Admin Dashboard
├── Media Management
├── CMS
├── Booking System
├── Analytics
└── Future SaaS Features
```

---

# 4. Public Website Structure

```text
/
├── Home
├── About
├── Products
│     ├── Categories
│     └── Product Details
├── Livestock
│     ├── Categories
│     └── Animal Details
├── Services
├── Agrotourism
├── Gallery
├── Blog
│     ├── Categories
│     └── Article
├── Testimonials
├── FAQ
├── Contact
└── Privacy & Terms
```

---

# 5. Primary Navigation

Desktop

```text
Logo

Home
About
Products
Livestock
Services
Agrotourism
Gallery
Blog
Contact

Book Visit
```

---

Mobile

```text
Hamburger Menu

Home
About
Products
Livestock
Services
Agrotourism
Gallery
Blog
Contact

Book Visit
```

---

# 6. Footer Navigation

Company

- About
- Contact
- Careers (Future)

Resources

- Blog
- Gallery
- FAQ

Legal

- Privacy Policy
- Terms of Service

Social

- Facebook
- Instagram
- YouTube
- LinkedIn

---

# 7. Content Hierarchy

Highest Priority

- Hero Section
- Products
- Farm Story
- Booking CTA

Medium Priority

- Blog
- Testimonials
- Gallery

Lower Priority

- Policies
- Legal
- Contact Details

---

# 8. Public Routes

```text
/

about

products

products/[slug]

livestock

livestock/[slug]

services

agrotourism

gallery

blog

blog/[slug]

faq

contact

privacy

terms

book-visit
```

---

# 9. Authentication

Routes

```text
/login

/register

/forgot-password

/reset-password

/verify-email
```

Future

- Google Login
- Microsoft Login
- Facebook Login

---

# 10. Customer Dashboard

```text
/dashboard

├── Profile
├── Bookings
├── Wishlist
├── Orders (Future)
├── Notifications
└── Settings
```

---

# 11. Admin Dashboard

```text
/admin

├── Dashboard
├── Products
├── Categories
├── Livestock
├── Services
├── Agrotourism
├── Bookings
├── Blog
├── Gallery
├── Testimonials
├── Users
├── Roles
├── Pages
├── Navigation
├── Media Library
├── SEO
├── Forms
├── Settings
├── Analytics
└── Audit Logs
```

---

# 12. CMS Structure

Content Types

- Pages
- Blog Posts
- Products
- Livestock
- Services
- Gallery
- FAQs
- Testimonials

Every content type should support:

- Draft
- Published
- Scheduled
- Archived

---

# 13. Media Library

Folders

```text
Images

Videos

Documents

Logos

Icons

Downloads
```

Features

- Search
- Tags
- Compression
- Alt Text
- Image Optimization

---

# 14. Booking Flow

```text
Homepage

↓

Agrotourism

↓

Package Details

↓

Booking Form

↓

Confirmation

↓

Email Notification

↓

Admin Dashboard
```

---

# 15. Product Flow

```text
Homepage

↓

Products

↓

Category

↓

Product Details

↓

Inquiry

↓

Confirmation
```

---

# 16. Blog Flow

```text
Homepage

↓

Blog

↓

Category

↓

Article

↓

Related Articles
```

---

# 17. User Roles

Version 1

- Visitor
- Customer
- Administrator

Future

- Super Admin
- Farm Owner
- Farm Manager
- Staff
- Content Editor
- Sales
- Accountant

---

# 18. Permissions

Visitor

- Browse Website

Customer

- Booking
- Profile
- Wishlist

Administrator

- Full Access

Future permissions will be role-based.

---

# 19. URL Philosophy

URLs should be:

- Human readable
- SEO friendly
- Short
- Consistent

Example

```text
/products/organic-honey

NOT

/products?id=17
```

---

# 20. Navigation Principles

Maximum navigation depth:

Three Levels

Example

```text
Products

↓

Honey

↓

Organic Honey
```

Avoid deeply nested menus.

---

# 21. Search Architecture

Global Search

Search should support:

- Products
- Livestock
- Blog
- Gallery
- Services

Future

AI Search

---

# 22. Breadcrumb Structure

Example

```text
Home

↓

Products

↓

Honey

↓

Organic Honey
```

Every content page should include breadcrumbs.

---

# 23. SEO Architecture

Every page should support:

- Meta Title
- Meta Description
- Canonical URL
- Open Graph
- Twitter Card
- Structured Data

---

# 24. Future Multi-Tenant SaaS Architecture

```text
Platform

├── Tenant A
│      ├── Website
│      ├── CMS
│      ├── Dashboard
│      └── Analytics
│
├── Tenant B
│      ├── Website
│      ├── CMS
│      ├── Dashboard
│      └── Analytics
│
└── Tenant C
```

Each tenant should have isolated:

- Data
- Users
- Content
- Media
- Settings

---

# 25. Future Modules

Version 2+

- Marketplace
- Inventory
- Livestock Management
- Farm Management
- CRM
- AI Assistant
- Weather
- Finance
- Reports
- Mobile App

---

# 26. Information Hierarchy

```text
Platform

├── Marketing Website
│
├── Authentication
│
├── Customer Portal
│
├── Admin Dashboard
│
├── CMS
│
├── Booking
│
├── Analytics
│
└── SaaS Platform
```

---

# 27. Scalability Guidelines

Every feature should be designed as an independent module.

Modules should:

- Be reusable
- Have isolated business logic
- Support future multi-tenancy
- Minimize dependencies

---

# 28. Future API Structure

```text
/api/v1

/auth

/users

/products

/livestock

/services

/bookings

/blog

/gallery

/media

/settings
```

Versioned APIs will simplify future upgrades and mobile application support.

---

# 29. Naming Conventions

Routes

- lowercase
- hyphen-separated

Examples

```text
book-visit

organic-honey

farm-gallery
```

Avoid:

```text
BookVisit

bookVisit

book_visit
```

---

# 30. Information Architecture Statement

> TerraFactum is structured around modularity, clarity, and long-term scalability. Every page, module, and route should serve a clear purpose while remaining flexible enough to evolve from a single-farm solution into a multi-tenant agriculture SaaS platform without requiring major architectural changes.