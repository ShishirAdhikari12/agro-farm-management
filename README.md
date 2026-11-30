# Terrafactum

Terrafactum is a livestock and agricultural product catalog built with Laravel, React, and Inertia.js. It includes public catalog pages and an authenticated admin area for managing site settings, categories, livestock, and products.

## Features

- Public home, about, contact, products, and livestock pages
- Featured livestock and product listings
- Admin dashboard
- Category and catalog management
- Livestock and product image management
- User authentication and account settings

## Tech Stack

- Laravel 13
- PHP 8.3+
- React 19
- Inertia.js
- Tailwind CSS
- Vite
- SQLite by default
- Pest for testing

## Requirements

- PHP 8.3 or newer
- Composer
- Node.js and npm

## Installation

1. Clone the repository and enter the project directory:

   ```bash
   git clone <repository-url>
   cd terrafactum
   ```

2. Run the setup script:

   ```bash
   composer run setup
   ```

   This installs PHP and JavaScript dependencies, creates `.env`, generates an application key, creates the database tables, and builds frontend assets.

3. Start the development server:

   ```bash
   composer run dev
   ```

4. Open `http://localhost:8000`.

## Default Database

The example environment uses SQLite. Ensure the SQLite database file exists before running migrations:

```bash
php artisan migrate
php artisan db:seed
```

The database seeder creates a test user:

- Email: `test@example.com`
- Password: `password`

Change or remove this seeded account before deploying to production.

## Database Schema

### Core tables

| Table | Purpose | Important fields / relationships |
|---|---|---|
| `users` | Application accounts | `name`, `email`, `phone`, `avatar`, `status`, password and two-factor fields; soft deletes enabled |
| `passkeys` | WebAuthn/passkey credentials | `user_id` references `users`; unique `credential_id` |
| `categories` | Product categories | `parent_id` supports nested categories; soft deletes enabled |
| `livestock_categories` | Livestock categories | `parent_id` supports nested categories; soft deletes enabled |
| `products` | Agricultural product catalog | `category_id` references `categories`; pricing, status, SEO and publish fields |
| `product_images` | Product gallery records | `product_id` references `products`; cascade deletes; includes image path and sort order |
| `livestocks` | Livestock catalog | `livestock_category_id` references `livestock_categories`; breed, gender, age, health and publish fields |
| `livestock_images` | Livestock gallery records | `livestock_id` references `livestocks`; cascade deletes; includes image path and sort order |
| `site_settings` | Global farm and website settings | Farm identity, branding, homepage hero, contact details, social links and image source preferences |
| `media` | Spatie Media Library attachments | Polymorphic `model_type` / `model_id`, collection, file metadata and conversions |

### Supporting Laravel tables

- `sessions` stores database-backed user sessions.
- `password_reset_tokens` stores password reset records.
- `cache` and `cache_locks` support database caching.
- `jobs`, `job_batches`, and `failed_jobs` support queued jobs.

### Main relationships

```text
users 1 ─── * passkeys

categories 1 ─── * categories
categories 1 ─── * products

livestock_categories 1 ─── * livestock_categories
livestock_categories 1 ─── * livestocks

products 1 ─── * product_images
livestocks 1 ─── * livestock_images

model (categories, livestock_categories, products,
livestocks, or site settings) 1 ─── * media
```

## Available Commands

```bash
composer run dev       # Start the Laravel and frontend development servers
npm run build          # Build frontend assets
composer run lint      # Format PHP code with Pint
composer run test      # Run frontend checks and the Laravel test suite
php artisan migrate    # Run database migrations
php artisan db:seed    # Seed the database
```

## License

MIT
