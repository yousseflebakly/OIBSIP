# 🍕 PizzaCraft — Full-Stack Pizza Delivery Application

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-REST_API-black?logo=express)
![Payment](https://img.shields.io/badge/Payment-Demo_Mode-orange)

## Overview

PizzaCraft is a full-stack pizza ordering and delivery
management application developed as part of the Oasis
Infobyte Web Development & Designing Internship.

The platform provides a complete customer ordering
experience, including account registration, email
verification, pizza customization, shopping cart,
checkout, simulated payments, and live order tracking.

It also includes a dedicated administration dashboard
for managing orders, monitoring inventory, updating
stock levels, and receiving automated low-stock
email notifications.

## Internship Information

| Field | Details |
| --- | --- |
| Organization | Oasis Infobyte |
| Track | Web Development & Designing |
| Level | Level 3 |
| Task | Pizza Delivery Full-Stack Application |
| Project | PizzaCraft |
| Developer | Youssef Elbakly |

## Key Features

### Customer Experience

- Secure account registration and login.
- Email verification and verification email resending.
- Forgot password and secure password reset.
- Browse eight predefined pizza varieties.
- Build a fully customized pizza.
- Choose from five pizza bases.
- Choose from five pizza sauces.
- Select from four cheese options.
- Select from six vegetable toppings.
- Dynamic pizza price calculation.
- Shopping cart and order summary.
- Delivery information validation.
- Mock payment success, failure, and cancellation.
- Order history and live order tracking.
- Responsive user interface.

### Administration Dashboard

- Dedicated administrator login.
- Role-based access control.
- Dashboard with order and revenue statistics.
- Inventory management for 20 ingredients.
- Manual stock adjustments.
- Configurable low-stock thresholds.
- Ingredient availability management.
- Order filtering and pagination.
- Order status management.
- Automated low-stock email notifications.

### Order Tracking

Customers can follow their orders through the
following stages:

```mermaid
flowchart LR
    A[Order Received] --> B[In Kitchen]
    B --> C[Sent to Delivery]
    C --> D[Delivered]
```

Order status updates are retrieved automatically
through periodic API polling without requiring
manual page refreshes.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Routing | React Router |
| State Management | React Context API |
| Forms | React Hook Form, Zod |
| HTTP Client | Axios |
| Icons | Lucide React |
| Styling | CSS, Responsive Design |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Email | Nodemailer, SMTP |
| Payments | Mock Payment, Razorpay SDK |
| Security | Helmet, CORS, Express Rate Limit |
| Background Tasks | Node.js Background Schedulers |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    C[Customer Interface] --> F[React Frontend]
    A[Admin Dashboard] --> F
    F --> API[Express REST API]

    API --> AUTH[Authentication Service]
    API --> ORD[Order Service]
    API --> PAY[Payment Service]
    API --> INV[Inventory Service]

    AUTH --> DB[(MongoDB Atlas)]
    ORD --> DB
    PAY --> DB
    INV --> DB

    PAY --> MOCK[Mock Payment]
    PAY --> RZP[Razorpay Test Integration]

    BG[Background Schedulers] --> DB
    BG --> SMTP[SMTP Email Service]
    AUTH --> SMTP
```

## Project Structure

```text
WebDev-L3-PizzaDelivery/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## Getting Started

### Prerequisites

- A compatible Node.js LTS release.
- npm.
- Git.
- MongoDB Atlas account or a MongoDB replica set.
- SMTP credentials for email functionality.

MongoDB must support transactions because inventory
reservation and payment processing use database
transactions.

### 1. Clone the Repository

```bash
git clone https://github.com/yousseflebakly/OIBSIP.git
cd OIBSIP/WebDev-L3-PizzaDelivery
```

### 2. Install Backend Dependencies

```bash
cd backend
npm ci
```

Create a `.env` file using `backend/.env.example`.

Configure the MongoDB connection string, JWT secret,
SMTP credentials, and administrator credentials.

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Use a unique administrator password containing at
least 12 characters and no more than 72 UTF-8 bytes.

For Gmail SMTP, use an app password where supported
rather than your regular account password.

### 3. Seed the Database

Run the following commands from the backend directory:

```bash
npx tsx src/scripts/seed-admin.ts
npx tsx src/scripts/seed-ingredients.ts
npx tsx src/scripts/seed-pizzas.ts
```

These scripts initialize:

- One verified administrator account.
- Twenty pizza ingredients.
- Eight predefined pizza varieties.

New ingredients receive an initial stock quantity
of 100 and a low-stock threshold of 20.

Existing records are preserved by the seed scripts.

The administrator seed does not overwrite an existing
administrator password.

### 4. Start the Backend

```bash
npm run dev
```

Backend URL:

http://localhost:5000

Health check:

http://localhost:5000/api/health

### 5. Configure and Start the Frontend

Open a second terminal from the project directory.

```bash
cd frontend
npm ci
```

Create a `.env` file using `frontend/.env.example`.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

## Application Routes

| Route | Description |
| --- | --- |
| `/login` | Customer login |
| `/register` | Customer registration |
| `/verify-email` | Email verification |
| `/forgot-password` | Password recovery |
| `/reset-password` | Password reset |
| `/resend-verification` | Resend verification email |
| `/` | Customer home and pizza menu |
| `/build-pizza` | Custom pizza builder |
| `/cart` | Shopping cart |
| `/checkout` | Checkout and payment |
| `/orders` | Customer order history |
| `/orders/:orderId` | Live order tracking |
| `/admin/login` | Administrator login |
| `/admin` | Administration dashboard |

## REST API Overview

All API endpoints are served under `/api`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | Backend health check |
| POST | `/auth/register` | Register customer |
| POST | `/auth/login` | Customer login |
| POST | `/auth/admin/login` | Administrator login |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password` | Reset password |
| GET | `/auth/me` | Authenticated user information |
| GET | `/pizzas` | Pizza catalog |
| GET | `/ingredients` | Available ingredients |
| POST | `/orders` | Create order |
| GET | `/orders` | Customer orders |
| GET | `/orders/:orderId` | Customer order details |
| GET | `/payments/config` | Payment configuration |
| POST | `/payments/initiate` | Initialize payment |
| POST | `/payments/mock/complete` | Complete mock payment |
| POST | `/payments/verify` | Verify Razorpay payment |
| GET | `/admin/overview` | Dashboard statistics |
| GET | `/admin/inventory` | Inventory overview |
| PATCH | `/admin/inventory/:id` | Update inventory |
| GET | `/admin/orders` | Manage orders |
| PATCH | `/admin/orders/:id/status` | Update order status |

Protected endpoints require a valid JWT and the
appropriate user role.

## Payment Integration

PizzaCraft supports two payment modes.

### Mock Payment Mode

Mock mode is the default configuration and does not
require external payment credentials.

```env
PAYMENT_MODE=mock
```

It supports:

- Successful payment simulation.
- Failed payment simulation.
- Payment cancellation.
- Inventory reservation and release.
- Order confirmation.
- Duplicate payment protection.

No real money is charged.

### Razorpay Test Mode

The backend includes Razorpay SDK integration,
payment order creation, signature verification,
captured payment validation, and a background
payment reconciliation mechanism.

To configure the integration:

```env
PAYMENT_MODE=razorpay
RAZORPAY_KEY_ID=your_test_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
```

Valid Razorpay test credentials are required.

**Important:** End-to-end Razorpay testing could not
be completed because account registration was not
available for the developer's location.

The demonstrated payment workflow therefore uses
mock payment mode.

Razorpay integration is implemented but has not been
validated against the external payment gateway.

## Inventory Management

Inventory is managed through transactional
reservation and payment processing.

```mermaid
flowchart TD
    A[Create Order] --> B[Initialize Payment]
    B --> C[Reserve Inventory]
    C --> D{Payment Result}
    D -->|Success| E[Consume Reservation]
    E --> F[Confirm Order]
    D -->|Mock Failure or Cancellation| G[Release Inventory]
    G --> H[Cancel Order]
    D -->|Mock Reservation Expired| I[Scheduled Cleanup]
    I --> G
```

Inventory quantities are reduced when stock is
reserved. Successful payments finalize the
reservation without deducting stock a second time.

Failed, cancelled, and expired mock payment
reservations release their reserved inventory.

Administrators can adjust stock quantities,
availability, and low-stock thresholds.

## Automated Email Notifications

Nodemailer and SMTP are used for:

- Account verification emails.
- Password reset emails.
- Low-stock administrator notifications.

A background scheduler periodically checks
ingredient stock against configured thresholds.

Low-stock notification records help prevent
repeated alerts for the same low-stock condition.

The default checking interval is five minutes.

## Security

The application implements:

- JWT-based authentication.
- Role-based authorization.
- bcrypt password hashing.
- Hashed verification and password reset tokens.
- JWT invalidation following password resets.
- Server-side request validation using Zod.
- Authentication and payment rate limiting.
- Helmet security headers.
- Configured CORS restrictions.
- Server-side price calculation.
- Customer order ownership checks.
- Order creation idempotency.
- Transactional inventory operations.
- Razorpay payment signature verification.
- Environment-based secret management.

Actual environment files must never be committed
to the repository.

## Performance Optimization

The frontend implements:

- Route-based lazy loading.
- JavaScript code splitting.
- React Suspense loading states.
- Production asset bundling.
- Reduced-motion preferences.
- Keyboard focus indicators.

The route-based code splitting reduced the largest
JavaScript bundle from approximately 500.20 kB
to 334.58 kB, a reduction of approximately 33.1%.

These figures represent build output sizes rather
than measured real-user loading performance.

## Build and Validation

From the project directory:

```bash
npm --prefix backend run build
npm --prefix frontend run lint
npm --prefix frontend run build
```

Production validation results:

| Check | Result |
| --- | --- |
| Backend TypeScript compilation | Passed |
| Frontend ESLint | Passed |
| Frontend TypeScript compilation | Passed |
| Frontend Vite production build | Passed |
| Route-based code splitting | Implemented |
| Mock payment workflow | Manually tested |
| Razorpay gateway end-to-end testing | Not completed |

The project currently relies on manual functional
testing and build-time validation. A comprehensive
automated test suite is not included.

## Screenshots

### Authentication

| Login | Registration |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Registration](docs/screenshots/register.png) |

### Customer Experience

#### Home Page

![Home Page](docs/screenshots/home.png)

#### Pizza Menu

![Pizza Menu](docs/screenshots/pizza-menu.png)

#### Custom Pizza Builder

![Pizza Builder](docs/screenshots/pizza-builder.png)

#### Shopping Cart

![Shopping Cart](docs/screenshots/cart.png)

### Checkout & Payment

#### Checkout

![Checkout](docs/screenshots/checkout.png)

| Mock Payment | Payment Success |
| --- | --- |
| ![Mock Payment](docs/screenshots/mock-payment.png) | ![Payment Success](docs/screenshots/payment-success.png) |

### Live Order Tracking

![Order Tracking](docs/screenshots/order-tracking.png)

### Administration Dashboard

#### Dashboard Overview

![Admin Overview](docs/screenshots/admin-overview.png)

#### Inventory Management

![Inventory Management](docs/screenshots/admin-inventory.png)

#### Order Management

![Order Management](docs/screenshots/admin-orders.png)

### Automated Low Stock Notifications

![Low Stock Email](docs/screenshots/low-stock-email.png)

### Mobile Responsive Design

<p align="center">
  <img src="docs/screenshots/mobile-view.png"
       alt="Mobile Responsive Design"
       width="350" />
</p>
## Known Limitations

- External Razorpay payment testing requires
  supported account registration and test credentials.
- Mock payments do not represent real transactions.
- Order tracking uses polling rather than WebSockets.
- Razorpay reservation expiry and recovery require
  further gateway-specific validation.
- Payment initialization protection is currently
  scoped to a single backend process.
- Email notification delivery depends on SMTP
  availability.
- Comprehensive automated testing, accessibility
  auditing, and production deployment hardening
  remain future improvements.

This application is an internship and portfolio
project, not a certified production payment system.

## Future Improvements

- Complete Razorpay gateway testing.
- Add verified payment webhooks.
- Distributed payment locking.
- Automated unit and integration tests.
- End-to-end browser testing.
- WebSocket-based order updates.
- Production deployment and monitoring.
- Advanced inventory analytics.

## Author

**Youssef Elbakly**

Frontend Developer | Computer Science Graduate

GitHub:
https://github.com/yousseflebakly

## Acknowledgements

Developed as part of the Oasis Infobyte
Web Development & Designing Internship.

---

**PizzaCraft — Great pizza. Delivered fresh.**