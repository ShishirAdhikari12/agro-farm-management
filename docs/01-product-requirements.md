# TerraFactum

## Product Requirements Document (PRD)

**Version:** 1.0 <br>
**Status:** Draft <br>
**Project Type:** Portfolio Project → Future SaaS Product <br>
**Author:** Shishir Adhikari <br>
**Last Updated:** 2026/11/19

---

# 1. Executive Summary

TerraFactum is a modern digital platform designed for agriculture and livestock businesses.

The first implementation of TerraFactum will be built for **Shirjanshil Agriculture & Livestock Farm**, a local farm located in the hills of Nepal. While Version 1 will serve a single farm, the system will be architected with future multi-tenancy in mind, allowing multiple farms to use the same platform without major architectural changes.

TerraFactum aims to help farms establish a professional online presence, showcase products and services, accept agrotourism bookings, publish blogs and galleries, and manage all website content through an intuitive administration panel.

---

# 2. Vision

To become the easiest and most modern digital platform for agriculture and livestock businesses.

---

# 3. Mission

Help farms connect with customers through beautiful, fast, SEO-friendly websites while providing an easy-to-use content management system that requires little technical knowledge.

---

# 4. Problem Statement

Many small farms rely solely on Facebook pages or word-of-mouth to promote their business.

Common challenges include:

- No professional website
- Difficult for customers to discover products
- No centralized product catalog
- No online booking system
- No gallery or storytelling platform
- Poor search engine visibility
- No easy way to manage website content

TerraFactum solves these problems through a modern web platform.

---

# 5. Goals

## Business Goals

- Increase online visibility
- Build trust with customers
- Promote products and services
- Encourage agrotourism
- Make farm information easy to find
- Improve customer inquiries

## Technical Goals

- Clean architecture
- Mobile-first design
- SEO optimized
- Fast performance
- Easy maintenance
- Future SaaS-ready architecture

---

# 6. Target Users

## Visitors

People looking for:

- Livestock
- Agricultural products
- Farm visits
- Agrotourism
- Educational tours

---

## Customers

Interested in:

- Buying products
- Contacting the farm
- Learning about available services

---

## Farm Owner

Needs to:

- Manage products
- Publish blogs
- Upload photos
- Accept bookings
- Update website information

---

## Farm Staff

Responsible for:

- Managing content
- Updating product availability
- Uploading galleries
- Responding to inquiries

---

# 7. Version 1 Scope

## Public Website

- Homepage
- About
- Products
- Product Detail
- Services
- Gallery
- Blog
- Blog Detail
- Farm Visit Booking
- Contact
- FAQ

---

## Administration

- Dashboard
- Product Management
- Category Management
- Blog Management
- Gallery Management
- Booking Management
- User Management
- Website Settings

---

## SEO

- Dynamic Meta Tags
- Open Graph Images
- Twitter Cards
- Structured Data
- XML Sitemap
- Robots.txt
- Canonical URLs
- Clean URLs

---

## Performance

- Optimized Images
- Lazy Loading
- Responsive Images
- Caching
- Fast Page Loads

---

# 8. Core Features

## Product Catalog

Display livestock and agricultural products with:

- Images
- Description
- Availability
- Category
- Price (optional)
- Inquiry button
- Social sharing

---

## Agrotourism Booking

Visitors can:

- Select a date
- Enter visitor information
- Choose visit purpose
- Submit booking request

Admin can:

- Approve bookings
- Reject bookings
- Manage schedules

---

## Blog

Publish educational and promotional articles.

Examples:

- Farming Tips
- Goat Care
- Rice Harvest
- Farm Life
- Seasonal Updates

---

## Gallery

Showcase:

- Photos
- Videos
- Seasonal albums
- Farm activities
- Livestock
- Harvests

---

## Contact System

Visitors can send inquiries directly through the website.

---

## Content Management

Non-technical users should be able to update all website content without touching code.

---

# 9. Product Principles

TerraFactum should always follow these principles.

## Mobile First

Most visitors will come from mobile devices.

---

## Simplicity

Easy for farm owners to use.

---

## Performance

Every page should load quickly.

---

## Accessibility

The website should be usable by everyone.

---

## SEO First

Every public page should be optimized for search engines and social sharing.

---

## Content Driven

Content should be manageable through the dashboard.

No hardcoded website content.

---

## SaaS Ready

Even though Version 1 serves one farm, the architecture should support multiple farms in the future.

---

# 10. Non-Goals (Version 1)

The following features are intentionally excluded:

- Online payments
- Product ordering
- Inventory management
- Delivery tracking
- Customer accounts
- Subscription billing
- Multi-tenancy
- AI chatbot
- SMS notifications
- Mobile application

These may be introduced in future versions.

---

# 11. Success Metrics

TerraFactum Version 1 is considered successful if it:

- Fully responsive
- Mobile-first
- SEO optimized
- Easy for farm owners to manage
- Fast loading
- Clean UI
- Modern design
- Production ready
- Portfolio quality

---

# 12. Future Roadmap

## Version 2

- Multi-tenancy
- Multiple farms
- Theme customization
- Farm-specific domains

---

## Version 3

- Subscription plans
- Billing
- Online payments
- Customer accounts

---

## Version 4

- Marketplace
- Inventory management
- Analytics
- Reporting
- SMS notifications
- Mobile application

---

# 13. First Client

The first implementation of TerraFactum will be developed for:

**Shirjanshil Agriculture & Livestock Farm**

This implementation serves as:

- The production website for the farm.
- The showcase project for TerraFactum.
- The reference implementation for future SaaS development.

---

# 14. Design Philosophy

Warm, Natural, and Trustworthy

TerraFactum should feel connected to nature without relying on clichés. The interface should use generous whitespace, earthy tones, high-quality photography, and clear typography. The experience should inspire trust and make visitors feel they are interacting with a genuine, professional farm rather than a generic business website.

---

# 15. Project Philosophy

TerraFactum is not just a website.

It is a digital platform designed to help agriculture and livestock businesses establish a modern online presence.

Every architectural decision should favor:

- Simplicity
- Scalability
- Maintainability
- Performance
- User Experience

Future expansion should require minimal architectural changes while preserving backward compatibility whenever possible.
