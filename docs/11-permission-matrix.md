# TerraFactum — Permission Matrix
**Document:** 11-permission-matrix.md

**Version:** 1.0.0  
**Status:** Draft (Phase 0)  
**Project:** TerraFactum

---

# 1. Purpose

This document defines the authorization structure for TerraFactum.

The permission system controls:

- Who can access information
- Who can create content
- Who can modify data
- Who can manage farm operations

The system is designed using Role-Based Access Control (RBAC).

---

# 2. Authorization Philosophy

TerraFactum permissions follow:

```
User
  ↓
Role
  ↓
Permissions
  ↓
Actions
```

Example:

```
Admin

has permission:

products.create

therefore:

can create products
```

---

# 3. Role Hierarchy

## Version 1 Roles

```
Administrator

Farm Manager

Staff

Customer
```

---

## Future SaaS Roles

```
Platform Owner

Farm Owner

Farm Manager

Editor

Staff

Customer
```

---

# 4. Role Definitions

## Administrator

Full control over one farm.

Responsibilities:

- Manage products
- Manage livestock
- Manage content
- Manage users
- Manage settings
- View analytics

---

## Farm Manager

Operational management.

Responsibilities:

- Manage products
- Manage bookings
- Manage livestock
- Manage content

Cannot:

- Manage administrators
- Change critical settings

---

## Staff

Daily operational tasks.

Responsibilities:

- View information
- Update assigned records

Cannot:

- Delete important data
- Manage users
- Change settings

---

## Customer

Public user.

Can:

- View products
- Make bookings
- Manage own profile

Cannot:

- Access administration
- Modify farm data

---

# 5. Permission Naming Convention

Format:

```
module.action
```

Examples:

```
products.view

products.create

products.update

products.delete
```

---

# 6. Permission Actions

Standard actions:

```
view

create

update

delete

manage
```

---

# 7. Product Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| products.view | ✅ | ✅ | ✅ | Public |
| products.create | ✅ | ✅ | ❌ | ❌ |
| products.update | ✅ | ✅ | Limited | ❌ |
| products.delete | ✅ | ❌ | ❌ | ❌ |

---

# 8. Livestock Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| livestock.view | ✅ | ✅ | ✅ | Public |
| livestock.create | ✅ | ✅ | ❌ | ❌ |
| livestock.update | ✅ | ✅ | Limited | ❌ |
| livestock.delete | ✅ | ❌ | ❌ | ❌ |

---

# 9. Services Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| services.view | ✅ | ✅ | ✅ | Public |
| services.create | ✅ | ✅ | ❌ | ❌ |
| services.update | ✅ | ✅ | ❌ | ❌ |
| services.delete | ✅ | ❌ | ❌ | ❌ |

---

# 10. Agrotourism Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| packages.view | ✅ | ✅ | ✅ | Public |
| packages.create | ✅ | ✅ | ❌ | ❌ |
| packages.update | ✅ | ✅ | ❌ | ❌ |
| packages.delete | ✅ | ❌ | ❌ | ❌ |

---

# 11. Booking Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| bookings.view_all | ✅ | ✅ | Limited | ❌ |
| bookings.view_own | ❌ | ❌ | ❌ | ✅ |
| bookings.create | ❌ | ❌ | ❌ | ✅ |
| bookings.update_status | ✅ | ✅ | Limited | ❌ |
| bookings.delete | ✅ | ❌ | ❌ | ❌ |

---

# 12. Blog Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| blog.view | ✅ | ✅ | ✅ | Public |
| blog.create | ✅ | ✅ | Limited | ❌ |
| blog.update | ✅ | ✅ | Limited | ❌ |
| blog.delete | ✅ | ❌ | ❌ | ❌ |

---

# 13. Gallery Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| gallery.view | ✅ | ✅ | ✅ | Public |
| gallery.upload | ✅ | ✅ | Limited | ❌ |
| gallery.delete | ✅ | ❌ | ❌ | ❌ |

---

# 14. Media Library Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| media.view | ✅ | ✅ | ✅ | ❌ |
| media.upload | ✅ | ✅ | Limited | ❌ |
| media.delete | ✅ | ❌ | ❌ | ❌ |

---

# 15. User Management Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| users.view | ✅ | ❌ | ❌ | Own Profile |
| users.create | ✅ | ❌ | ❌ | ❌ |
| users.update | ✅ | ❌ | ❌ | Own Profile |
| users.delete | ✅ | ❌ | ❌ | ❌ |

---

# 16. Settings Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| settings.view | ✅ | Limited | ❌ | ❌ |
| settings.update | ✅ | ❌ | ❌ | ❌ |

---

# 17. Analytics Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| analytics.view | ✅ | ✅ | ❌ | ❌ |

---

# 18. SEO Permissions

| Permission | Admin | Manager | Staff | Customer |
|---|---|---|---|---|
| seo.view | ✅ | Limited | ❌ | ❌ |
| seo.update | ✅ | ❌ | ❌ | ❌ |

---

# 19. Permission Summary

| Module | Admin | Manager | Staff | Customer |
|-|-|-|-|-|
| Products | Full | Manage | View | Public |
| Livestock | Full | Manage | View | Public |
| Services | Full | Manage | View | Public |
| Bookings | Full | Manage | Limited | Own |
| Blog | Full | Manage | Limited | View |
| Gallery | Full | Manage | Limited | View |
| Users | Full | No | No | Own |
| Settings | Full | Limited | No | No |
| Analytics | Full | View | No | No |

---

# 20. Laravel Implementation

Recommended:

```
spatie/laravel-permission
```

Example:

Role:

```
Administrator
```

Permissions:

```
products.create
products.update
products.delete
```

Usage:

```php
$user->can('products.create');
```

---

# 21. Policy Structure

Policies should exist for major entities.

Example:

```
Policies/

ProductPolicy.php

BookingPolicy.php

MediaPolicy.php

FarmPolicy.php
```

Example:

```php
public function update(User $user, Product $product)
{
    return $user->farm_id === $product->farm_id;
}
```

---

# 22. Farm Isolation Rule

Critical rule:

A user can only access data belonging to their farm.

Example:

```
User
 |
 farm_id = 1


Product
 |
 farm_id = 1
```

Allowed.

---

```
User
 |
 farm_id = 1


Product
 |
 farm_id = 2
```

Denied.

---

# 23. Future SaaS Permissions

Platform level:

```
farms.manage

subscriptions.manage

billing.manage

platform.users.manage
```

Farm level:

```
farm.settings.manage

farm.members.manage

farm.content.manage
```

---

# Permission Statement

> TerraFactum uses a farm-centric role-based permission system where every action is controlled by roles, permissions, and farm ownership. This ensures secure data isolation today while providing a clear path toward a multi-farm SaaS platform in the future.