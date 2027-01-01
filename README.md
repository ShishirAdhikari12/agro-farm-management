# Sirjanshil Agro Farm Management Platform

A full-stack farm management and business platform built with Laravel, React, and modern web technologies.

## Overview

This application combines a public business website with an authenticated admin CMS for managing farm products, livestock, editorial content, inquiries, and customer visits. Its backend is organized around Laravel controllers, validated request boundaries, Eloquent relationships, and focused services for workflows that span multiple models.

The project emphasizes maintainable business logic, relational data modeling, media processing, and query-aware public and administrative views.

## Key Features

### Backend Engineering

- Laravel MVC architecture with RESTful-style resource routes and controllers for CMS operations. The web application uses Inertia responses rather than a separate public JSON API.
- Relational Eloquent models with foreign keys, explicit relationship handling, and polymorphic media and inquiry sources.
- Form Request classes for input validation; admin routes are protected by authenticated and verified-user middleware.
- Service-layer workflows for search, SEO metadata, communication tracking, blog publishing, gallery management, and optimized image storage.
- Presentation services and explicit Inertia props to shape paginated results for frontend views.
- Spatie Media Library integration for managing uploaded and converted media.
- A unified search across published products, livestock, and news.
- Admin-managed SEO fields with generated fallbacks, Open Graph metadata, structured data, sitemap, and robots rules.

### Content Management System

- Product and product-category management.
- Livestock and livestock-category management.
- Blog and news publishing.
- Gallery management for uploaded and content-associated media.
- FAQ and testimonial management.
- Site settings for farm branding and public contact details.
- Agro-tourism visit booking management.

### Business Workflows

- Product and livestock inquiry forms.
- A unified communications inbox for contact, product, and livestock inquiries, with polymorphic links to their sources.
- Contact and inquiry status tracking, internal notes, and recorded follow-up channels.
- Farm visit bookings with visitor details, preferred dates, purposes, and status workflows.

### Performance and Optimization

- Eager loading and selective column retrieval in high-traffic listings and search results to reduce N+1 queries and unnecessary data transfer.
- Pagination and database indexes for frequently filtered, sorted, and related records.
- Image processing to produce optimized WebP assets and responsive variants.
- Lazy loading for non-critical images and size-aware responsive image delivery.
- SEO metadata and structured data generated centrally for public pages.

## Technical Architecture

```text
HTTP request
    |
    v
Route and middleware
    |
    v
Form Request validation
    |
    v
Controller (HTTP orchestration)
    |
    v
Service (multi-step business workflow)
    |
    v
Eloquent models and relationships
    |
    +------> Relational database
    |
    +------> Media Library and public storage
    |
    v
Inertia page props
    |
    v
React and TypeScript UI
```

Controllers coordinate HTTP concerns and delegate multi-step operations to services. Models define persistence and relationships, while presentation services prepare data for Inertia pages. This separation keeps validation, workflow rules, persistence, and UI concerns easier to evolve independently.

## Tech Stack

### Backend

- PHP 8.3+
- Laravel 13 and Eloquent ORM
- SQLite for the default local setup; MySQL and PostgreSQL can be configured through Laravel's database settings
- Spatie Laravel Media Library and Spatie Image
- Laravel Form Requests, authentication, and verified-user middleware

### Frontend

- React 19 and TypeScript
- Inertia.js 3
- Tailwind CSS 4
- Vite Plus build tooling

### Development and Testing

- Composer and npm
- Pest
- Git

## Database Architecture

### Entity Relationship Diagram

The diagram documents the implemented schema and distinguishes database foreign keys from polymorphic relationships:

![Database ERD](docs/database-erd.png)

### Core Relationships

- **Categories and products:** categories support a nullable self-referencing `parent_id`; each product may belong to one category, and categories have many products.
- **Livestock categories and livestock:** livestock categories also support a nullable parent category; each livestock record may belong to one category.
- **Product and livestock images:** image records are stored in `product_images` and `livestock_images`, each belonging to its parent product or livestock record.
- **Content:** blog posts, testimonials, gallery items, and site settings are independent CMS entities. Blog posts store `author_name` as text; these records do not currently have an admin-user foreign key.
- **Communications:** contact, product, and livestock inquiries share the `communications` table. Product and livestock sources use nullable polymorphic `source_type`/`source_id` columns; contact messages have no source record.
- **Visit bookings:** visitor contact and booking details are stored directly in `visit_bookings`. Bookings do not currently belong to a user.
- **Admin users:** `users` authenticate through the protected admin routes. CMS management is an application workflow, not a persisted `user_id` ownership relationship in the current schema.
- **Gallery sources:** gallery entries can point to product, livestock, or blog sources polymorphically and can reference a media row through nullable `source_media_id`.

### Media Management

Uploaded images are centralized in Spatie Media Library's `media` table. Its polymorphic `model_type` and `model_id` columns allow image and content models—including blog posts, product/livestock image records, gallery items, testimonials, and site settings—to own media without duplicating media metadata tables. Gallery entries can also reference an existing media row directly. Generated conversions provide optimized WebP and responsive image sizes.

### Database Design Principles

- Keep business entities in separate, normalized tables.
- Use foreign keys and delete rules where the relationship is relational; use polymorphic keys for reusable media and source associations.
- Index common status, date, category, search, and ordering filters.
- Eager load required relationships and select only the columns needed by high-traffic pages.
- Reuse shared communication and media records rather than duplicating the same customer or file metadata across domain tables.

## Screenshots

Screenshots can be added to the table as the portfolio captures are prepared.

| Area | Preview |
| --- | --- |
| Homepage | Screenshot placeholder |
| Admin Dashboard | Screenshot placeholder |
| Product Management | Screenshot placeholder |
| Inquiry Management | Screenshot placeholder |
| SEO Management | Screenshot placeholder |

## Installation

### Requirements

- PHP 8.3 or later
- Composer
- Node.js and npm
- SQLite, MySQL, or PostgreSQL

### Setup

```bash
git clone https://github.com/ShishirAdhikari12/agro-farm-management.git
cd agro-farm-management

composer install
npm install

cp .env.example .env
php artisan key:generate
```

Configure the database connection in `.env`. The example environment uses SQLite; create `database/database.sqlite` if it does not already exist:

```bash
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
```

Then run migrations, link public storage, build frontend assets, and start the application:

```bash
php artisan migrate
php artisan storage:link
npm run build
php artisan serve
```

The application will be available at `http://127.0.0.1:8000`. Configure `APP_URL` and the `DB_*` values in `.env` for your environment. Uploaded media uses Laravel's public storage disk.

## Environment Configuration

- **Application URL:** Set `APP_URL` to the URL used to access the application.
- **Database:** Set `DB_CONNECTION` and the corresponding host, port, database, username, and password. SQLite is the example default.
- **Storage:** Configure the public disk for uploaded media and run `php artisan storage:link` so public assets can be served.

## Future Improvements

- Operational analytics dashboard.
- Online ordering and payment integration.
- Multi-language support.
