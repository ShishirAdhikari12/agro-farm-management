# TerraFactum — Folder Structure
**Document:** 10-folder-structure.md

**Version:** 1.0.0  
**Status:** Draft (Phase 0)  
**Project:** TerraFactum

---

# 1. Purpose

This document defines the recommended folder structure for the TerraFactum application.

The structure follows:

- Laravel 13 conventions
- Inertia.js architecture
- React frontend organization
- Domain-driven organization
- Future SaaS scalability

The goal is to keep the codebase maintainable as TerraFactum grows from a single farm platform into a multi-farm SaaS product.

---

# 2. High-Level Structure

```
terrafactum/

├── app/
├── bootstrap/
├── config/
├── database/
├── public/
├── resources/
├── routes/
├── storage/
├── tests/
├── docs/
├── package.json
├── composer.json
└── .env
```

---

# 3. Application Directory

```
app/
```

Contains Laravel backend logic.

```
app/

├── Actions/
├── Console/
├── Enums/
├── Events/
├── Exceptions/
├── Http/
├── Jobs/
├── Mail/
├── Models/
├── Notifications/
├── Policies/
├── Providers/
├── Services/
└── Support/
```

---

# 4. Models

Location:

```
app/Models/
```

Database entities.

Example:

```
Models/

├── Farm.php
├── User.php
├── Product.php
├── Category.php
├── Livestock.php
├── Booking.php
├── BlogPost.php
└── Media.php
```

---

# 5. Actions

Location:

```
app/Actions/
```

Contains single-purpose business operations.

Example:

```
Actions/

├── CreateProduct.php
├── UpdateBookingStatus.php
├── PublishBlogPost.php
└── UploadMedia.php
```

---

# 6. Services

Location:

```
app/Services/
```

Contains reusable business logic.

Example:

```
Services/

├── MediaService.php
├── BookingService.php
├── SEOService.php
└── NotificationService.php
```

---

# 7. Policies

Location:

```
app/Policies/
```

Authorization rules.

Example:

```
Policies/

├── ProductPolicy.php
├── BookingPolicy.php
├── MediaPolicy.php
└── FarmPolicy.php
```

Used with Laravel authorization.

---

# 8. Enums

Location:

```
app/Enums/
```

Application constants.

Example:

```
Enums/

├── UserRole.php
├── BookingStatus.php
├── ProductStatus.php
└── MediaType.php
```

---

# 9. HTTP Layer

Location:

```
app/Http/
```

Contains:

```
Http/

├── Controllers/
├── Middleware/
├── Requests/
└── Resources/
```

---

# 10. Controllers

Location:

```
app/Http/Controllers/
```

Organized by feature.

Recommended:

```
Controllers/

├── Public/
│   ├── HomeController.php
│   ├── ProductController.php
│   ├── BlogController.php
│   └── GalleryController.php
│
├── Dashboard/
│   ├── ProfileController.php
│   └── BookingController.php
│
└── Admin/
    ├── DashboardController.php
    ├── ProductController.php
    ├── UserController.php
    └── MediaController.php
```

---

# 11. Form Requests

Location:

```
app/Http/Requests/
```

Validation classes.

Example:

```
Requests/

├── StoreProductRequest.php
├── UpdateProductRequest.php
├── StoreBookingRequest.php
└── UpdateProfileRequest.php
```

---

# 12. Routes

Location:

```
routes/
```

Structure:

```
routes/

├── web.php
├── auth.php
├── dashboard.php
├── admin.php
└── console.php
```

Purpose:

```
web.php
    Public website

auth.php
    Authentication

dashboard.php
    Customer area

admin.php
    Admin panel
```

---

# 13. Inertia Pages

Location:

```
resources/js/Pages/
```

Frontend screens.

Structure:

```
Pages/

├── Home.jsx
├── About.jsx
│
├── Products/
│   ├── Index.jsx
│   └── Show.jsx
│
├── Blog/
│   ├── Index.jsx
│   └── Show.jsx
│
├── Dashboard/
│
└── Admin/
    ├── Dashboard.jsx
    ├── Products/
    ├── Users/
    └── Settings/
```

---

# 14. React Components

Location:

```
resources/js/Components/
```

Reusable UI components.

Structure:

```
Components/

├── UI/
│   ├── Button.jsx
│   ├── Card.jsx
│   ├── Modal.jsx
│   └── Input.jsx
│
├── Layouts/
│   ├── GuestLayout.jsx
│   ├── DashboardLayout.jsx
│   └── AdminLayout.jsx
│
├── Product/
├── Blog/
├── Gallery/
└── Booking/
```

---

# 15. Hooks

Location:

```
resources/js/Hooks/
```

Custom React hooks.

Example:

```
Hooks/

├── useForm.js
├── useModal.js
└── usePermissions.js
```

---

# 16. Styles

Location:

```
resources/css/
```

Structure:

```
css/

├── app.css
├── variables.css
└── components/
```

---

# 17. Database Structure

Location:

```
database/
```

Structure:

```
database/

├── migrations/
├── factories/
└── seeders/
```

---

# 18. Documentation

Location:

```
docs/
```

Project documentation.

Structure:

```
docs/

├── 01-product-requirements.md
├── 02-ui-ux-guidelines.md
├── 03-design-system.md
├── 04-brand-identity.md
├── 05-information-architecture.md
├── 06-wireframes.md
├── 07-database-schema.md
├── 08-er-diagram.md
├── 09-route-map.md
├── 10-folder-structure.md
├── 11-permission-matrix.md
├── 12-development-roadmap.md
└── 13-application-architecture.md
```

---

# 19. Storage Structure

Location:

```
storage/app/
```

Recommended:

```
storage/

├── public/

│   ├── farms/
│   ├── products/
│   ├── livestock/
│   ├── blog/
│   └── gallery/

└── private/
    ├── exports/
    └── backups/
```

---

# 20. Testing Structure

Location:

```
tests/
```

Structure:

```
tests/

├── Feature/
├── Unit/
└── Browser/
```

---

# 21. Future SaaS Considerations

The structure supports future modules:

```
app/

├── Domains/
│
├── Farm/
├── Billing/
├── Subscription/
├── Organization/
└── Integrations/
```

If TerraFactum becomes a larger SaaS platform, domain modules can be extracted without rewriting the application.

---

# 22. Folder Structure Principles

The project should follow:

- Laravel conventions first
- Feature-based organization
- Thin controllers
- Reusable components
- Clear separation of concerns
- Domain-driven growth

---

# Folder Structure Statement

> TerraFactum follows a Laravel-native architecture enhanced with domain organization and Inertia-powered React components. The structure prioritizes maintainability for the current farm platform while keeping a clear path toward future multi-farm SaaS expansion.