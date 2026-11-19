# TerraFactum — Entity Relationship Diagram (ERD)
**Document:** 08-er-diagram.md

**Version:** 1.0.0  
**Status:** Draft (Phase 0)  
**Project:** TerraFactum

---

# 1. Purpose

This document defines the logical Entity Relationship Diagram (ERD) for TerraFactum.

The ERD illustrates how the platform's entities relate to one another while remaining scalable for a future multi-farm SaaS architecture.

This document focuses on business relationships rather than implementation details.

---

# 2. Design Principles

The database follows these principles:

- Farm-centric architecture
- Modular relationships
- Referential integrity
- Minimal duplication
- SaaS-ready design
- Future scalability

Every business entity belongs to a Farm.

---

# 3. Core Entity

```
                     Farm
                       │
      ┌────────────────┼────────────────┐
      │                │                │
   Users           Products        Livestock
      │                │                │
      │           Product Images   Livestock Images
      │
      ├──────────────┐
      │              │
   Bookings      Blog Posts
      │              │
      │         Blog Categories
      │
      ├──────────────┐
      │              │
  Services      Agrotourism Packages
                     │
                 Bookings

      │
 Gallery
 Pages
 Settings
 Testimonials
 Media
 Contact Messages
 Newsletter Subscribers
```

---

# 4. Entity Relationships

## Farm

A Farm owns all business data.

Relationship

```
Farm

1 ──────────── N Users

1 ──────────── N Products

1 ──────────── N Livestock

1 ──────────── N Services

1 ──────────── N Packages

1 ──────────── N Blog Posts

1 ──────────── N Gallery

1 ──────────── N Pages

1 ──────────── N Settings

1 ──────────── N Media

1 ──────────── N Testimonials

1 ──────────── N Contact Messages

1 ──────────── N Newsletter Subscribers
```

---

# 5. Users

```
Farm

1 ─────── N Users
```

Each user belongs to exactly one Farm.

A Farm can have many users.

---

# 6. Products

```
Farm

1 ─────── N Products

Category

1 ─────── N Products

Product

1 ─────── N Product Images
```

---

# 7. Product Categories

```
Category

1 ─────── N Child Categories
```

Supports nested product categories.

---

# 8. Livestock

```
Farm

1 ─────── N Livestock

Livestock

1 ─────── N Livestock Images
```

---

# 9. Services

```
Farm

1 ─────── N Services
```

---

# 10. Agrotourism Packages

```
Farm

1 ─────── N Packages

Package

1 ─────── N Bookings
```

---

# 11. Bookings

```
Customer(User)

1 ─────── N Bookings

Package

1 ─────── N Bookings

Farm

1 ─────── N Bookings
```

Each booking belongs to:

- One Farm
- One Customer
- One Package

---

# 12. Blog

```
Farm

1 ─────── N Blog Categories

Farm

1 ─────── N Blog Posts

Category

1 ─────── N Blog Posts

User

1 ─────── N Blog Posts
```

---

# 13. Gallery

```
Farm

1 ─────── N Gallery
```

---

# 14. Media Library

```
Farm

1 ─────── N Media
```

Media can be referenced by:

- Products
- Livestock
- Gallery
- Blog Posts
- Pages

---

# 15. Testimonials

```
Farm

1 ─────── N Testimonials
```

---

# 16. Pages

```
Farm

1 ─────── N Pages
```

---

# 17. Settings

```
Farm

1 ─────── N Settings
```

Each farm has its own configuration.

---

# 18. Contact Messages

```
Farm

1 ─────── N Contact Messages
```

---

# 19. Newsletter Subscribers

```
Farm

1 ─────── N Newsletter Subscribers
```

---

# 20. Audit Overview

```
User

1 ─────── N Audit Logs
```

Future implementation.

---

# 21. Relationship Summary

| Parent Entity | Child Entity | Relationship |
|---------------|-------------|--------------|
| Farm | Users | 1 : N |
| Farm | Products | 1 : N |
| Farm | Product Categories | 1 : N |
| Farm | Livestock | 1 : N |
| Farm | Services | 1 : N |
| Farm | Packages | 1 : N |
| Farm | Bookings | 1 : N |
| Farm | Blog Posts | 1 : N |
| Farm | Blog Categories | 1 : N |
| Farm | Gallery | 1 : N |
| Farm | Media | 1 : N |
| Farm | Pages | 1 : N |
| Farm | Testimonials | 1 : N |
| Farm | Settings | 1 : N |
| Farm | Contact Messages | 1 : N |
| Farm | Newsletter Subscribers | 1 : N |
| Product Category | Products | 1 : N |
| Product | Product Images | 1 : N |
| Livestock | Livestock Images | 1 : N |
| Blog Category | Blog Posts | 1 : N |
| User | Blog Posts | 1 : N |
| Package | Bookings | 1 : N |
| User | Bookings | 1 : N |

---

# 22. Future SaaS Expansion

Future platform-level entities:

```
Platform
│
├── Farms
├── Plans
├── Subscriptions
├── Billing
├── Organizations
├── API Keys
├── Integrations
└── Activity Logs
```

Each Farm remains an isolated business domain with its own:

- Users
- Products
- Content
- Media
- Bookings
- Settings

No changes to existing farm relationships are required.

---

# 23. ERD Statement

> TerraFactum follows a farm-centric entity relationship model where every business object is owned by a Farm. This architecture provides a clean separation of data, simplifies future multi-farm SaaS expansion, and ensures that business relationships remain intuitive and maintainable throughout the platform's evolution.