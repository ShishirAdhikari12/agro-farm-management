# TerraFactum — Design System
**Document:** 03-design-system.md

**Version:** 1.0.0  
**Status:** Draft (Phase 0)  
**Project:** TerraFactum

---

# 1. Purpose

This document defines the visual language and reusable design principles for TerraFactum.

The goal is to create a timeless, modern, and trustworthy design system that works for:

- Agriculture Farms
- Livestock Farms
- Agrotourism Businesses
- Nurseries
- Dairy Farms
- Organic Brands

while remaining scalable for a future SaaS platform.

---

# 2. Design Philosophy

TerraFactum should feel:

- Natural
- Premium
- Modern
- Calm
- Trustworthy
- Human
- Spacious

It should avoid looking like:

- Government websites
- Old ERP software
- Generic WordPress themes
- Corporate dashboards
- Cheap agriculture templates

Instead, imagine a mix between:

- Apple
- Notion
- Linear
- Airbnb
- Stripe

with agriculture-inspired colors.

---

# 3. Design Principles

## 3.1 Simplicity First

Every page should have one clear purpose.

Avoid unnecessary visual noise.

Whitespace is a feature.

---

## 3.2 Content First

Images, products and stories should always receive more attention than UI elements.

The farm is the hero.

The UI is only the medium.

---

## 3.3 Accessibility

Design should be usable by everyone.

Minimum:

- WCAG AA
- Keyboard navigation
- Screen reader support
- Proper semantic HTML
- High color contrast

---

## 3.4 Mobile First

Majority of users will visit using mobile devices.

Design starts from:

Mobile

↓

Tablet

↓

Desktop

Never the opposite.

---

## 3.5 Performance

Beautiful means fast.

Target:

- Lighthouse 95+
- CLS < 0.1
- LCP < 2.5 sec
- Minimal JavaScript

---

# 4. Color Palette

## Primary

Earth Green

```css
#2F6B3A
```

Represents:

- Growth
- Agriculture
- Trust

---

## Secondary

Leaf Green

```css
#5E9C56
```

---

## Accent

Harvest Gold

```css
#D89B29
```

Used for:

- CTA
- Highlights
- Badges

---

## Neutral

Background

```css
#F8F7F4
```

---

Surface

```css
#FFFFFF
```

---

Border

```css
#E6E6E6
```

---

Primary Text

```css
#1F2937
```

---

Secondary Text

```css
#6B7280
```

---

Success

```css
#16A34A
```

---

Warning

```css
#F59E0B
```

---

Error

```css
#DC2626
```

---

# 5. Typography

## Heading Font

**Manrope**

Reason:

- Modern
- Friendly
- Excellent readability

---

## Body Font

**Inter**

Reason:

- Great UI font
- Excellent spacing
- Widely used

---

## Font Scale

H1

48px

---

H2

40px

---

H3

32px

---

H4

24px

---

H5

20px

---

Body Large

18px

---

Body

16px

---

Small

14px

---

Caption

12px

---

Font Weight

Regular

400

Medium

500

SemiBold

600

Bold

700

---

# 6. Spacing System

Use an 8-point grid.

Spacing tokens

```
4
8
12
16
24
32
40
48
64
80
96
128
```

Never use random spacing.

---

# 7. Border Radius

Small

```
8px
```

Medium

```
12px
```

Large

```
16px
```

Extra Large

```
24px
```

Cards should never have sharp edges.

---

# 8. Shadows

Keep shadows subtle.

Small

```
0 1px 3px rgba(0,0,0,.08)
```

Medium

```
0 6px 18px rgba(0,0,0,.08)
```

Large

```
0 12px 32px rgba(0,0,0,.12)
```

Avoid excessive elevation.

---

# 9. Layout

Maximum Content Width

```
1280px
```

Reading Width

```
720px
```

Section Padding

Desktop

```
96px
```

Tablet

```
72px
```

Mobile

```
48px
```

---

# 10. Grid

Desktop

12 Columns

Tablet

8 Columns

Mobile

4 Columns

---

# 11. Components

Initial reusable components

## Navigation

- Logo
- Menu
- CTA Button

---

## Buttons

Variants

- Primary
- Secondary
- Outline
- Ghost
- Danger

Sizes

- Small
- Medium
- Large

---

## Cards

- Product Card
- Animal Card
- Blog Card
- Gallery Card
- Service Card
- Testimonial Card

---

## Inputs

- Text
- Number
- Email
- Phone
- Date
- Select
- Textarea

---

## Badges

Examples

- Organic
- Available
- Sold Out
- Featured
- New

---

## Modals

Used for

- Booking
- Gallery
- Confirmations

---

## Toast

- Success
- Error
- Warning
- Info

---

# 12. Icon System

Library

Lucide Icons

Rules

- Outline icons
- Consistent stroke width
- 20–24px default

Avoid mixing icon libraries.

---

# 13. Imagery

Photography should feel:

- Real
- Bright
- Authentic
- Human

Avoid:

- Stock photos
- Artificial AI-looking images
- Over-saturated edits

Prioritize:

- Farm life
- Animals
- Farmers
- Visitors
- Nature
- Hills
- Local culture

---

# 14. Illustration Style

Minimal.

Flat.

Nature inspired.

No cartoon style.

---

# 15. Motion

Animation duration

Fast

150ms

Normal

250ms

Slow

350ms

Use animations only when they improve usability.

Examples

- Fade
- Slide
- Scale

Avoid excessive motion.

---

# 16. Dark Mode

Supported from Version 1.

Design tokens should support:

- Light
- Dark

No hardcoded colors.

---

# 17. Responsive Breakpoints

Mobile

```
0–639px
```

Tablet

```
640–1023px
```

Laptop

```
1024–1279px
```

Desktop

```
1280px+
```

---

# 18. SEO & Social Branding

Every page should support:

- Open Graph
- Twitter Cards
- Rich metadata
- Favicon
- Apple Touch Icon

Social preview should include:

- Farm image
- Farm logo
- Title
- Description

---

# 19. Brand Voice

TerraFactum communicates in a tone that is:

- Clear
- Honest
- Friendly
- Professional
- Simple

Avoid:

- Marketing buzzwords
- Technical jargon
- Overpromising

---

# 20. Future Design System Expansion

Later versions will include:

- Design Tokens
- Figma Component Library
- Tailwind Theme
- Animation Library
- Icon Guidelines
- Accessibility Checklist
- Dashboard Design Rules
- SaaS Design Patterns

---

# Design Statement

> TerraFactum is designed to bridge traditional agriculture with modern digital experiences. Every interface should feel calm, trustworthy, and connected to nature while delivering the speed, clarity, and polish expected from a modern SaaS platform.