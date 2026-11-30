# Oil Supply & Delivery Management System (Frontend)

> Enterprise Next.js web and mobile operations platform for petroleum procurement, live Leaflet GIS tanker tracking, automated ISO/OIML tax invoicing, e-POD custody transfer, and multi-role RBAC management.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Capacitor](https://img.shields.io/badge/Capacitor-Android_Ready-119EFF?logo=capacitor&logoColor=white)](https://capacitorjs.com/)

---

## Application Workflow & Role Architecture

```mermaid
flowchart TD
    Landing["Public Portal & Live Market Ticker"] --> Auth["Multi-Role Auth & Stateless OTP Recovery"]
    Auth -->|"Customer"| Cust["Retail Marketplace, Multi-Item Cart & Sandbox Payment Gateway"]
    Auth -->|"Dealer"| Deal["Wholesale Refinery Procurement & Stock Reserve"]
    Auth -->|"Supplier"| Sup["Refinery Catalog Publishing & Order Dispatch"]
    Auth -->|"Deliveryman"| Deliv["Haversine Nearby Orders, GPS Ping & 4-Digit e-POD"]
    Auth -->|"Admin"| Adm["System Monitoring, User CRUD & Deliveryman Approval"]
    Cust & Deal & Sup & Deliv & Adm --> Radar["Live Leaflet GIS Fleet Radar & Pusher Realtime Chat"]
```

---

## Core Platform Capabilities

### 1. Live Fleet GPS Radar & IoT Telematics (`components/uber-map-tracker.tsx`)
- Interactive **Leaflet GIS** map tracking road tankers along depot-to-destination corridors with automated driver simulation and live Haversine ETA calculation.
- Real-time telemetry readout displaying tanker speed (km/h), cargo temperature (°C), tank pressure (Bar), Coriolis flowmeter discharge rate (LPM), and ullage fill percentage.

### 2. Automated Petroleum Tax Invoicing & Bill of Lading (BOL)
- Generates official petroleum tax invoices and e-POD Bills of Lading formatted to **ISO 9001:2015** and **OIML R 117-1** custody transfer standards.
- Itemizes base barrel/liter volume, HazMat handling surcharges, promotional/bulk discounts (`OIL10`, `PETRO20`, `WELCOME50`, `FLAT100`), and dual-signature verification with native PDF print export.

### 3. Multi-Role RBAC Dashboard & Mobile-First Ergonomics (`app/dashboard/page.tsx`)
- Dedicated workflows for **Customers**, **Dealers**, **Suppliers**, **Delivery Personnel**, and **Admins**.
- **Phone & Touch Optimized**: Responsive 2-column mobile metric cards, bottom-sheet modals, 16px iOS zoom-safe form controls, safe-area inset padding, and a persistent 5-tab mobile bottom navigation dock.
- **WCAG 2.2 AA Accessibility**: Keyboard-navigable `tablist`/`tabpanel` ARIA roles, skip-to-content bypass link, `:focus-visible` high-contrast focus rings, `aria-live="polite"` status announcements, and `prefers-reduced-motion` support.

### 4. Defense-in-Depth Frontend Security
- **HTTP Security Headers (`next.config.ts`)**: Enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: geolocation=(self), camera=(), microphone=()`.
- **API Route Rate Limiting & XSS Sanitization (`proxy.ts`, `app/api/*`)**: Per-IP sliding-window rate limiting on `/api/*` endpoints plus server-side HTML/script stripping and payload bounds validation on `/api/messages` and `/api/reviews`.

---

## Quick Start

### 1. Local Development

```bash
# Install dependencies
npm install

# Start development server on http://localhost:5000 (or 3000)
npm run dev

# Type-check and build for production
npx tsc --noEmit
npm run build
```

### 2. Environment Configuration

Create `.env.local` in the root directory:

```env
NEXT_PUBLIC_API_ENDPOINT=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:5000
NEXT_PUBLIC_PUSHER_KEY=your_pusher_key
NEXT_PUBLIC_PUSHER_CLUSTER=ap1
```

### 3. Docker Container Deployment

```bash
# Build production multi-stage image (runs as non-root user with healthcheck)
docker build -t osdms-frontend .
docker run -p 5000:5000 osdms-frontend
```
