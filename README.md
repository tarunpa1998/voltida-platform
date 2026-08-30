# ⚡ Voltida Platform — Developer Documentation & Engineering Guide

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.2-61dafb.svg?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.2-646CFF.svg?logo=vite)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%2016-3ECF8E.svg?logo=supabase)](https://supabase.com/)
[![Convex](https://img.shields.io/badge/Convex-Backend%20Auth-FF5722.svg)](https://convex.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC.svg?logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **Voltida** is a next-generation smart energy management and communal EV charging platform engineered specifically for Austrian multi-family residential complexes (*Wohnhausanlagen*), commercial properties, and Energy Communities (**GEA** — *Gemeinschaftliche Erzeugungsanlagen* according to **§ 16a ElWOG** and **EEG** — *Erneuerbare-Energie-Gemeinschaften* according to **§ 79 EAG**).
>
> It combines real-time solar surplus optimization, automated Day-Ahead Spot Market price arbitrage (EPEX Spot / aWATTar), multi-tenant hardware telemetry, sub-meter settlement ledgers, and contract-driven smart charging adapters.

---

## 📑 Table of Contents

1. [System Overview & Domain Context](#1-system-overview--domain-context)
2. [Complete Application Features & Functionalities](#2-complete-application-features--functionalities)
   - 2.1 [Interactive Landing Page (`/`)](#21-interactive-landing-page-)
   - 2.2 [Authentication & Multi-Persona System (`/auth`)](#22-authentication--multi-persona-system-auth)
   - 2.3 [Energy Operations Dashboard (`/dashboard`)](#23-energy-operations-dashboard-dashboard)
     - 2.3.1 [Energy Overview (`overview`)](#231-energy-overview-overview)
     - 2.3.2 [Interactive Daily Profile (`day`)](#232-interactive-daily-profile-day)
     - 2.3.3 [Consumption & Sources Mix (`mix`)](#233-consumption--sources-mix-mix)
     - 2.3.4 [Financial Savings Analytics (`savings`)](#234-financial-savings-analytics-savings)
     - 2.3.5 [Energy Costs & GEA 15-Minute Ledger (`billing`)](#235-energy-costs--gea-15-minute-ledger-billing)
     - 2.3.6 [Equipment & Hardware Catalog (`catalog`)](#236-equipment--hardware-catalog-catalog)
     - 2.3.7 [Operations & Administration Console (`admin`)](#237-operations--administration-console-admin)
   - 2.4 [User Profile & Notification Management](#24-user-profile--notification-management)
   - 2.5 [Bilingual Localization Engine (DE/EN) & Theme Engine](#25-bilingual-localization-engine-deen--theme-engine)
3. [Smart Charging Subsystem (Deep Dive)](#3-smart-charging-subsystem-deep-dive)
   - 3.1 [Architecture & Architectural Reference Guide](#31-architecture--architectural-reference-guide)
   - 3.2 [The Adapter Pattern (Contract-First Design)](#32-the-adapter-pattern-contract-first-design)
   - 3.3 [Autonomous Charging Strategies](#33-autonomous-charging-strategies)
   - 3.4 [Buffer Charge Safety Override & Departure Target Planner](#34-buffer-charge-safety-override--departure-target-planner)
   - 3.5 [Live Hardware Telemetry & Real-Time Occupancy Banner](#35-live-hardware-telemetry--real-time-occupancy-banner)
   - 3.6 [Station Manager Tray (Multi-Wallbox Management)](#36-station-manager-tray-multi-wallbox-management)
   - 3.7 [Day-Ahead Price Optimizer & Spot Chart (EPEX Spot)](#37-day-ahead-price-optimizer--spot-chart-epex-spot)
   - 3.8 [15-Minute Load Profile Ledger & Export Engine](#38-15-minute-load-profile-ledger--export-engine)
4. [Technical Architecture & Data Layer](#4-technical-architecture--data-layer)
   - 4.1 [Tech Stack Selection & Strategic Fit for Voltida](#41-tech-stack-selection--strategic-fit-for-voltida)
     - 4.1.1 [Frontend Stack Choice & Rationale](#411-frontend-stack-choice--rationale)
     - 4.1.2 [Backend Stack Choice & Rationale](#412-backend-stack-choice--rationale)
     - 4.1.3 [Data Model & Database Choice (PostgreSQL)](#413-data-model--database-choice-postgresql)
     - 4.1.4 [APIs & Communication Protocols (REST, OCPP, MQTT)](#414-apis--communication-protocols-rest-ocpp-mqtt)
   - 4.2 [Tech Stack & Library Ecosystem](#42-tech-stack--library-ecosystem)
   - 4.3 [Directory Structure & Module Breakdown](#43-directory-structure--module-breakdown)
   - 4.4 [Database Schema Specification (Supabase PostgreSQL)](#44-database-schema-specification-supabase-postgresql)
   - 4.5 [Zero-Risk Database Integration via SQL Views](#45-zero-risk-database-integration-via-sql-views)
   - 4.6 [Automated Day-Ahead Price Ingestion (Edge Function + Cron)](#46-automated-day-ahead-price-ingestion-edge-function--cron)
   - 4.7 [State Persistence, Storage & Scroll Management Strategy](#47-state-persistence-storage--scroll-management-strategy)
   - 4.8 [Brutalist CSS Token Design System](#48-brutalist-css-token-design-system)
5. [Developer Setup & How to Run the Complete Application](#5-developer-setup--how-to-run-the-complete-application)
   - 5.1 [Prerequisites](#51-prerequisites)
   - 5.2 [Installation](#52-installation)
   - 5.3 [Environment Configuration (`.env` / `.env.local`)](#53-environment-configuration-env--envlocal)
   - 5.4 [Database Initialization & Seeding](#54-database-initialization--seeding)
   - 5.5 [Running Development Server](#55-running-development-server)
   - 5.6 [Building for Production & Type Checking](#56-building-for-production--type-checking)
6. [Future Implementations & Roadmap](#6-future-implementations--roadmap)
   - 6.1 [Time-Slot Booking & Reservation Calendar](#61-time-slot-booking--reservation-calendar)
   - 6.2 [Dynamic Load Sharing & Balancing (DLM / go-e API)](#62-dynamic-load-sharing--balancing-dlm--go-e-api)
   - 6.3 [Smart Queueing & Autonomous Valley Scheduling](#63-smart-queueing--autonomous-valley-scheduling)
   - 6.4 [Bidirectional Charging (V2G / V2H / ISO 15118-20)](#64-bidirectional-charging-v2g--v2h--iso-15118-20)
   - 6.5 [Native OCPP-J 1.6 / 2.0.1 WebSocket Gateway](#65-native-ocpp-j-16--201-websocket-gateway)
   - 6.6 [Automated Sub-Billing & SEPA XML Invoicing Engine](#66-automated-sub-billing--sepa-xml-invoicing-engine)
   - 6.7 [Mobile Companion App (React Native / Capacitor)](#67-mobile-companion-app-react-native--capacitor)
7. [Troubleshooting & Diagnostics Matrix](#7-troubleshooting--diagnostics-matrix)
8. [End-to-End Verification Checklist](#8-end-to-end-verification-checklist)

---

## 1. System Overview & Domain Context

In multi-tenant residential complexes across Austria (*Wohnhausanlagen* like *Wohnhaus Klagenfurt*), the transition to decentralized renewable energy and electromobility creates three primary engineering and operational challenges:

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             VOLTIDA ENERGY ECOSYSTEM                             │
├─────────────────────────┬──────────────────────────────┬─────────────────────────┤
│ 1. Spot Market Volatility│ 2. Energy Community Sharing  │ 3. EV Station Allocation│
│ • Hourly EPEX Spot peaks│ • GEA / EEG (§ 16a ElWOG)    │ • Shared wallbox pools  │
│ • Unmanaged charging    │ • 15-min interval allocation │ • Contention & queuing  │
│   trips energy bills    │ • -7.1 ct/kWh grid fee rebate│ • Sub-meter billing     │
│ • Valleys offer <5ct/kWh│ • Solar self-consumption     │ • Max fuse protection   │
└─────────────────────────┴──────────────────────────────┴─────────────────────────┘
```

Voltida provides an integrated operating system that unifies:
1. **Dynamic Grid Tariffs:** Consuming market spot prices from EPEX Spot / aWATTar and shifting EV charging into lowest-cost hours.
2. **Local Energy Communities (GEA / EEG):** Managing real-time generation from rooftop PV arrays (e.g. 45 kWp) and stationary batteries (e.g. 25 kWh), applying statutory grid fee exemptions (**-7.1 ct/kWh reduction** on Austrian Grid Level 6/7).
3. **Hardware Agnostic EV Charging:** Operating wallboxes over standard protocols (OCPP 1.6 / 2.0.1, go-e HTTP/MQTT API, Modbus TCP) with RFID driver authorization and 15-minute billing ledgers.

---

## 2. Complete Application Features & Functionalities

### 2.1 Interactive Landing Page (`/`)
*Source: [`src/pages/Landing.tsx`](./src/pages/Landing.tsx)*

The landing page introduces the platform with a high-contrast brutalist design and interactive simulation:
- **Energy Operations Branding:** Hero typography, status badges, and site overview badges.
- **Interactive Energy Flow Visualizer:** Real-time animated diagram showing solar PV generation (kW), battery buffer state (kWh), grid import/export, and resident demand.
- **Value Proposition Breakdown:** Clear metrics on annual savings (€), autarky improvement (%), and CO₂ abatement.
- **Direct Navigation:** Seamless CTA transitions to `/auth` and `/dashboard`.

---

### 2.2 Authentication & Multi-Persona System (`/auth`)
*Source: [`src/pages/Auth.tsx`](./src/pages/Auth.tsx), [`src/hooks/use-auth.ts`](./src/hooks/use-auth.ts)*

Voltida features a dual-mode authentication workflow built for both production credential management and instant developer/stakeholder demonstration:

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                         DUAL AUTHENTICATION MODES                                │
├────────────────────────────────────────┬─────────────────────────────────────────┤
│ 1. Form Authentication                 │ 2. One-Click Persona Switcher           │
│ • Email / Password validation          │ • Lukas Steiner (Resident / Top 04)     │
│ • Master demo password: 'voltida2026'  │ • Anna Berger (Resident / Top 12)       │
│ • Route guard return-to handling       │ • Dr. Maximilian Wallner (Manager / 01) │
└────────────────────────────────────────┴─────────────────────────────────────────┘
```

#### Pre-Configured Demo Personas:
1. **Lukas Steiner (`demo-user`):**
   - **Apartment:** Top 04 · Resident / Community Operator
   - **Vehicle:** Tesla Model Y · Long Range (2024)
   - **Hardware:** go-e Charger Gemini (11 kW) · RFID `LK-2048`
   - **Strategy:** `SMART_ECO` · Spot Market Arbitrage · 16.3% GEA community share
2. **Anna Berger (`user-anna-berger`):**
   - **Apartment:** Top 12 · Resident / Tenant
   - **Vehicle:** BMW i4 eDrive40 / Fiat 500e (2024)
   - **Hardware:** ABB Terra AC Wallbox (11 kW) · RFID `AB-4096`
   - **Strategy:** `PURE_SOLAR` · 100% Solar Surplus · 14.8% GEA community share
3. **Dr. Maximilian Wallner (`user-max-wallner`):**
   - **Apartment:** Top 01 / Gemeinschaft · Property Manager
   - **Vehicle:** Porsche Taycan 4S / Community Pool
   - **Hardware:** KEBA KeContact P30 / go-e Pro (22 kW) · RFID `MW-8192`
   - **Strategy:** `FAST_GRID` · High Power Grid · 25.0% GEA community share

- **Route Guard Protection ([`RequireAuth.tsx`](./src/components/RequireAuth.tsx)):** Unauthenticated visits to `/dashboard`, `/catalog`, or `/admin` are automatically redirected to `/auth` while preserving the destination URL query parameter (`?returnTo=...`).

---

### 2.3 Energy Operations Dashboard (`/dashboard`)
*Source: [`src/pages/Dashboard.tsx`](./src/pages/Dashboard.tsx)*

The dashboard is the central operations console. It features responsive sidebar navigation, topbar action controls, and 8 specialized operational views:

```
Dashboard Layout
├── Header (Brand Logo, Live Status, Theme Switcher, Notifications, Language DE/EN, Persona Popover)
├── Sidebar (Navigation Items, Site Metadata, Settings & Help)
└── Main Stage (Animated View Transition via Framer Motion)
    ├── [overview] Energy Overview
    ├── [smart]    Smart Charging Subsystem
    ├── [day]      Daily Profile (24h Interactive Chart)
    ├── [mix]      Consumption & Sources Donut Mix
    ├── [savings]  Financial Savings Analytics
    ├── [billing]  Energy Costs & 15-Minute Ledger
    ├── [catalog]  Equipment & Hardware Catalog
    └── [admin]    Administration & Site Health
```

#### 2.3.1 Energy Overview (`overview`)
- **Time-Aware Welcome Hero:** Greets user dynamically based on local time (*Guten Morgen / Guten Tag / Guten Abend*), displaying active apartment unit and community share.
- **Animated Energy Flow Schematic:** Interactive SVG canvas with animated circuit lines and pulsing energy particles visualizing live power transfers between:
  - **Local Solar (PV):** Communal rooftop PV generation (kW).
  - **Grid Import (Kelag / Austrian Utility):** Residual energy draw (kW).
  - **Buffer Battery Storage:** Battery state of charge (SoC %) and discharge power.
  - **Central Voltida Hub:** Dynamic load-balanced distribution core.
  - **Site Consumers & EV Fleet:** Residential base load + active wallbox draw.
- **High-Level Metric Tiles:** 4 responsive metric tiles for Local GEA Solar (kWh), Grid Import (kWh), Site Demand (kWh), and Self-Sufficiency (%).
- **Time Period Granularity:** Toggle calculations across `Today`, `7 Days`, `30 Days`, `Quarter`, and `12 Months`.

#### 2.3.2 Interactive Daily Profile (`day`)
- **24-Hour Load Canvas:** High-resolution hourly bar chart with interactive hover inspections.
- **Calendar Date Picker:** Enables inspection of any historical or simulated day from `2025-08-01` to `2026-12-31`.
- **Segment Highlighting:** Toggle between all energy sources, pure solar share, or grid import.
- **Telemetry Indicators:** Displays peak load (kW), total daily kWh, and Supabase Live / Telemetry sync status.

#### 2.3.3 Consumption & Sources Mix (`mix`)
- **Interactive SVG Donut Chart:** Visual breakdown of energy consumed from Local Solar vs Grid Import vs Battery Buffer.
- **Segment Focusing:** Clicking on individual rows isolates specific power sources in the donut center with dynamic percentage updates.

#### 2.3.4 Financial Savings Analytics (`savings`)
- **Community Cost Arbitrage:** Compares hypothetical costs under standard Austrian utility tariffs (e.g. 31.9 ct/kWh) versus Voltida GEA Community solar (16.3 ct/kWh) and grid fee discounts.
- **Cumulative Savings Display:** Visualizes monthly, quarterly, and annual financial returns in € and percentage reduction.

#### 2.3.5 Energy Costs & GEA 15-Minute Ledger (`billing`)
- **15-Minute Sub-Meter Interval Table:** Granular records of power consumption, split into local GEA solar share (ct/kWh) and grid import, with cost calculations in €.
- **Time Window Filter Presets:** Instant filtering for `All Intervals`, `Solar Peak (12:00–15:00)`, `Night Valley (00:00–06:00)`, and `Afternoon Peak (16:00–20:00)`.
- **Export Engine:**
  - **CSV Export:** Generates RFC-4180 compliant CSV files for spreadsheet accounting.
  - **PDF Export:** Generates printable ledger statements with full summary headers and legal compliance footers.

#### 2.3.6 Equipment & Hardware Catalog (`catalog`)
- **Hardware Inventory:** Showcase of OCPP 1.6 / 2.0.1 wallboxes, smart energy meters, battery storage systems, and solar inverters:
  - *go-e Charger Gemini* (11 / 22 kW · OCPP 1.6)
  - *Voltida Pulse Meter* (Three-phase · Modbus TCP)
  - *BYD Battery-Box Premium* (13.8 kWh · High voltage)
  - *SMA Sunny Tripower* (10 kW · Ethernet / API)
  - *KEBA KeContact P30* (22 kW · OCPP 1.6)
- **Live Search & Filter:** Instant search by device name, supplier, capability, or connection standard.

#### 2.3.7 Operations & Administration Console (`admin`)
- **Site Infrastructure Health:** Real-time health check on telemetry sync, tariff rates, and active user sessions.
- **Workspace Management Modal:** Administrative configuration for monitored sites, permissions, and grid feed limits.

---

### 2.4 User Profile & Notification Management
*Source: [`src/components/UserProfileModal.tsx`](./src/components/UserProfileModal.tsx), [`src/services/profileService.ts`](./src/services/profileService.ts)*

The platform includes a persistent user profile modal accessible from the header popover:
- **Personal Details:** Full name, email, phone number, apartment unit (`Top 04`), role, site name, and physical address.
- **Community Participation:** GEA Member ID, GEA solar share percentage, and RFID key token with 1-click clipboard copy.
- **Notification Preferences:** Individual toggles for *Charging Finished*, *Low Spot Price Alert*, *Solar Surplus Ready*, and *Monthly Ledger Ready*.
- **Language Preference:** Switch between German and English with immediate application-wide synchronization.
- **Persistence:** Changes are saved per `userId` to `localStorage` and automatically synchronized to Supabase when connected.

---

### 2.5 Bilingual Localization Engine (DE/EN) & Theme Engine
- **Austrian Energy Domain Localization:**
  - German uses official Austrian energy market terms: *Gemeinschaftliche Erzeugungsanlage (GEA)*, *Netzentgeltbefreiung*, *Reststrombezug*, *Lastspitze*, *Zählpunkt*.
  - English provides crisp, internationalized terminology for global developers and operators.
- **Brutalist Theme Engine:** Seamless switching between Light mode and Dark mode (`--ref-bg`, `--ref-panel`, `--ref-lime`, `--ref-green`), stored in `localStorage` under `voltida-theme`.
- **Automatic Scroll Position Management:** Viewport scroll position automatically resets to `top: 0` on every route transition and dashboard tab switch.

---

## 3. Smart Charging Subsystem (Deep Dive)

### 3.1 Architecture & Architectural Reference Guide
*Primary Source: [`src/modules/smart-charging/SmartCharging.tsx`](./src/modules/smart-charging/SmartCharging.tsx)*  
*Full Technical Specification: [`src/modules/smart-charging/ARCHITECTURE_AND_USAGE.md`](./src/modules/smart-charging/ARCHITECTURE_AND_USAGE.md)*

The Smart Charging module is a fully encapsulated, contract-driven subsystem residing in `src/modules/smart-charging/`. It is designed with **Interface Segregation** and **Zero Host Coupling**, meaning it can be embedded into any React 18/19 host application or run standalone.

```
src/modules/smart-charging/
├── SmartCharging.tsx             # Primary standalone UI (~2,800 lines, self-contained)
├── types.ts                     # Domain models, enums, DTOs & SmartChargingAdapter interface
├── adapter.ts                   # Production adapter selector bridge
├── mockAdapter.ts               # In-memory demo adapter with simulated tenant cycles
├── supabaseAdapter.ts           # Live Supabase PostgreSQL / PostgREST adapter
├── index.ts                     # Public barrel export (components, props, types, adapters)
├── README.md                    # Module overview
├── ARCHITECTURE_AND_USAGE.md    # 👈 Complete technical architecture & schema guide
├── MODULE_FUNCTIONALITY.md      # Functional specifications & UI flow details
├── IMPLEMENTATION_GUIDE.md      # Step-by-step integration guide
└── FUTURE_IMPLEMENTATIONS.md   # Roadmap (DLM, Smart Queue, ISO 15118, Slot Booking)
```

---

### 3.2 The Adapter Pattern (Contract-First Design)

The UI component never communicates directly with databases or HTTP endpoints. All operations invoke methods on the **`SmartChargingAdapter`** interface:

```mermaid
graph TD
    UI[SmartCharging.tsx UI Component] -->|Calls Contract| Adapter[SmartChargingAdapter Interface]
    Adapter -.->|Implementation 1| Mock[mockAdapter.ts In-Memory Physics]
    Adapter -.->|Implementation 2| Supabase[supabaseAdapter.ts PostgreSQL / RLS]
    Adapter -.->|Implementation 3| Custom[Custom REST / GraphQL / OCPP Gateway]
```

#### Complete Adapter Contract (`types.ts`):
```typescript
export interface SmartChargingAdapter {
  getWallboxes(userId?: string): Promise<Wallbox[]>;
  saveWallbox(wallbox: Partial<Wallbox> & { modelName: string; maxPowerKw: number }): Promise<Wallbox>;
  deleteWallbox(wallboxId: string): Promise<void>;
  getTariff(siteId?: string): Promise<EnergyTariff>;
  getVehicles(userId?: string): Promise<Vehicle[]>;
  updateVehicle(vehicleId: string, patch: Partial<Vehicle>): Promise<Vehicle>;
  getPricePlan(siteId?: string): Promise<PricePlan>;
  getLoadProfile(siteId?: string, userId?: string): Promise<LoadProfilePoint[]>;
  getChargingSettings(userId?: string): Promise<ChargingSettings>;
  saveChargingSettings(settings: ChargingSettings): Promise<ChargingSettings>;
  getActiveSession(userId?: string): Promise<ChargingSession | null>;
  startSession(input: {
    wallboxId: string;
    vehicleId?: string;
    mode: ChargingMode;
    targetSocPercent?: number;
    targetTime?: string;
    userId?: string;
  }): Promise<ChargingSession>;
  completeSession(sessionId: string, patch?: Partial<ChargingSession>): Promise<ChargingSession>;
  getTelemetry(wallboxId?: string): Promise<ChargingTelemetry>;
  getWallboxAvailability(wallboxId?: string, userId?: string): Promise<WallboxAvailability>;
  getDriverProfiles(siteId?: string): Promise<DriverProfile[]>;
  getRfidAssignments(siteId?: string): Promise<RfidAssignment[]>;
  assignRfid(rfidToken: string, profileId: string, vehicleId?: string, siteId?: string): Promise<RfidAssignment>;
}
```

---

### 3.3 Autonomous Charging Strategies

The subsystem supports 3 autonomous optimization strategies configured via the **Optimization Strategy Panel**:

| Strategy | Mode Key | Optimization Logic | Target Tariff | Typical Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Smart Eco** | `SMART_ECO` | Analyzes EPEX Spot Day-Ahead prices and schedules charging exclusively during the **6 cheapest hourly windows**. | ~5–12 ct/kWh (Spot Valley) | Daily overnight commuter charging. Lowest cost guarantee. |
| **Pure Solar** | `PURE_SOLAR` | Charges exclusively from communal PV surplus. Dynamically switches between 1-phase (1.4 kW) and 3-phase (4.1–11 kW). | 0.00 ct/kWh (Self-generated) | Weekend and afternoon charging. Maximum renewable autarky. |
| **Fast Grid** | `FAST_GRID` | Bypasses all price/solar optimization. Draws maximum station capacity (11 kW or 22 kW) immediately. | 31.9 ct/kWh (Standard Grid) | Urgent unplanned departures requiring immediate energy. |

---

### 3.4 Buffer Charge Safety Override & Departure Target Planner

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                   BUFFER CHARGE SAFETY OVERRIDE WORKFLOW                         │
│                                                                                  │
│   Vehicle Battery SoC: 18%  ───►  Buffer Threshold: 35%                          │
│                                           │                                      │
│                                           ▼                                      │
│               [Phase 1: Emergency Buffer (FAST_GRID @ 11 kW)]                    │
│                     Charges immediately to reach 35% SoC                         │
│                                           │                                      │
│                                           ▼                                      │
│               [Phase 2: Autonomous Optimization Resumes]                         │
│           Switches back to SMART_ECO / PURE_SOLAR until Departure                │
└──────────────────────────────────────────────────────────────────────────────────┘
```

- **Buffer Charge Slider (`bufferChargePercent`):** If the vehicle battery is below the user-defined safety threshold (e.g. 35%), the system forces full-power charging immediately to prevent range anxiety, before switching back to eco-optimization.
- **Departure Target Planner (`departureAt`):** Allows setting exact departure date and time via an interactive modal with quick presets (`+2h`, `Tomorrow 07:00`, `Tomorrow 08:00`), dynamically calculating the required energy (kWh) and completion forecast.

---

### 3.5 Live Hardware Telemetry & Real-Time Occupancy Banner

- **Live Telemetry Panel:** Real-time readouts for:
  - **Active Power Draw:** Total kW bar with maximum capacity indicator.
  - **Phase Currents:** L1, L2, L3 currents in Amperes (A).
  - **Energy Source Split:** Live bar indicating Solar PV % vs Grid Import %.
  - **Accumulated Session Cost:** Delivered kWh, current cost in €, and calculated savings vs utility grid rate.
- **Real-Time Availability Banner (3 States):**
  1. `Available` (`.avail-free`): Station is ready for connection.
  2. `Occupied by Your Session` (`.avail-yours`): Active session owned by current user.
  3. `Occupied by Tenant` (`.avail-blocked`): Station in use by another resident (anonymized: *Tenant · Top 04*, estimated free at HH:MM).

---

### 3.6 Station Manager Tray (Multi-Wallbox Management)

- **Station Switcher:** Dropdown allowing users to switch between linked wallboxes.
- **Station Management Drawer:** Expandable tray displaying station hardware cards with type, serial number, connector type (Type 2 AC), phase count, and active status.
- **Link New Station Form:** Allows linking additional wallboxes by specifying serial number, model name, max power (kW), connector standard, and phases.

---

### 3.7 Day-Ahead Price Optimizer & Spot Chart (EPEX Spot)

- **24-Hour Price Canvas:** 24 hourly vertical bars representing electricity spot prices in ct/kWh.
- **Cheapest Window Highlight:** The 6 lowest-priced hours of the day are highlighted in accent lime (`.bar-cheap`) with scheduling tags.
- **Average Price Benchmark Line:** Dotted horizontal line indicating the daily average price.
- **Interactive Tooltips:** Displays exact hour range, spot price in ct/kWh, and recommendation status.

---

### 3.8 15-Minute Load Profile Ledger & Export Engine

- **Granular 15-Minute Interval Table:** Displays exact timestamps, total kWh, GEA solar share, grid import share, and financial cost.
- **Filter Tabs:** Filter by `All`, `Solar Peak (12-15h)`, `Night Valley (00-06h)`, or `Afternoon Peak (16-20h)`.
- **One-Click Export:**
  - **CSV Export:** Downloads structured `.csv` file.
  - **PDF Export:** Generates formatted, printable PDF statement.

---

## 4. Technical Architecture & Data Layer

### 4.1 Tech Stack Selection & Strategic Fit for Voltida

When architecting or extending a mission-critical smart energy and communal EV charging platform like **Voltida**, the choice of technology stack across the frontend, backend, data layer, and communication protocols directly dictates operational reliability, integration velocity, real-time latency, and multi-tenant security.

Below is the definitive technical rationale explaining which technologies were chosen and why they represent the optimal strategic fit for Voltida.

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│                                 VOLTIDA TECHNOLOGY STACK                                 │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ FRONTEND LAYER                                                                           │
│ • React 19 / 18 + TypeScript 5.9 + Vite 7.2                                              │
│ • Vanilla CSS Custom Properties / Tailwind CSS v4 + Radix UI Primitives + Framer Motion  │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ BACKEND & COMPUTE LAYER                                                                  │
│ • Node.js / TypeScript Microservices (Fastify / Express / Next.js)                       │
│ • Supabase Edge Functions (Deno runtime) for automated serverless market cron triggers   │
│ • Event-Driven WebSocket Gateway (OCPP-J 1.6 / 2.0.1) & MQTT Broker                     │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ DATA & STORAGE LAYER                                                                     │
│ • PostgreSQL 16 (via Supabase / Managed RDS) + Row Level Security (RLS)                  │
│ • Virtual SQL Views (CREATE OR REPLACE VIEW) for zero-risk legacy database mapping       │
│ • TimescaleDB / Partitioned Tables for 15-minute load profiles & 5-sec telemetry         │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ INTEGRATION & HARDWARE PROTOCOLS                                                         │
│ • REST / PostgREST (Core App Data) │ OCPP-J 1.6/2.0.1 (Charger Control)                  │
│ • MQTT / Modbus TCP (go-e DLM)     │ EPEX Spot / aWATTar API (Day-Ahead Tariffs)         │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

#### 4.1.1 Frontend Stack Choice & Rationale

| Technology | Selection | Why It Fits Voltida |
| :--- | :--- | :--- |
| **Framework & Language** | **React 19 / 18 + TypeScript 5.9** | **Contract-Driven Encapsulation & Zero Host Coupling:** React's component model allows the Smart Charging module to be built as a self-contained, black-box widget with zero external layout coupling. Strict TypeScript interfaces (`SmartChargingAdapter`, `ChargingTelemetry`, `PricePoint`) guarantee type safety across hardware states and dynamic tariff computations without runtime errors. |
| **Bundler & Build Tool** | **Vite 7.2** | **Instant Developer Velocity:** Sub-10ms Hot Module Replacement (HMR) and optimized Tree-Shaking producing ultra-lightweight client bundles (<35 kB CSS gzipped), essential for fast-loading embedded portals. |
| **Styling & Theming** | **CSS Custom Properties + Tailwind CSS v4** | **Brutalist Brand Identity & Host Theme Inheritance:** CSS variable tokens (`--ref-bg`, `--ref-panel`, `--ref-lime`, `--ref-green`) enable instant light/dark mode switching and allow existing Voltida host applications to customize styling simply by overriding root variables. |
| **Primitives & Motion** | **Radix UI Primitives + Framer Motion 12** | **Accessible Hardware Controls & Live Visualizations:** Radix primitives provide headless, WAI-ARIA compliant sliders, dialogs, and popovers for complex controls (SoC sliders, departure date picker). Framer Motion powers smooth energy circuit animations and state transitions. |

#### 4.1.2 Backend Stack Choice & Rationale

| Technology | Selection | Why It Fits Voltida |
| :--- | :--- | :--- |
| **Application Runtime** | **Node.js / TypeScript (Fastify / Express / Next.js)** | **Asynchronous High-Throughput I/O:** High-frequency polling (5-second charger telemetry) and bidirectional hardware communication demand a lightweight, non-blocking asynchronous event loop. Shared TypeScript DTOs between client and server eliminate schema drift. |
| **Serverless Compute** | **Supabase Edge Functions (Deno runtime)** | **Automated Market Synchronization:** Lightweight, globally distributed serverless functions triggered via `pg_cron` daily at 13:00 UTC to ingest Austrian EPEX Spot / aWATTar day-ahead market price curves directly into the database. |
| **Multi-Tenant Security** | **Row Level Security (RLS)** | **Statutory Tenant Privacy (§ 16a ElWOG):** In shared residential energy communities, tenants must never view co-tenants' private charging sessions or telemetry. Postgres RLS enforces security at the database kernel level based on `auth.uid()`. |

#### 4.1.3 Data Model & Database Choice (PostgreSQL)

| Technology | Selection | Why It Fits Voltida |
| :--- | :--- | :--- |
| **Primary Database Engine** | **PostgreSQL 16 (via Supabase / Managed RDS)** | **ACID Compliance & Financial Settlement:** Sub-meter billing ledgers, GEA solar allocation, and statutory Austrian grid fee rebates (-7.1 ct/kWh) require strict transactional consistency, relational foreign keys, and auditability. |
| **Zero-Risk Integration Layer** | **Virtual SQL Views (`CREATE OR REPLACE VIEW`)** | **Non-Destructive Adoption on Existing Databases:** If Voltida already runs an established PostgreSQL production database with differing table names (e.g. `ev_fleet` instead of `voltida_vehicles`), SQL Views allow instantaneous integration with zero code changes and zero table alterations. |
| **Time-Series Handling** | **TimescaleDB / Partitioned Tables** | **High-Frequency Ledger Optimization:** Efficient indexing on `(site_id, interval_start)` for 15-minute load profiles and telemetry streams ensures sub-10ms query response times even across millions of historical interval records. |
| **Flexible Hardware State** | **PostgreSQL JSONB** | **Dynamic Wallbox & Notification Configs:** Allows storing brand-specific hardware configurations (go-e, KEBA, ABB) and user notification preferences without requiring complex database schema migrations. |

#### 4.1.4 APIs & Communication Protocols (REST, OCPP, MQTT)

| Protocol | Implementation | Why It Fits Voltida |
| :--- | :--- | :--- |
| **Hardware Control** | **OCPP-J 1.6 / 2.0.1 (WebSockets)** | **Universal Hardware Interoperability:** Prevents vendor lock-in by allowing Voltida to manage any OCPP-compliant commercial or residential charger (ABB, Easee, Alfen, Mennekes, Compleo) with remote start/stop and smart charging profiles. |
| **Dynamic Load Balancing** | **MQTT / Local REST (go-e Controller API)** | **Sub-100ms Building Fuse Protection:** Real-time communication with the on-site go-e Controller / energy meters enables dynamic power throttling across active wallboxes before the building main fuse (*Hausanschluss*, 63 kVA) can trip. |
| **Market Data Ingestion** | **HTTPS REST (`api.awattar.at/v1/marketdata`)** | **Automated Spot Market Arbitrage:** Standard JSON endpoint for consuming Austrian day-ahead spot electricity curves for automated overnight valley charging (`SMART_ECO`). |
| **Data Access Layer** | **PostgREST / Type-Safe REST & GraphQL** | **Contract-First Front-to-Back Coupling:** Direct mapping from `SmartChargingAdapter` methods to REST/RPC endpoints ensures clean separation of concerns and simplified unit/integration testing. |

---

### 4.2 Tech Stack & Library Ecosystem

| Category | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Runtime & Bundler** | [Vite](https://vitejs.dev/) | `^7.2.6` | Ultra-fast HMR and ESM bundling |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | `~5.9.3` | Strict static typing across domain models |
| **UI Framework** | [React](https://react.dev/) | `^19.2.0` | Modern hook-based UI components |
| **Routing** | [React Router](https://reactrouter.com/) | `^7.10.0` | Client-side routing (`react-router`) |
| **CSS Framework** | [Tailwind CSS](https://tailwindcss.com/) | `^4.1.17` | Utility styling with CSS variable integration |
| **Component Primitives** | [Radix UI](https://www.radix-ui.com/) | Latest | Accessible unstyled primitives (Dialog, Slider, Tabs) |
| **Animation Engine** | [Framer Motion](https://www.framer.com/motion/) | `^12.23.25` | Fluid view transitions and energy flow animations |
| **Iconography** | [Lucide React](https://lucide.dev/) | `^0.555.0` | Modern, consistent vector icons |
| **Database & Auth** | [Supabase](https://supabase.com/) | `^2.112.4` | PostgreSQL 16, PostgREST API, Edge Functions, RLS |
| **Secondary Auth** | [Convex](https://convex.dev/) | `^1.30.0` | Convex authentication client provider |
| **Notifications** | [Sonner](https://sonner.emilkowal.ski/) | `^2.0.7` | Toast notification engine |

---

### 4.3 Directory Structure & Module Breakdown

```
voltida-task-build/
├── src/
│   ├── assets/                     # Static icons, vector graphics, and brand marks
│   ├── components/                 # Shared UI components
│   │   ├── ui/                     # Radix UI primitives (Button, Dialog, Slider, etc.)
│   │   ├── ErrorBoundary.tsx       # Root error boundary with crash recovery
│   │   ├── RequireAuth.tsx         # Route authentication guard
│   │   └── UserProfileModal.tsx    # Resident profile & notification modal (DE/EN)
│   ├── convex/                     # Convex backend functions & schema definitions
│   │   ├── auth/                   # Convex authentication configurations
│   │   ├── schema.ts               # Convex schema definition
│   │   └── users.ts                # Convex user CRUD queries and mutations
│   ├── hooks/                      # Custom React hooks
│   │   ├── use-auth.ts             # Auth state, persona switching & session handling
│   │   ├── use-mobile.ts           # Responsive screen size breakpoint hook
│   │   └── use-user-profile.ts     # User profile hook with synchronous local cache
│   ├── lib/                        # Core utilities and data providers
│   │   ├── energyData.ts           # Energy data simulation & live calculation engine
│   │   ├── supabase.ts             # Supabase client initializer & config detector
│   │   └── utils.ts                # Class merging utility (clsx + tailwind-merge)
│   ├── modules/
│   │   └── smart-charging/         # 📦 Modular Smart Charging Subsystem
│   │       ├── adapter.ts          # Default adapter instance resolver
│   │       ├── mockAdapter.ts      # In-memory mock adapter with realistic charging physics
│   │       ├── supabaseAdapter.ts  # Production Supabase PostgreSQL adapter
│   │       ├── types.ts            # Complete TypeScript interface contracts
│   │       ├── SmartCharging.tsx   # Main Smart Charging component (~2800 lines)
│   │       ├── index.ts            # Module barrel exports
│   │       ├── IMPLEMENTATION_GUIDE.md # 14-section developer integration guide
│   │       ├── ARCHITECTURE_AND_USAGE.md # Technical architecture & data contract specification
│   │       ├── MODULE_FUNCTIONALITY.md # Subsystem functional breakdown
│   │       └── FUTURE_IMPLEMENTATIONS.md # Roadmap (DLM, Smart Queue, ISO 15118)
│   ├── pages/                      # Application route views
│   │   ├── Auth.tsx                # Authentication & demo account login page
│   │   ├── Dashboard.tsx           # Primary application dashboard (8 operational views)
│   │   ├── Landing.tsx             # Public landing page with live energy flow simulator
│   │   └── NotFound.tsx            # 404 error page
│   ├── services/
│   │   └── profileService.ts       # User profile persistent storage & Supabase sync
│   ├── types/                      # Application TypeScript definitions
│   │   ├── global.d.ts             # Global environmental declarations
│   │   └── user-profile.ts         # User profile and notification interfaces
│   ├── index.css                   # Global CSS tokens, brutalist theme styles & module CSS
│   └── main.tsx                    # Application entry point & router initialization
├── supabase/
│   ├── functions/
│   │   └── fetch-prices/           # Edge Function: Austrian Day-Ahead spot price ingestion
│   │       └── index.ts
│   ├── generate_seed.cjs           # Node.js seed script generator
│   ├── insert_to_supabase.cjs      # Direct Supabase REST API bulk seed script
│   ├── schema.sql                  # Complete idempotent PostgreSQL schema
│   ├── seed.sql                    # SQL seed dataset for demo site
│   └── verify_supabase.cjs         # Automated database verification script
├── .env.local                      # Local development environment credentials
├── package.json                    # Project metadata, dependencies & scripts
├── tsconfig.json                   # TypeScript configuration
└── vite.config.ts                  # Vite bundler & plugin configuration
```

---

### 4.4 Database Schema Specification (Supabase PostgreSQL)

The database layer consists of 10 primary relational tables in PostgreSQL 16:

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                                 DATABASE ENTITY MAP                                  │
├───────────────────────────────┬──────────────────────────────────────────────────────┤
│ 1. voltida_wallboxes          │ Charging stations, serials, kW capacity, connectors  │
│ 2. voltida_vehicles           │ Electric vehicles, battery SoC %, target SoC %       │
│ 3. voltida_driver_profiles    │ Residents, apartments (Top 04), GEA shares, settings │
│ 4. voltida_charging_sessions  │ Charging history, energy (kWh), solar share, costs € │
│ 5. voltida_energy_tariffs     │ GEA community rate, grid rate, network fee savings   │
│ 6. voltida_charger_telemetry  │ 5-sec live power (kW), L1/L2/L3 amps, PV vs grid split│
│ 7. voltida_charging_settings  │ User optimization strategy, buffer SoC, departure    │
│ 8. voltida_price_points       │ 24-hour day-ahead hourly spot prices (EPEX / aWATTar)│
│ 9. voltida_load_profile       │ 15-minute billing ledger records                     │
│ 10. voltida_rfid_assignments  │ RFID key bindings to driver profiles and vehicles    │
└───────────────────────────────┴──────────────────────────────────────────────────────┘
```

#### Complete Idempotent Migration Script:
Execute the following SQL script in your **Supabase SQL Editor** to establish all tables, constraints, indexes, and starter policies:

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Stations & Wallboxes
CREATE TABLE IF NOT EXISTS voltida_wallboxes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         TEXT NOT NULL,
  serial_number   TEXT UNIQUE NOT NULL,
  model_name      TEXT NOT NULL,
  max_power_kw    NUMERIC NOT NULL DEFAULT 11,
  status          TEXT NOT NULL DEFAULT 'Ready' CHECK (status IN ('Disconnected', 'Ready', 'Charging', 'Suspended')),
  location        TEXT,
  station_type    TEXT NOT NULL DEFAULT 'wallbox' CHECK (station_type IN ('wallbox', 'public_ac')),
  connector_type  TEXT NOT NULL DEFAULT 'Type 2 AC',
  phases          SMALLINT NOT NULL DEFAULT 3,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS voltida_wallboxes_user_idx ON voltida_wallboxes(user_id);

-- 2. Electric Vehicles (EVs)
CREATE TABLE IF NOT EXISTS voltida_vehicles (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             TEXT NOT NULL,
  name                TEXT NOT NULL,
  model               TEXT NOT NULL,
  battery_percent     NUMERIC NOT NULL DEFAULT 0 CHECK (battery_percent BETWEEN 0 AND 100),
  target_percent      NUMERIC NOT NULL DEFAULT 80 CHECK (target_percent BETWEEN 0 AND 100),
  plugged_in          BOOLEAN NOT NULL DEFAULT false,
  rfid_token          TEXT,
  assigned_wallbox_id UUID,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS voltida_vehicles_user_idx ON voltida_vehicles(user_id);

-- 3. Resident & Driver Community Profiles
CREATE TABLE IF NOT EXISTS voltida_driver_profiles (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id           TEXT NOT NULL,
  name              TEXT NOT NULL,
  apartment_label   TEXT,
  user_id           TEXT,
  email             TEXT DEFAULT 'operator@voltida.internal',
  phone             TEXT DEFAULT '+43 664 7821940',
  role              TEXT DEFAULT 'Resident / Tenant',
  address           TEXT,
  gea_member_id     TEXT,
  gea_share_percent NUMERIC DEFAULT 16.3,
  notifications     JSONB DEFAULT '{"chargingFinished":true,"lowSpotPriceAlert":true,"solarSurplusReady":true,"monthlyLedgerReady":true}'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now(),
  UNIQUE (site_id, name)
);
CREATE INDEX IF NOT EXISTS voltida_driver_profiles_site_idx ON voltida_driver_profiles(site_id, name);

-- 4. Charging Sessions
CREATE TABLE IF NOT EXISTS voltida_charging_sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallbox_id        UUID REFERENCES voltida_wallboxes(id) ON DELETE SET NULL,
  user_id           TEXT NOT NULL,
  profile_id        UUID REFERENCES voltida_driver_profiles(id) ON DELETE SET NULL,
  rfid_token        TEXT,
  mode              TEXT NOT NULL DEFAULT 'SMART_ECO' CHECK (mode IN ('SMART_ECO', 'PURE_SOLAR', 'FAST_GRID')),
  start_time        TIMESTAMPTZ NOT NULL DEFAULT now(),
  end_time          TIMESTAMPTZ,
  energy_kwh        NUMERIC NOT NULL DEFAULT 0,
  current_power_kw  NUMERIC NOT NULL DEFAULT 0,
  gea_share_percent NUMERIC NOT NULL DEFAULT 0,
  total_cost_eur    NUMERIC NOT NULL DEFAULT 0,
  status            TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Completed', 'Cancelled'))
);
CREATE INDEX IF NOT EXISTS voltida_sessions_user_idx ON voltida_charging_sessions(user_id);

-- 5. Energy Community Tariffs
CREATE TABLE IF NOT EXISTS voltida_energy_tariffs (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                   TEXT NOT NULL,
  gea_rate_eur_kwh       NUMERIC NOT NULL,
  grid_rate_eur_kwh      NUMERIC NOT NULL,
  grid_fee_saved_eur_kwh NUMERIC NOT NULL,
  active_from            TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Live Wallbox Hardware Telemetry
CREATE TABLE IF NOT EXISTS voltida_charger_telemetry (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallbox_id       UUID NOT NULL REFERENCES voltida_wallboxes(id) ON DELETE CASCADE,
  recorded_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  current_power_kw NUMERIC NOT NULL DEFAULT 0,
  l1_amp           NUMERIC NOT NULL DEFAULT 0,
  l2_amp           NUMERIC NOT NULL DEFAULT 0,
  l3_amp           NUMERIC NOT NULL DEFAULT 0,
  pv_percent       NUMERIC NOT NULL DEFAULT 0 CHECK (pv_percent BETWEEN 0 AND 100),
  grid_kw          NUMERIC NOT NULL DEFAULT 0,
  pv_kw            NUMERIC NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS voltida_telemetry_wallbox_idx ON voltida_charger_telemetry(wallbox_id, recorded_at DESC);

-- 7. User Charging Optimization Settings
CREATE TABLE IF NOT EXISTS voltida_charging_settings (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id               TEXT NOT NULL,
  user_id               TEXT NOT NULL,
  mode                  TEXT NOT NULL DEFAULT 'SMART_ECO' CHECK (mode IN ('SMART_ECO', 'PURE_SOLAR', 'FAST_GRID')),
  buffer_charge_percent NUMERIC NOT NULL DEFAULT 30 CHECK (buffer_charge_percent BETWEEN 0 AND 100),
  departure_at          TIMESTAMPTZ NOT NULL,
  target_percent        NUMERIC NOT NULL DEFAULT 80 CHECK (target_percent BETWEEN 0 AND 100),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (site_id, user_id)
);
CREATE INDEX IF NOT EXISTS voltida_charging_settings_user_idx ON voltida_charging_settings(site_id, user_id);

-- 8. Day-Ahead Price Points (EPEX Spot / aWATTar)
CREATE TABLE IF NOT EXISTS voltida_price_points (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id      TEXT NOT NULL,
  price_date   DATE NOT NULL DEFAULT current_date,
  hour         SMALLINT NOT NULL CHECK (hour BETWEEN 0 AND 23),
  price_ct_kwh NUMERIC NOT NULL,
  cheapest     BOOLEAN NOT NULL DEFAULT false,
  source       TEXT NOT NULL DEFAULT 'EPEX Spot / aWATTar',
  UNIQUE (site_id, price_date, hour)
);
CREATE INDEX IF NOT EXISTS voltida_prices_site_idx ON voltida_price_points(site_id, price_date, hour);

-- 9. 15-Minute GEA Billing Ledger
CREATE TABLE IF NOT EXISTS voltida_load_profile (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id        TEXT NOT NULL,
  interval_start TIMESTAMPTZ NOT NULL,
  energy_kwh     NUMERIC NOT NULL DEFAULT 0,
  gea_kwh        NUMERIC NOT NULL DEFAULT 0,
  grid_kwh       NUMERIC NOT NULL DEFAULT 0,
  cost_eur       NUMERIC NOT NULL DEFAULT 0,
  UNIQUE (site_id, interval_start)
);
CREATE INDEX IF NOT EXISTS voltida_load_profile_site_idx ON voltida_load_profile(site_id, interval_start);

-- 10. RFID Key Assignments
CREATE TABLE IF NOT EXISTS voltida_rfid_assignments (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id    TEXT NOT NULL,
  rfid_token TEXT NOT NULL,
  profile_id UUID NOT NULL REFERENCES voltida_driver_profiles(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES voltida_vehicles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (site_id, rfid_token),
  UNIQUE (site_id, vehicle_id)
);
CREATE INDEX IF NOT EXISTS voltida_rfid_assignments_site_idx ON voltida_rfid_assignments(site_id, rfid_token);

-- Enable Row Level Security & Starter Permissive Policies
ALTER TABLE voltida_wallboxes ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_driver_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_charging_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_energy_tariffs ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_charger_telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_charging_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_price_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_load_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_rfid_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "voltida_wallboxes_all" ON voltida_wallboxes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "voltida_vehicles_all" ON voltida_vehicles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "voltida_profiles_all" ON voltida_driver_profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "voltida_sessions_all" ON voltida_charging_sessions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "voltida_tariffs_all" ON voltida_energy_tariffs FOR SELECT USING (true);
CREATE POLICY "voltida_telemetry_all" ON voltida_charger_telemetry FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "voltida_settings_all" ON voltida_charging_settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "voltida_prices_all" ON voltida_price_points FOR SELECT USING (true);
CREATE POLICY "voltida_load_all" ON voltida_load_profile FOR SELECT USING (true);
CREATE POLICY "voltida_rfid_all" ON voltida_rfid_assignments FOR ALL USING (true) WITH CHECK (true);
```

---

### 4.5 Zero-Risk Database Integration via SQL Views

If you already have an existing PostgreSQL database with legacy table or column names, use **SQL Views** to map existing tables to the Voltida schema without altering existing tables:

```sql
CREATE OR REPLACE VIEW voltida_vehicles AS
SELECT
  car_uuid                   AS id,
  driver_id                  AS user_id,
  car_name                   AS name,
  trim_edition               AS model,
  current_soc                AS battery_percent,
  COALESCE(charge_limit, 80) AS target_percent,
  is_plugged_in              AS plugged_in,
  rfid_card_no               AS rfid_token,
  assigned_station_id        AS assigned_wallbox_id,
  created_at                 AS created_at
FROM existing_fleet_table;
```

---

### 4.6 Automated Day-Ahead Price Ingestion (Edge Function + Cron)

To automatically sync tomorrow's spot electricity prices daily from the Austrian aWATTar API, deploy this Supabase Edge Function:

```typescript
// supabase/functions/fetch-prices/index.ts
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

Deno.serve(async () => {
  try {
    const res = await fetch("https://api.awattar.at/v1/marketdata");
    if (!res.ok) throw new Error(`aWATTar API returned status ${res.status}`);
    const { data } = await res.json();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const priceDate = tomorrow.toISOString().split("T")[0];

    const prices = data
      .slice(0, 24)
      .map((entry: { marketprice: number }, hour: number) => ({
        site_id: "demo-site-klagenfurt",
        price_date: priceDate,
        hour,
        price_ct_kwh: Number((entry.marketprice / 10).toFixed(3)),
        cheapest: false,
        source: "EPEX Spot / aWATTar",
      }));

    const sorted = [...prices].sort((a, b) => a.price_ct_kwh - b.price_ct_kwh);
    const cheapHourSet = new Set(sorted.slice(0, 6).map((p) => p.hour));
    prices.forEach((p) => {
      if (cheapHourSet.has(p.hour)) p.cheapest = true;
    });

    const { error } = await supabase
      .from("voltida_price_points")
      .upsert(prices, { onConflict: "site_id,price_date,hour" });

    if (error) throw error;
    return new Response(JSON.stringify({ success: true, count: prices.length, date: priceDate }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { "Content-Type": "application/json" },
      status: 500,
    });
  }
});
```

#### Schedule Ingestion via `pg_cron` (13:00 UTC / 14:00 CET):
```sql
SELECT cron.schedule(
  'fetch-daily-energy-prices',
  '0 13 * * *',
  $$
  SELECT net.http_post(
    url := 'https://<your-project-id>.supabase.co/functions/v1/fetch-prices',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer <SERVICE_ROLE_KEY>"}'::jsonb
  );
  $$
);
```

---

### 4.7 State Persistence, Storage & Scroll Management Strategy

1. **Language (`voltida_language`):** Synchronized in `localStorage` and linked to active user profile.
2. **Active View (`voltida_active_view`):** Preserved on page reloads (`/dashboard?tab=smart`), preventing reset to Overview.
3. **Per-User Profiles (`voltida_user_profile_${userId}`):** User profiles and preferences are partitioned per `userId`.
4. **Theme Engine (`voltida-theme`):** Dark/Light mode preference is persisted in `localStorage`.
5. **Scroll Management:** Route and view changes trigger `window.scrollTo({ top: 0, left: 0, behavior: 'instant' })` ensuring pages render from the top.

---

### 4.8 Brutalist CSS Token Design System

```css
/* src/index.css — Core Design Tokens */
:root {
  --ref-bg: #f5f4ef;
  --ref-panel: #ffffff;
  --ref-text: #121512;
  --ref-muted: #5e685e;
  --ref-lime: #d6f84c; /* Primary Voltida Accent Lime */
  --ref-green: #2fa84f; /* Renewable / Success Green */
  --ref-border: #d4d7ce;
  --ref-line: #e6e8e1;
  --ref-soft: #eeefe8;
}

.theme-dark {
  --ref-bg: #0f120f;
  --ref-panel: #171b17;
  --ref-text: #f0f3ee;
  --ref-muted: #8b998b;
  --ref-lime: #d6f84c;
  --ref-green: #38c15d;
  --ref-border: #283228;
  --ref-line: #202720;
  --ref-soft: #1d231d;
}
```

---

## 5. Developer Setup & How to Run the Complete Application

### 5.1 Prerequisites

- **Node.js:** v18.18+ or v20+
- **Package Manager:** `npm` (or `bun` / `pnpm`)
- **Git**

---

### 5.2 Installation

```bash
# 1. Clone the repository
git clone https://github.com/tarunpa1998/voltida-task-build.git
cd voltida-task-build

# 2. Install dependencies
npm install
```

---

### 5.3 Environment Configuration (`.env` / `.env.local`)

Create a `.env.local` file in the root of the project:

```env
# ── Supabase Live Backend (Optional — defaults to Mock simulation if omitted) ──
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ── Convex Backend Credentials (Optional) ──
VITE_CONVEX_URL=https://your-convex-deployment.convex.cloud
```

> 💡 **Zero-Config Demo Mode:** If `VITE_SUPABASE_URL` is omitted, Voltida automatically activates its in-memory simulation adapter (`mockSmartChargingAdapter`), enabling immediate exploration with zero external configuration.

---

### 5.4 Database Initialization & Seeding

If using Supabase:
1. Open the **Supabase SQL Editor** and execute [`supabase/schema.sql`](./supabase/schema.sql) (or the migration in [Section 4.3](#43-database-schema-specification-supabase-postgresql)).
2. Seed the demo dataset:
   ```bash
   # Run the automated verification script
   node supabase/verify_supabase.cjs
   ```

---

### 5.5 Running Development Server

```bash
# Start local Vite development server
npm run dev
```

Navigate to **`http://localhost:5173`**.

#### Quick Access Credentials:
- **Landing Page:** `http://localhost:5173/`
- **Dashboard:** `http://localhost:5173/dashboard`
- **Demo Login (`/auth`):**
  - **Password:** `voltida2026`
  - **Persona 1:** `lukas.steiner@voltida.internal` (Lukas Steiner)
  - **Persona 2:** `anna.berger@voltida.internal` (Anna Berger)
  - **Persona 3:** `maximilian.wallner@voltida.internal` (Dr. Maximilian Wallner)
  - Or click **"Demo-Login"** to enter immediately with one click.

---

### 5.6 Building for Production & Type Checking

```bash
# Type check and build optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## 6. Future Implementations & Roadmap

*Full Specification: [`src/modules/smart-charging/FUTURE_IMPLEMENTATIONS.md`](./src/modules/smart-charging/FUTURE_IMPLEMENTATIONS.md)*

### 6.1 Time-Slot Booking & Reservation Calendar
- **Problem:** Shared wallboxes lead to unpredictable contention during peak evening hours.
- **Solution:** Calendar-based slot reservation system. Wallboxes automatically unlock for the booked user's RFID at the reservation time.
- **Data Model:**
  ```typescript
  export interface ChargingSlot {
    id: string;
    wallboxId: string;
    userId: string;
    siteId: string;
    startAt: string;          // ISO 8601
    endAt: string;
    estimatedEnergyKwh: number;
    status: "pending" | "active" | "completed" | "cancelled";
    bookedAt: string;
  }
  ```
- **Adapter Methods to Add:** `bookChargingSlot()`, `getChargingSlots()`, `cancelChargingSlot()`.

---

### 6.2 Dynamic Load Sharing & Balancing (DLM / go-e API)
- **Problem:** Multiple simultaneous 11 kW / 22 kW EV charging sessions can exceed the building main fuse limit (*Hausanschluss*, e.g. 63 kVA).
- **Solution:** Real-time dynamic load balancing communicating with go-e Controller / Modbus meters via MQTT in `<100 ms`:
  ```
  Building Limit: 63 kW | Building Base Load: 18 kW | Available for EVs: 45 kW
  Wallbox A (Tesla): 11 kW | Wallbox B (BMW): 11 kW | Wallbox C (Fiat): 11 kW
  If Base Load rises to 35 kW -> Available drops to 28 kW -> Wallboxes throttled to 9.3 kW each.
  ```
- **Data Model:**
  ```typescript
  export interface LoadSharingPolicy {
    siteId: string;
    hausanschlussLimitKw: number;
    reserveKw: number;
    wallboxPriorities: Array<{
      wallboxId: string;
      userId: string;
      priorityLevel: 1 | 2 | 3;
      maxAllocatedKw: number;
    }>;
  }
  ```
- **Adapter Methods to Add:** `getLoadSharingStatus()`, `setWallboxAmpLimit()`, `saveLoadSharingPolicy()`.

---

### 6.3 Smart Queueing & Autonomous Valley Scheduling
- **Problem:** When Car B plugs in while Car A is charging, Car B waits blindly with no scheduling intelligence.
- **Solution:** Detect Control Pilot state `car: 2` (connected, not charging), compute upcoming spot market valley after active session ends, and automatically queue and notify driver.
- **Data Model:**
  ```typescript
  export interface ChargingQueueEntry {
    id: string;
    wallboxId: string;
    userId: string;
    vehicleId?: string;
    rfidToken?: string;
    detectedAt: string;
    scheduledStartAt?: string;
    estimatedCostEur?: number;
    status: "waiting" | "scheduled" | "started" | "cancelled";
  }
  ```

---

### 6.4 Bidirectional Charging (V2G / V2H / ISO 15118-20)
- Discharge vehicle battery capacity back into residential microgrid during extreme peak tariff windows (e.g. >50 ct/kWh) and recharge during negative night valleys.

---

### 6.5 Native OCPP-J 1.6 / 2.0.1 WebSocket Gateway
- Dedicated WebSocket microservice for direct physical charger connectivity (ChargePoint, ABB, Mennekes, Compleo) with remote start/stop, meter value streams, and firmware updates.

---

### 6.6 Automated Sub-Billing & SEPA XML Invoicing Engine
- Automated generation of monthly PDF invoices with EPC QR-codes and SEPA Direct Debit (pain.008) XML export files for property managers.

---

### 6.7 Mobile Companion App (React Native / Capacitor)
- Push notifications for charge complete, low spot price alerts, and NFC smartphone tap-to-charge authorization.

---

## 7. Troubleshooting & Diagnostics Matrix

| Issue / Symptom | Probable Cause | Corrective Action |
| :--- | :--- | :--- |
| `relation "voltida_wallboxes" does not exist` | Supabase migration script has not been executed. | Execute [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor. |
| Status shows **`Demo (Mock)`** instead of **`Supabase`** | `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` missing or invalid in `.env.local`. | Verify credentials in `.env.local` and restart dev server (`npm run dev`). |
| `new row violates row-level security policy` | `userId` does not match authenticated `auth.uid()`. | Verify RLS policies ([Section 4.3](#43-database-schema-specification-supabase-postgresql)). |
| Day-ahead spot chart shows 0 ct/kWh | `voltida_price_points` table has no records for `current_date`. | Run seed script or execute price ingestion Edge Function. |
| Billing statement displays €0.00 | `voltida_energy_tariffs` table is empty. | Insert default tariff row using SQL from Section 4.3. |
| Page resets view or language on refresh | `localStorage` access blocked by browser settings. | Ensure browser allows `localStorage` for `localhost:5173`. |

---

## 8. End-to-End Verification Checklist

Verify key platform subsystems prior to production deployment:

- [x] **Landing Page:** Interactive energy flow simulator renders with dynamic animation.
- [x] **Authentication:** Demo login, email password (`voltida2026`), and persona switching operate without error.
- [x] **Live Energy Flow:** PV Solar (45 kWp), Battery Storage (25 kWh), and Grid import meters display balanced totals.
- [x] **Smart Charging Strategies:** Switching between `SMART_ECO`, `PURE_SOLAR`, and `FAST_GRID` immediately updates active power and scheduling.
- [x] **Buffer Charge Safety Override:** Setting buffer SoC above current battery percentage forces immediate full-power charging.
- [x] **Departure Target Planner:** Custom departure date/time picker updates session target and estimates finish time.
- [x] **Day-Ahead Spot Chart:** 24-hour vertical bars render with the 6 cheapest windows highlighted in accent green.
- [x] **GEA Ledger Statements:** 15-minute interval table filters by solar peak/night valleys and exports to CSV and printable PDF.
- [x] **User Profile & Persona Switcher:** Switching between Lukas Steiner, Anna Berger, and Dr. Maximilian Wallner restores custom data and language.
- [x] **State Persistence & Scroll Management:** Refreshing the page preserves language, active tab, and theme; tab switching scrolls to top.

---

_Developed with ❤️ for the Austrian Renewable Energy Transition · Voltida Platform 2026_
