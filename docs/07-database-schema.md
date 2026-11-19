# TerraFactum — Database Schema
**Document:** 07-database-schema.md

**Version:** 2.0.0  
**Status:** Draft (Phase 0)  
**Project:** TerraFactum

---

# 1. Purpose

This document defines the database architecture for TerraFactum.

TerraFactum is designed as:

- Version 1 → Single Farm Platform
- Future → Multi-Farm SaaS Platform

The database architecture is intentionally designed so that Version 1 requires **no major structural changes** when evolving into a SaaS platform.

---

# 2. Core Philosophy

Every piece of business data belongs to a **Farm**.

Instead of centering the database around users or tenants, TerraFactum is built around the Farm entity.

```
Farm
│
├── Users
├── Products
├── Livestock
├── Services
├── Bookings
├── Blog
├── Gallery
├── Testimonials
├── Media
└── Settings
```

Version 1 simply contains one farm.

Future SaaS versions will contain many farms.

---

# 3. Database Engine

Recommended Database

```
PostgreSQL
```

Reasons

- Mature
- Reliable
- Excellent Prisma support
- JSON support
- Full-text search
- Strong indexing
- SaaS ready

---

# 4. Naming Convention

## Tables

Plural

```
farms
users
products
bookings
```

---

## Primary Key

```
id
```

UUID

---

## Foreign Keys

```
farm_id
user_id
category_id
media_id
```

---

## Common Columns

Every table should include:

```
id
created_at
updated_at
deleted_at
```

Optional

```
created_by
updated_by
```

---

# 5. Core Entity

## Farms

The Farm table is the heart of TerraFactum.

Every business entity references a farm.

Fields

```
id
name
slug
description

email
phone
website

logo
cover_image

address
district
province
country

latitude
longitude

facebook
instagram
youtube

status

created_at
updated_at
deleted_at
```

Example

```
Shirjanshil Agriculture & Livestock Farm
```

Future

```
Everest Dairy

Green Valley Farm

Himalayan Herbs
```

---

# 6. Users

Each user belongs to one farm.

Fields

```
id

farm_id

first_name
last_name

email
password

phone
avatar

role

status

email_verified_at

last_login_at

created_at
updated_at
```

Roles (Version 1)

- Administrator
- Customer

Future

- Owner
- Manager
- Editor
- Staff
- Accountant

---

# 7. Product Categories

```
id

farm_id

parent_id

name

slug

description

sort_order
```

Supports nested categories.

---

# 8. Products

Each product belongs to one farm.

Fields

```
id

farm_id

category_id

name
slug

short_description
description

price

currency

stock_status

featured

status

seo_title
seo_description

created_at
updated_at
```

---

# 9. Product Images

```
id

product_id

media_id

sort_order
```

One product can have many images.

---

# 10. Livestock

```
id

farm_id

name

breed

gender

age

health_status

featured

description

status
```

---

# 11. Livestock Images

```
id

livestock_id

media_id

sort_order
```

---

# 12. Services

```
id

farm_id

title

slug

description

featured

status
```

---

# 13. Agrotourism Packages

```
id

farm_id

title

slug

description

price

duration

capacity

status
```

---

# 14. Bookings

```
id

farm_id

package_id

customer_id

booking_date

guest_count

notes

status
```

Status

- Pending
- Confirmed
- Cancelled
- Completed

---

# 15. Blog Categories

```
id

farm_id

parent_id

name

slug
```

---

# 16. Blog Posts

```
id

farm_id

author_id

category_id

title

slug

excerpt

content

featured_image

status

published_at
```

---

# 17. Gallery

```
id

farm_id

title

description

category

media_id
```

---

# 18. Testimonials

```
id

farm_id

customer_name

designation

message

rating

photo
```

---

# 19. Pages

CMS Pages

```
id

farm_id

title

slug

content

seo_title

seo_description

status
```

---

# 20. Media Library

Shared media storage.

```
id

farm_id

file_name

original_name

mime_type

size

width

height

alt_text

storage_path
```

Supports

- Images
- Videos
- PDFs
- Documents

---

# 21. Settings

Farm-specific settings.

```
id

farm_id

key

value

group
```

Examples

- Farm Name
- Contact Email
- Business Hours
- Social Links
- SEO Defaults

---

# 22. Contact Messages

```
id

farm_id

name

email

phone

subject

message

status
```

---

# 23. Newsletter Subscribers

```
id

farm_id

email

status

subscribed_at
```

---

# 24. Notifications (Future)

```
id

farm_id

user_id

title

message

type

read_at
```

---

# 25. Audit Logs

```
id

farm_id

user_id

action

table_name

record_id

ip_address

created_at
```

---

# 26. Relationships

```
Farm
│
├── Users
├── Product Categories
├── Products
│     └── Product Images
│
├── Livestock
│     └── Livestock Images
│
├── Services
├── Packages
│     └── Bookings
│
├── Blog Categories
├── Blog Posts
├── Gallery
├── Testimonials
├── Pages
├── Media
├── Settings
├── Contact Messages
└── Newsletter Subscribers
```

---

# 27. Indexing Strategy

Create indexes for

```
farm_id

slug

email

status

category_id

booking_date

created_at
```

Composite indexes can be added based on query patterns.

---

# 28. Data Integrity Rules

- UUID primary keys
- Foreign key constraints
- Soft deletes
- Unique slugs per farm
- Unique emails
- Required audit timestamps
- Prevent orphan records

---

# 29. Future SaaS Expansion

When TerraFactum becomes SaaS:

```
Farm A
│
├── Products
├── Users
├── Bookings
└── Blog

Farm B
│
├── Products
├── Users
└── Gallery

Farm C
│
└── ...
```

No schema redesign is required.

Only additional platform-level tables will be introduced.

Examples

```
subscriptions

plans

billing

organizations

api_keys

integrations

activity_logs
```

---

# 30. Database Design Principles

Every table should:

- Belong to a Farm
- Be independently reusable
- Support soft deletion
- Be fully auditable
- Scale to multi-farm SaaS
- Minimize duplication
- Maintain referential integrity

---

# Database Statement

> TerraFactum is built around the concept that every digital experience belongs to a farm. By making the Farm the central entity from the beginning, the platform naturally evolves from serving a single agricultural business into a scalable multi-farm SaaS platform without requiring major database redesign.


---
# 🌍 Platform-level entities
These exist once for the entire TerraFactum platform.
- Farms
- Plans (future)
- Subscriptions (future)
- Platform Settings (future)

---
# 🌾 Farm-level entities
Everything owned by a specific farm.
- Users
- Products
- Livestock
- Blog
- Gallery
- Bookings
- Services
- Pages
- Media
- Settings