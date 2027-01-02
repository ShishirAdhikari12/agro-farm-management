<div align="center">

<img src="public/logo.svg" alt="Sirjanshil Agro Farm logo" width="110" />

# Sirjanshil Agro Farm Management Platform

**A farm business website and role-based admin CMS in one Laravel + React application.**

![PHP](https://img.shields.io/badge/PHP-8.4.1+-777BB4?logo=php&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)
![Inertia](https://img.shields.io/badge/Inertia.js-3-9553E9?logo=inertia&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

[Features](#-features) • [Roles](#-roles-and-permissions) • [Architecture](#-architecture) • [Database](#-database) • [Getting Started](#-getting-started) • [Deployment](#-deployment-with-docker)

</div>

---

## 📖 Overview

The platform gives a farm one place to present its products and livestock, publish news, receive inquiries and manage visit bookings. Visitors use a public website; the farm team works in a protected admin portal.

## ✨ Features

### 🌐 Public website

- Product and livestock catalogues with detail pages and inquiry forms
- News, photo gallery, FAQs and testimonials
- Farm visit booking and contact forms, rate-limited to 5 requests per minute
- Unified search across products, livestock and news
- SEO metadata, Open Graph tags, structured data, `sitemap.xml` and `robots.txt`

### 🛠️ Admin portal

- Dashboard
- Product, livestock and category management
- Product and livestock images attach immediately after processing on existing records; new records still require Save.
- Product and livestock edit forms can delete all attached and in-progress images.
- Blog publishing with a Markdown editor and image uploads
- Gallery built from new uploads or existing product, livestock and news images
- Unified inbox for contact, product and livestock inquiries, with notes and follow-up tracking
- Visit booking workflow with status, notes and communication history
- Site settings, SEO fields and user management

### 🔐 Security

- Authentication with Laravel Fortify: password reset, email verification, two-factor authentication and passkeys
- Role-based route middleware
- Read-only demo mode enforced on the server
- Form Request validation

## 👥 Roles and permissions

| Area                                     | Admin | Staff | Editor | Demo |
| ---------------------------------------- | :---: | :---: | :----: | :--: |
| Dashboard                                |  ✅   |  ✅   |   ✅   |  👁️  |
| View and edit products and livestock     |  ✅   |  ✅   |   ✅   |  👁️  |
| Create and delete products and livestock |  ✅   |  ✅   |   ❌   |  👁️  |
| Categories                               |  ✅   |  ✅   |   ❌   |  👁️  |
| Inbox and visit bookings                 |  ✅   |  ✅   |   ❌   |  👁️  |
| News, gallery, testimonials, FAQs        |  ✅   |  ❌   |   ✅   |  👁️  |
| Site settings                            |  ✅   |  ❌   |   ❌   |  👁️  |
| User management                          |  ✅   |  ❌   |   ❌   |  ❌  |

👁️ = read-only. The login page shows the demo credentials.

## 🏗 Architecture

```mermaid
flowchart TD
    A[Browser: React + TypeScript] <-->|Inertia| B[Routes and middleware]
    B --> C[Form Requests]
    C --> D[Controllers]
    D --> E[Services]
    D --> F[Eloquent models]
    E --> F
    F --> G[(Database)]
    E --> H[Media Library]
    H --> I[(Amazon S3)]
```

Controllers handle HTTP concerns. Services hold multi-step workflows such as search, SEO metadata, blog publishing, gallery management and communication tracking.

**Performance:** eager loading, pagination, database indexes, WebP and responsive image variants, and lazy loading.

## 🧰 Tech stack

| Layer    | Technology                                                   |
| -------- | ------------------------------------------------------------ |
| Backend  | PHP 8.4, Laravel 13, Eloquent, Fortify                       |
| Frontend | React 19, TypeScript, Inertia.js 3, Tailwind CSS 4, Radix UI |
| Build    | Vite+                                                        |
| Database | SQLite (local default), PostgreSQL (Docker image)            |
| Media    | Spatie Media Library, Spatie Image, Amazon S3                |
| Quality  | Pest, Larastan, Laravel Pint                                 |

## 🗄 Database

![Entity relationship diagram](docs/sirjanshil_erd.png)

- Products and livestock have their own nestable categories.
- Inquiries share one `communications` table with a polymorphic source.
- Uploaded files are tracked in a polymorphic `media` table.
- Gallery items can reference products, livestock or news.

## 🚀 Getting started

### Requirements

- PHP **8.4.1+**
- Composer
- Node.js and npm
- SQLite (or another database supported by Laravel)
- An S3 bucket, or S3-compatible storage, for media uploads

### Installation

```bash
git clone https://github.com/ShishirAdhikari12/agro-farm-management.git
cd agro-farm-management

composer install
npm install

cp .env.example .env
php artisan key:generate
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
```

For local development, run `php artisan queue:work database --queue=image-processing-local,default` alongside the app so image uploads and media conversions finish. Local uploads use a separate queue so a worker on another host cannot pick up files staged on the local filesystem. The Docker startup script starts the production `image-processing` worker automatically.

### Configuration

Add these to `.env`:

```dotenv
# Media storage
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=
AWS_BUCKET=
AWS_URL=

# Seeded accounts (passwords need at least 12 characters)
ROLE_ADMIN_PASSWORD=
ROLE_STAFF_PASSWORD=
ROLE_EDITOR_PASSWORD=

# Optional: override the demo account
DEMO_USER_EMAIL=demo@sirjanshil.com
DEMO_USER_PASSWORD=
```

Remove the `DEMO_USER_PASSWORD` line to keep the built-in default. Role emails default to `admin@`, `staff@` and `editor@sirjanshil.com`, and can be changed with `ROLE_ADMIN_EMAIL`, `ROLE_STAFF_EMAIL` and `ROLE_EDITOR_EMAIL`.

## 👤 Author

**Shishir Adhikari** · [GitHub](https://github.com/ShishirAdhikari12)

## Live Demo: [https://sirjanshil-agro-farm.onrender.com/](https://sirjanshil-agro-farm.onrender.com/)
