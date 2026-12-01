# Commerce OS – Frontend

A modern, full-featured e-commerce frontend for an online digital gadgets store, built with Next.js, React, and TypeScript.

Commerce OS is designed to provide a complete shopping experience, including product discovery, shopping cart, checkout, order tracking, and account management, alongside an administrative dashboard.

## Features

### Storefront

- Responsive homepage and product catalog
- Product search, filtering, and pagination
- Product detail pages with variant selection and image gallery
- Shopping cart with persistent state
- Checkout and order creation
- Mock payment flow for development and testing

### User Account

- Authentication and protected routes
- Order history and order details
- Address management
- Account dashboard

### Admin Dashboard

- Protected admin routes
- Product management
- Order management
- Order and payment status filtering
- Paginated order listing

## Tech Stack

| Category           | Technologies         |
| ------------------ | -------------------- |
| Framework          | Next.js              |
| UI Library         | React                |
| Language           | TypeScript           |
| Styling            | Tailwind CSS         |
| Server State       | TanStack Query       |
| Client State       | Zustand              |
| Forms & Validation | React Hook Form, Zod |
| Icons              | Lucide React         |
| Charts             | Recharts             |

## Project Architecture

The project follows a feature-based structure to keep components, hooks, services, and types organized by domain.

```text
src/
├── app/
│   ├── (home)/
│   ├── account/
│   ├── admin/
│   └── auth/
├── components/
│   ├── admin/
│   └── header/
├── features/
│   ├── auth/
│   ├── addresses/
│   ├── cart/
│   ├── checkout/
│   ├── orders/
│   └── products/
└── lib/
```

## Backend

The frontend communicates with a separate REST API backend built with Node.js, Express, Prisma, and PostgreSQL.

**Backend Repository:**  
[Commerce OS – Backend](https://github.com/AtefehGhanbarii/commerce-os-backend)

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm

### Installation

Clone the repository:

```bash
git clone https://github.com/AtefehGhanbarii/commerce-os.git
cd commerce-os
```

Install dependencies:

```bash
pnpm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Make sure the backend API is running before starting the frontend.

### Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Status

Commerce OS is actively under development. Features are being implemented incrementally, with a focus on maintainable architecture, real-world e-commerce workflows, and a responsive user experience.

## Author

**Atefeh Ghanbarii**

[GitHub Profile](https://github.com/AtefehGhanbarii)
