# Voltida Smart Charging Module — Architecture, Data Layer & Integration Guide

> **Package / Directory:** `src/modules/smart-charging/`  
> **Key Paradigms:** Contract-First Interface Segregation, Resilient Fallbacks, Zero Host Coupling  
> **React Compatibility:** React 18+ / React 19 (uses hooks only — no class components)  
> **External Dependencies:** `lucide-react` (icons), `react` / `react-dom`

---

## Table of Contents

1. [Directory Structure & File Map](#1-directory-structure--file-map)
2. [Component Architecture & Render Tree](#2-component-architecture--render-tree)
3. [Tech Stack Selection & Strategic Fit for Voltida](#3-tech-stack-selection--strategic-fit-for-voltida)
   - 3.1 [Frontend Stack Choice & Rationale](#31-frontend-stack-choice--rationale)
   - 3.2 [Backend Stack Choice & Rationale](#32-backend-stack-choice--rationale)
   - 3.3 [Data Model & Database Choice (PostgreSQL)](#33-data-model--database-choice-postgresql)
   - 3.4 [APIs & Communication Protocols (REST, OCPP, MQTT)](#34-apis--communication-protocols-rest-ocpp-mqtt)
4. [The Adapter Pattern (Contract-First Design)](#4-the-adapter-pattern-contract-first-design)
5. [Complete Type System Reference](#5-complete-type-system-reference)
6. [Data Layer & Database Schema (Supabase Integration)](#6-data-layer--database-schema-supabase-integration)
   - 5.1 [Quick Setup: Complete Idempotent SQL Migration Script](#51-quick-setup-complete-idempotent-sql-migration-script)
   - 5.2 [Integrating with Existing Databases via SQL Views](#52-integrating-with-existing-databases-via-sql-views-way-2--recommended-standard)
   - 5.3 [Property-by-Property Reference & SQL View Templates](#53-property-by-property-reference--sql-view-templates)
   - 5.4 [Initial Database Seeding (Required Tariffs & Price Points)](#54-initial-database-seeding-required-tariffs--price-points)
   - 5.5 [Automated Day-Ahead Market Price Ingestion (Edge Function + Cron)](#55-automated-day-ahead-market-price-ingestion-edge-function--cron)
   - 5.6 [Production Security & User-Scoped Row Level Security (RLS)](#56-production-security--user-scoped-row-level-security-rls)
6. [SmartChargingAdapter — Full API Contract](#6-smartchargingadapter--full-api-contract)
7. [State Management & Lifecycle](#7-state-management--lifecycle)
8. [Styling & Design System Requirements](#8-styling--design-system-requirements)
   - 8.1 [Required CSS Custom Properties](#81-required-css-custom-properties)
   - 8.2 [Required CSS Classes from Host](#82-required-css-classes-from-host)
   - 8.3 [Smart Charging CSS Classes](#83-smart-charging-css-classes-in-indexcss)
   - 8.4 [External Icon Dependency](#84-external-icon-dependency)
   - 8.5 [Tailwind CSS Utility Usage](#85-tailwind-css-utility-usage)
   - 8.6 [Tailwind CSS Utility Fallbacks (Vanilla CSS)](#86-tailwind-css-utility-fallbacks-vanilla-css)
9. [Plug-and-Play Integration Guide](#9-plug-and-play-integration-guide)
   - 9.1 [Minimal Integration (5 Minutes)](#91-minimal-integration-5-minutes)
   - 9.2 [Production Integration (With Your Backend)](#92-production-integration-with-your-backend)
   - 9.3 [Switching the Default Adapter](#93-switching-the-default-adapter)
   - 9.4 [Environment Variables & Runtime Mode Auto-Detection](#94-environment-variables--runtime-mode-auto-detection)
   - 9.5 [Framework Routing Setup (React Router & Next.js)](#95-framework-routing-setup-react-router--nextjs)
   - 9.6 [Changes Required in Your Existing Platform](#96-changes-required-in-your-existing-platform)
10. [Custom Backend Adapter Implementation](#10-custom-backend-adapter-implementation)
11. [Props API Reference](#11-props-api-reference)
12. [Module Exports (Barrel File)](#12-module-exports-barrel-file)
13. [Error Handling & Resilience Strategy](#13-error-handling--resilience-strategy)
14. [Localization (i18n)](#14-localization-i18n)
15. [Responsive Design & Accessibility](#15-responsive-design--accessibility)
16. [Comprehensive Troubleshooting & Diagnostics Guide](#16-comprehensive-troubleshooting--diagnostics-guide)
17. [End-to-End Functional Verification Matrix](#17-end-to-end-functional-verification-matrix)

---

## 1. Directory Structure & File Map

```
src/modules/smart-charging/
├── SmartCharging.tsx             # Primary standalone UI (2814 lines, self-contained)
├── types.ts                     # Domain models, enums, DTOs & SmartChargingAdapter interface
├── adapter.ts                   # Production adapter selector bridge
├── mockAdapter.ts               # In-memory demo adapter with simulated tenant cycles
├── supabaseAdapter.ts           # Live Supabase PostgreSQL / PostgREST adapter
├── index.ts                     # Public barrel export (components, props, types, adapters)
├── README.md                    # Quick-start and file overview
├── ARCHITECTURE_AND_USAGE.md    # (This file) Full technical reference
├── MODULE_FUNCTIONALITY.md      # Functional specifications & UI flow details
├── IMPLEMENTATION_GUIDE.md      # Step-by-step integration guide for Voltida engineers
└── FUTURE_IMPLEMENTATIONS.md   # Roadmap (ISO 15118, Smart Queue, DLM, Guest Charging)
```

### File Responsibility Matrix

| File                 | Size     | Role                                                           | Modifiable by Host?             |
| -------------------- | -------- | -------------------------------------------------------------- | ------------------------------- |
| `SmartCharging.tsx`  | ~101 KB  | All UI rendering, state, interactions, embedded sub-components | No — treat as black box         |
| `types.ts`           | ~4.7 KB  | All TypeScript interfaces and the adapter contract             | No — consume as-is              |
| `adapter.ts`         | ~280 B   | Bridge that selects which adapter implementation to use        | **Yes** — point to your adapter |
| `mockAdapter.ts`     | ~13.7 KB | Demo/test adapter with realistic data                          | No — use for development only   |
| `supabaseAdapter.ts` | ~17.3 KB | Reference Supabase adapter implementation                      | Reference only                  |
| `index.ts`           | ~655 B   | Public API surface (barrel exports)                            | No — consume as-is              |

---

## 2. Component Architecture & Render Tree

The module is a single `<SmartCharging />` React component with embedded sub-components. All rendering happens within this one file — there are no external component dependencies beyond `lucide-react` icons.

### Internal Sub-Components (not exported)

| Component               | Purpose                                                                 |
| ----------------------- | ----------------------------------------------------------------------- |
| `Panel`                 | Styled `<section>` wrapper with `.reference-panel .smart-card` classes  |
| `Heading`               | Section header with icon, eyebrow text, title, and optional action slot |
| `StatusBadge`           | Status indicator pill (charging, waiting, optimizing, offline)          |
| `MiniStat`              | Compact stat display with icon, label, value, and optional unit         |
| `PlannerDateTimePicker` | Popup date/time picker for departure scheduling with presets            |

### Visual Hierarchy (Render Tree)

```
SmartCharging (Root Container · .smart-page)
│
├── Header Card (.smart-header-card)
│   ├── Section Title + Status Pill (.smart-status-pill)
│   └── Wallbox Availability Banner (.smart-availability-banner)
│       └── 3 States: Available (.avail-free) | Your Session (.avail-yours) | Tenant Blocked (.avail-blocked)
│
├── Live Telemetry Panel (.smart-telemetry-panel)
│   ├── Status Block
│   │   ├── Live Timestamp & Overline
│   │   ├── Status Text (dynamic per vehicle + mode)
│   │   └── Connected Entity Chips (Wallbox + Vehicle + Plug Status)
│   ├── Charging Toggle Switch (.smart-toggle-switch)
│   │   └── States: OFF | ON (active) | SWITCH (other vehicle) | BUSY (blocked) | LOADING
│   └── Telemetry Grid (.smart-telemetry-grid)
│       ├── Power Draw Readout (kW bar + max capacity)
│       ├── Energy Source Split (PV vs Grid bar + breakdown)
│       └── Live Billing Card (session energy, cost, tariff rates, savings)
│
├── Dashboard Grid (.smart-dashboard-grid) — 2 columns on desktop
│   ├── Active Vehicle Panel
│   │   ├── Vehicle Selector Dropdown
│   │   ├── Vehicle Summary (model, plug status, wallbox link, RFID)
│   │   ├── SoC Sliders (Current % + Target %)
│   │   ├── Quick Metrics (Required Energy, Est. Charge Time)
│   │   └── Battery Status Footer
│   │
│   └── Optimization Strategy Panel
│       ├── Mode Selector (FAST_GRID | PURE_SOLAR | SMART_ECO)
│       ├── Buffer Charge Control (% SoC threshold)
│       └── Strategy Footnote
│
├── Station Manager Panel (.smart-station-panel)
│   ├── Active Station Header (model, serial, location, specs)
│   ├── Station Switcher (dropdown when >1 station)
│   ├── Manage Stations Toggle (expand/collapse tray)
│   ├── Station Toast Notifications
│   └── Station Management Tray (expanded)
│       ├── Station Card Grid (per wallbox — type, status, specs, actions)
│       ├── Set Active / Unlink buttons
│       └── Link New Station Form (type, serial, model, location, kW, connector, phases)
│
├── Price & Schedule Planner Panel (.smart-planner-panel)
│   ├── Legend Strip (cheapest, scheduled, peak indicators + avg price)
│   ├── 24-Hour Price Bar Chart (.smart-price-chart)
│   │   ├── Y-Axis Labels (0–25 ct)
│   │   ├── Average Price Horizontal Line
│   │   └── Hourly Bars (cheap/locked/peak classes + hover tooltips)
│   ├── Planner Console (4-card grid)
│   │   ├── Departure Time Card (date/time picker trigger)
│   │   ├── Charge Target Card (SoC stepper ±5%)
│   │   ├── Charging Window Card (computed optimal hours)
│   │   └── Optimization Status Card (current mode display)
│   └── Summary Strip (required energy, est. time, forecast cost, savings)
│
├── Consumption & GEA Billing Ledger Panel (.smart-ledger-panel)
│   ├── Export Actions (CSV + PDF download buttons)
│   ├── Time Window Filter Tabs (All | Solar 12-15h | Night | Afternoon)
│   ├── Aggregate Mini Stats (Total kWh, GEA kWh, Savings €)
│   ├── GEA/Grid Split Bar (dynamic percentage)
│   ├── Pagination Controls (Prev/Next + page indicator)
│   ├── 15-Minute Load Table (.smart-load-table)
│   │   └── Columns: Interval | kWh | GEA (Solar) | Grid | Cost
│   └── Footer (sub-billing note + swipe hint)
│
└── Bottom Strip (.smart-bottom-strip)
    └── Site info, Hausanschluss capacity, load shedding status, data refresh rate
```

---

## 3. Tech Stack Selection & Strategic Fit for Voltida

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

---

### 3.1 Frontend Stack Choice & Rationale

| Technology | Selection | Why It Fits Voltida |
| :--- | :--- | :--- |
| **Framework & Language** | **React 19 / 18 + TypeScript 5.9** | **Contract-Driven Encapsulation & Zero Host Coupling:** React's component model allows the Smart Charging module to be built as a self-contained, black-box widget with zero external layout coupling. Strict TypeScript interfaces (`SmartChargingAdapter`, `ChargingTelemetry`, `PricePoint`) guarantee type safety across hardware states and dynamic tariff computations without runtime errors. |
| **Bundler & Build Tool** | **Vite 7.2** | **Instant Developer Velocity:** Sub-10ms Hot Module Replacement (HMR) and optimized Tree-Shaking producing ultra-lightweight client bundles (<35 kB CSS gzipped), essential for fast-loading embedded portals. |
| **Styling & Theming** | **CSS Custom Properties + Tailwind CSS v4** | **Brutalist Brand Identity & Host Theme Inheritance:** CSS variable tokens (`--ref-bg`, `--ref-panel`, `--ref-lime`, `--ref-green`) enable instant light/dark mode switching and allow existing Voltida host applications to customize styling simply by overriding root variables. |
| **Primitives & Motion** | **Radix UI Primitives + Framer Motion 12** | **Accessible Hardware Controls & Live Visualizations:** Radix primitives provide headless, WAI-ARIA compliant sliders, dialogs, and popovers for complex controls (SoC sliders, departure date picker). Framer Motion powers smooth energy circuit animations and state transitions. |

---

### 3.2 Backend Stack Choice & Rationale

| Technology | Selection | Why It Fits Voltida |
| :--- | :--- | :--- |
| **Application Runtime** | **Node.js / TypeScript (Fastify / Express / Next.js)** | **Asynchronous High-Throughput I/O:** High-frequency polling (5-second charger telemetry) and bidirectional hardware communication demand a lightweight, non-blocking asynchronous event loop. Shared TypeScript DTOs between client and server eliminate schema drift. |
| **Serverless Compute** | **Supabase Edge Functions (Deno runtime)** | **Automated Market Synchronization:** Lightweight, globally distributed serverless functions triggered via `pg_cron` daily at 13:00 UTC to ingest Austrian EPEX Spot / aWATTar day-ahead market price curves directly into the database. |
| **Multi-Tenant Security** | **Row Level Security (RLS)** | **Statutory Tenant Privacy (§ 16a ElWOG):** In shared residential energy communities, tenants must never view co-tenants' private charging sessions or telemetry. Postgres RLS enforces security at the database kernel level based on `auth.uid()`. |

---

### 3.3 Data Model & Database Choice (PostgreSQL)

| Technology | Selection | Why It Fits Voltida |
| :--- | :--- | :--- |
| **Primary Database Engine** | **PostgreSQL 16 (via Supabase / Managed RDS)** | **ACID Compliance & Financial Settlement:** Sub-meter billing ledgers, GEA solar allocation, and statutory Austrian grid fee rebates (-7.1 ct/kWh) require strict transactional consistency, relational foreign keys, and auditability. |
| **Zero-Risk Integration Layer** | **Virtual SQL Views (`CREATE OR REPLACE VIEW`)** | **Non-Destructive Adoption on Existing Databases:** If Voltida already runs an established PostgreSQL production database with differing table names (e.g. `ev_fleet` instead of `voltida_vehicles`), SQL Views allow instantaneous integration with zero code changes and zero table alterations. |
| **Time-Series Handling** | **TimescaleDB / Partitioned Tables** | **High-Frequency Ledger Optimization:** Efficient indexing on `(site_id, interval_start)` for 15-minute load profiles and telemetry streams ensures sub-10ms query response times even across millions of historical interval records. |
| **Flexible Hardware State** | **PostgreSQL JSONB** | **Dynamic Wallbox & Notification Configs:** Allows storing brand-specific hardware configurations (go-e, KEBA, ABB) and user notification preferences without requiring complex database schema migrations. |

---

### 3.4 APIs & Communication Protocols (REST, OCPP, MQTT)

| Protocol | Implementation | Why It Fits Voltida |
| :--- | :--- | :--- |
| **Hardware Control** | **OCPP-J 1.6 / 2.0.1 (WebSockets)** | **Universal Hardware Interoperability:** Prevents vendor lock-in by allowing Voltida to manage any OCPP-compliant commercial or residential charger (ABB, Easee, Alfen, Mennekes, Compleo) with remote start/stop and smart charging profiles. |
| **Dynamic Load Balancing** | **MQTT / Local REST (go-e Controller API)** | **Sub-100ms Building Fuse Protection:** Real-time communication with the on-site go-e Controller / energy meters enables dynamic power throttling across active wallboxes before the building main fuse (*Hausanschluss*, 63 kVA) can trip. |
| **Market Data Ingestion** | **HTTPS REST (`api.awattar.at/v1/marketdata`)** | **Automated Spot Market Arbitrage:** Standard JSON endpoint for consuming Austrian day-ahead spot electricity curves for automated overnight valley charging (`SMART_ECO`). |
| **Data Access Layer** | **PostgREST / Type-Safe REST & GraphQL** | **Contract-First Front-to-Back Coupling:** Direct mapping from `SmartChargingAdapter` methods to REST/RPC endpoints ensures clean separation of concerns and simplified unit/integration testing. |

---

## 4. The Adapter Pattern (Contract-First Design)

The entire module is decoupled from any specific backend through the **`SmartChargingAdapter`** TypeScript interface. The UI component never directly imports database clients, HTTP libraries, or API URLs. All data access flows through this single contract.

```
┌────────────────────────────────────────────────────────┐
│                   <SmartCharging />                    │
│                      (React UI)                        │
└───────────────────────────┬────────────────────────────┘
                            │ Calls SmartChargingAdapter
                            ▼
           ┌─────────────────────────────────┐
           │     SmartChargingAdapter        │
           │       (TypeScript Interface)     │
           └────────────────┬────────────────┘
                            │
         ┌──────────────────┼──────────────────┐
         ▼                  ▼                  ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│  mockAdapter    │ │ supabaseAdapter │ │ YOUR Backend    │
│  (Demo / Test)  │ │ (Supabase RLS)  │ │ (REST / tRPC /  │
│  in-memory data │ │ PostgreSQL DB   │ │  OCPP / GraphQL) │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

### How `adapter.ts` Works (the Bridge)

The current `adapter.ts` is a one-line bridge that decides which adapter to use at runtime:

```typescript
// adapter.ts — current implementation
import { supabaseSmartChargingAdapter } from "./supabaseAdapter";
import type { SmartChargingAdapter } from "./types";

export const smartChargingAdapter: SmartChargingAdapter =
  supabaseSmartChargingAdapter;
```

**For Voltida integration**, you either:

1. **Replace the export** in `adapter.ts` to point to your own adapter, or
2. **Pass your adapter directly** via the `adapter` prop on `<SmartCharging />`.

---

## 4. Complete Type System Reference

All types are defined in [`types.ts`](./types.ts). Every adapter method and UI component depends on these exact interfaces.

### 4.1 Enums & Union Types

```typescript
type WallboxStatus = "Disconnected" | "Ready" | "Charging" | "Suspended";
type ChargingMode = "SMART_ECO" | "PURE_SOLAR" | "FAST_GRID";
type ChargingStationType = "wallbox" | "public_ac";
type WallboxOccupancyStatus =
  | "available"
  | "occupied_by_you"
  | "occupied_by_tenant"
  | "reserved"
  | "faulted";
```

### 4.2 Core Domain Models

#### `Wallbox` — Charging Station

```typescript
interface Wallbox {
  id: string; // UUID - unique station identifier
  userId: string; // Owner / linked user ID
  serialNumber: string; // Hardware serial (e.g., "GOE-AT-240184")
  modelName: string; // Display name (e.g., "go-e Charger Gemini")
  maxPowerKw: number; // Maximum power capacity (e.g., 11 or 22)
  status: WallboxStatus; // Current hardware status
  location?: string; // Physical location label (e.g., "Garage A")
  stationType?: ChargingStationType; // "wallbox" | "public_ac"
  connectorType?: string; // Connector standard (e.g., "Type 2 AC", "CCS2")
  phases?: number; // Electrical phases (1 or 3)
}
```

#### `WallboxAvailability` — Real-Time Occupancy

```typescript
interface WallboxAvailability {
  wallboxId: string;
  status: WallboxOccupancyStatus;
  ownedByCurrentUser: boolean; // true if the requesting user owns the active session
  occupantLabel?: string; // Anonymised label (e.g., "Tenant · Top 04") — never exposes PII
  occupantRfidToken?: string; // Only populated when ownedByCurrentUser is true
  estimatedFreeAt?: string; // ISO 8601 timestamp of when wallbox becomes free
  sessionEnergyKwh?: number; // kWh delivered so far (only if ownedByCurrentUser)
}
```

#### `Vehicle` — Connected EV

```typescript
interface Vehicle {
  id: string;
  userId: string;
  name: string; // Display name (e.g., "Tesla Model Y")
  model: string; // Model details (e.g., "Long Range · 2024")
  batteryPercent: number; // Current state of charge (0-100)
  targetPercent: number; // Desired charge target (50-100)
  pluggedIn: boolean; // Whether cable is connected
  rfidToken?: string; // Linked RFID key identifier
  assignedWallboxId?: string; // Preferred wallbox UUID
  assignedWallboxName?: string; // Preferred wallbox display name
}
```

#### `Tariff` — Energy Community Pricing

```typescript
interface Tariff {
  id: string;
  name: string; // e.g., "GEA Community Flex"
  geaRateEurKwh: number; // GEA solar community rate (e.g., 0.163 €/kWh)
  gridRateEurKwh: number; // Standard grid rate (e.g., 0.319 €/kWh)
  gridFeeSavedEurKwh: number; // Network fee savings per kWh (e.g., 0.071)
}
```

#### `ChargingSession` — Active / Completed Session

```typescript
interface ChargingSession {
  id: string;
  wallboxId: string;
  userId: string;
  profileId?: string; // Linked driver profile UUID
  rfidToken?: string; // RFID used to authenticate
  mode: ChargingMode;
  startTime: string; // ISO 8601
  endTime?: string; // ISO 8601 (null while active)
  energyKwh: number; // Total energy delivered
  currentPowerKw: number; // Live power draw (0 when stopped)
  geaSharePercent: number; // % of energy from GEA/solar
  totalCostEur: number; // Accumulated cost
  status: "Active" | "Completed" | "Cancelled";
}
```

#### `ChargingSettings` — Per-User Optimization Configuration

```typescript
interface ChargingSettings {
  id: string;
  siteId: string;
  userId: string;
  mode: ChargingMode; // Selected optimization strategy
  bufferChargePercent: number; // Immediate charge threshold (0-100)
  departureAt: string; // ISO 8601 departure target
  targetPercent: number; // Target SoC (50-100)
  updatedAt?: string; // Last modification timestamp
}
```

#### `ChargingTelemetry` — Live Hardware Readings

```typescript
interface ChargingTelemetry {
  recordedAt: string; // ISO 8601 timestamp
  currentPowerKw: number; // Current total power draw
  l1Amp: number; // Phase 1 current (Amperes)
  l2Amp: number; // Phase 2 current (Amperes)
  l3Amp: number; // Phase 3 current (Amperes)
  pvPercent: number; // % of power from PV/solar (0-100)
  gridKw: number; // Grid import power (kW)
  pvKw: number; // Solar power (kW)
}
```

#### `PricePoint` — Hourly Spot Market Price

```typescript
interface PricePoint {
  hour: number; // 0-23 (hour of day)
  priceCtKwh: number; // Electricity price in ct/kWh
  cheapest: boolean; // Whether this is a cheapest-window hour
  source: string; // Data source (e.g., "EPEX Spot / aWATTar")
}
```

#### `LoadProfilePoint` — 15-Minute Energy Interval

```typescript
interface LoadProfilePoint {
  intervalStart: string; // Interval timestamp (e.g., "01:00" or ISO 8601)
  energyKwh: number; // Total energy in this interval
  geaKwh: number; // Energy from GEA/solar community
  gridKwh: number; // Energy from grid
  costEur: number; // Cost for this interval
}
```

#### `DriverProfile` — Multi-Tenant Identity

```typescript
interface DriverProfile {
  id: string;
  siteId: string;
  name: string; // Tenant/driver name
  apartmentLabel?: string; // Unit identifier (e.g., "Top 04")
}
```

#### `RfidAssignment` — RFID-to-Profile Binding

```typescript
interface RfidAssignment {
  id: string;
  siteId: string;
  rfidToken: string; // Physical RFID card identifier
  profileId: string; // Linked driver profile UUID
  profileName: string; // Resolved profile name
  vehicleId?: string; // Optionally linked vehicle UUID
}
```

---

## 5. Data Layer & Database Schema (Supabase Integration)

The module is designed to work directly with **Supabase (PostgreSQL)** via `supabaseAdapter.ts`.

---

### 5.1 Quick Setup: Complete Idempotent SQL Migration Script

If you are setting up or updating your Supabase database, copy and run this **safe, non-destructive SQL script** in your **Supabase SQL Editor**.

> 🛡️ **Safety Guarantee:** This script uses `IF NOT EXISTS` for all tables, columns, constraints, and indexes. It will **never overwrite or delete** existing tables or rows.

```sql
-- ==============================================================================
-- VOLTIDA SMART CHARGING — IDEMPOTENT DATABASE MIGRATION SCRIPT
-- Safe to run multiple times on any existing PostgreSQL / Supabase database.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Wallboxes / Charging Stations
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

-- Ensure columns exist if table was previously created with older schema:
ALTER TABLE voltida_wallboxes ADD COLUMN IF NOT EXISTS station_type TEXT NOT NULL DEFAULT 'wallbox';
ALTER TABLE voltida_wallboxes ADD COLUMN IF NOT EXISTS connector_type TEXT NOT NULL DEFAULT 'Type 2 AC';
ALTER TABLE voltida_wallboxes ADD COLUMN IF NOT EXISTS phases SMALLINT NOT NULL DEFAULT 3;
CREATE INDEX IF NOT EXISTS voltida_wallboxes_user_idx ON voltida_wallboxes(user_id);

-- 2. Vehicles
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
ALTER TABLE voltida_vehicles ADD COLUMN IF NOT EXISTS assigned_wallbox_id UUID;
CREATE INDEX IF NOT EXISTS voltida_vehicles_user_idx ON voltida_vehicles(user_id);

-- 3. Driver Profiles (Multi-Tenant)
CREATE TABLE IF NOT EXISTS voltida_driver_profiles (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id           TEXT NOT NULL,
  name              TEXT NOT NULL,
  apartment_label   TEXT,
  user_id           TEXT,
  email             TEXT DEFAULT 'operator@voltida.internal',
  phone             TEXT DEFAULT '+43 664 7821940',
  role              TEXT DEFAULT 'Community Operator',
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
ALTER TABLE voltida_charging_sessions ADD COLUMN IF NOT EXISTS profile_id UUID REFERENCES voltida_driver_profiles(id) ON DELETE SET NULL;
ALTER TABLE voltida_charging_sessions ADD COLUMN IF NOT EXISTS rfid_token TEXT;
CREATE INDEX IF NOT EXISTS voltida_sessions_user_idx ON voltida_charging_sessions(user_id);

-- 5. Energy Tariffs
CREATE TABLE IF NOT EXISTS voltida_energy_tariffs (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                   TEXT NOT NULL,
  gea_rate_eur_kwh       NUMERIC NOT NULL,
  grid_rate_eur_kwh      NUMERIC NOT NULL,
  grid_fee_saved_eur_kwh NUMERIC NOT NULL,
  active_from            TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Live Charger Telemetry (5-Second Polling)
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

-- 7. Charging Settings (User Preferences)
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

-- 8. Day-Ahead Price Points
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

-- 9. 15-Minute Load Profile (Billing Ledger)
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

-- 11. Row Level Security Policies (Permissive / Starter)
ALTER TABLE voltida_wallboxes ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_charging_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_energy_tariffs ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_driver_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_rfid_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_charging_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_charger_telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_price_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE voltida_load_profile ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "voltida wallboxes access" ON voltida_wallboxes;
CREATE POLICY "voltida wallboxes access" ON voltida_wallboxes FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "voltida sessions access" ON voltida_charging_sessions;
CREATE POLICY "voltida sessions access" ON voltida_charging_sessions FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "voltida tariffs read" ON voltida_energy_tariffs;
CREATE POLICY "voltida tariffs read" ON voltida_energy_tariffs FOR SELECT USING (true);

DROP POLICY IF EXISTS "voltida vehicles access" ON voltida_vehicles;
CREATE POLICY "voltida vehicles access" ON voltida_vehicles FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "voltida driver profiles access" ON voltida_driver_profiles;
CREATE POLICY "voltida driver profiles access" ON voltida_driver_profiles FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "voltida rfid assignments access" ON voltida_rfid_assignments;
CREATE POLICY "voltida rfid assignments access" ON voltida_rfid_assignments FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "voltida charging settings access" ON voltida_charging_settings;
CREATE POLICY "voltida charging settings access" ON voltida_charging_settings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "voltida telemetry read" ON voltida_charger_telemetry;
CREATE POLICY "voltida telemetry read" ON voltida_charger_telemetry FOR SELECT USING (true);

DROP POLICY IF EXISTS "voltida prices read" ON voltida_price_points;
CREATE POLICY "voltida prices read" ON voltida_price_points FOR SELECT USING (true);

DROP POLICY IF EXISTS "voltida load profile read" ON voltida_load_profile;
CREATE POLICY "voltida load profile read" ON voltida_load_profile FOR SELECT USING (true);
```

---

### 5.2 Integrating with Existing Databases via SQL Views (Way 2 — Recommended Standard)

If Voltida already has an existing database with different table or column names (e.g. `userProfile` instead of `profile_id`, or `address_home` instead of `apartment_label`), **SQL Views (`CREATE OR REPLACE VIEW`)** are the standard, zero-risk solution.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                              HOW SQL VIEWS WORK                              │
│                                                                              │
│   Voltida's Existing Tables                   Virtual SQL Views              │
│   (Untouched / Production)                    (Queried by UI)                │
│   ┌───────────────────────────┐               ┌───────────────────────────┐  │
│   │ public.ev_fleet           │               │ public.voltida_vehicles   │  │
│   │  - car_uuid               │ ────────────► │  - id                     │  │
│   │  - owner_id               │               │  - user_id                │  │
│   │  - state_of_charge (SoC)  │ ────────────► │  - battery_percent        │  │
│   │  - is_connected           │ ────────────► │  - plugged_in             │  │
│   └───────────────────────────┘               └───────────────────────────┘  │
│                                                                              │
│   ✅ 1. Zero changes to existing production tables.                          │
│   ✅ 2. Zero code changes in SmartCharging.tsx or supabaseAdapter.ts.        │
│   ✅ 3. Instant synchronization — Views reflect underlying data in real-time.│
└──────────────────────────────────────────────────────────────────────────────┘
```

---

### 5.3 Property-by-Property Reference & SQL View Templates

Below is the complete specification for all 10 entities. Use these tables to check each field's expected type, and copy the corresponding SQL View template to adapt to your database.

---

#### 1. Wallboxes (`voltida_wallboxes`)

| Expected View Column | TypeScript Property | Type              | Values / Units                                     | Description & Common Aliases                             |
| -------------------- | ------------------- | ----------------- | -------------------------------------------------- | -------------------------------------------------------- |
| `id`                 | `id`                | `UUID` / `TEXT`   | Unique ID                                          | Primary key (e.g., `charger_id`, `station_id`)           |
| `user_id`            | `userId`            | `TEXT`            | User identifier                                    | Owner or assigned tenant ID                              |
| `serial_number`      | `serialNumber`      | `TEXT`            | Hardware serial                                    | Unique serial (e.g., `serial_no`, `device_sn`)           |
| `model_name`         | `modelName`         | `TEXT`            | Display name                                       | Model name (e.g., `go-e Charger Gemini`, `device_model`) |
| `max_power_kw`       | `maxPowerKw`        | `NUMERIC`         | kW (1–350)                                         | Max charging capacity (e.g., `11`, `22`, `max_kw`)       |
| `status`             | `status`            | `TEXT`            | `'Ready'\|'Charging'\|'Disconnected'\|'Suspended'` | Hardware state (e.g., `state`, `device_status`)          |
| `location`           | `location`          | `TEXT` (optional) | Location string                                    | Physical spot (e.g., `location_name`, `garage_slot`)     |
| `station_type`       | `stationType`       | `TEXT`            | `'wallbox'\|'public_ac'`                           | Station category (defaults to `'wallbox'`)               |
| `connector_type`     | `connectorType`     | `TEXT`            | e.g. `'Type 2 AC'`                                 | Connector type (e.g., `plug_standard`)                   |
| `phases`             | `phases`            | `SMALLINT`        | `1` or `3`                                         | Electrical phases (defaults to `3`)                      |
| `created_at`         | —                   | `TIMESTAMPTZ`     | Timestamp                                          | Record creation time                                     |

```sql
CREATE OR REPLACE VIEW voltida_wallboxes AS
SELECT
  your_id_column             AS id,
  your_user_id_column        AS user_id,
  your_serial_number_column  AS serial_number,
  your_model_name_column     AS model_name,
  your_max_power_column      AS max_power_kw,
  your_status_column         AS status,
  your_location_column       AS location,
  COALESCE(your_station_type_column, 'wallbox')  AS station_type,
  COALESCE(your_connector_column, 'Type 2 AC')   AS connector_type,
  COALESCE(your_phases_column, 3)                AS phases,
  your_created_at_column     AS created_at
FROM your_existing_wallbox_table;
```

---

#### 2. Vehicles (`voltida_vehicles`)

| Expected View Column  | TypeScript Property | Type              | Values / Units   | Description & Common Aliases                                            |
| --------------------- | ------------------- | ----------------- | ---------------- | ----------------------------------------------------------------------- |
| `id`                  | `id`                | `UUID` / `TEXT`   | Unique ID        | Primary key (e.g., `car_id`, `vehicle_uuid`)                            |
| `user_id`             | `userId`            | `TEXT`            | User identifier  | Vehicle owner (e.g., `owner_id`, `driver_id`)                           |
| `name`                | `name`              | `TEXT`            | String           | Display name (e.g., `Tesla Model Y`, `car_name`)                        |
| `model`               | `model`             | `TEXT`            | String           | Model details (e.g., `Long Range 2024`, `trim`)                         |
| `battery_percent`     | `batteryPercent`    | `NUMERIC`         | `0` to `100`     | Current battery SoC (e.g., `state_of_charge`, `soc`, `current_battery`) |
| `target_percent`      | `targetPercent`     | `NUMERIC`         | `50` to `100`    | Desired charge limit (e.g., `target_soc`, `max_soc`, `charge_limit`)    |
| `plugged_in`          | `pluggedIn`         | `BOOLEAN`         | `true` / `false` | Cable connected status (e.g., `is_connected`, `cable_status`)           |
| `rfid_token`          | `rfidToken`         | `TEXT` (optional) | String           | Assigned RFID token (e.g., `rfid_key`, `rfid_card_id`)                  |
| `assigned_wallbox_id` | `assignedWallboxId` | `UUID` / `TEXT`   | UUID / null      | Preferred wallbox link (e.g., `preferred_charger_id`)                   |
| `created_at`          | —                   | `TIMESTAMPTZ`     | Timestamp        | Record creation time                                                    |

```sql
CREATE OR REPLACE VIEW voltida_vehicles AS
SELECT
  your_id_column             AS id,
  your_user_id_column        AS user_id,
  your_car_name_column       AS name,
  your_model_column          AS model,
  your_soc_column            AS battery_percent,
  COALESCE(your_target_soc_column, 80) AS target_percent,
  your_connected_column      AS plugged_in,
  your_rfid_column           AS rfid_token,
  your_wallbox_link_column   AS assigned_wallbox_id,
  your_created_at_column     AS created_at
FROM your_existing_vehicles_table;
```

---

#### 3. Driver Profiles (`voltida_driver_profiles`)

| Expected View Column | TypeScript Property | Type              | Values / Units  | Description & Common Aliases                                           |
| -------------------- | ------------------- | ----------------- | --------------- | ---------------------------------------------------------------------- |
| `id`                 | `id`                | `UUID` / `TEXT`   | Unique ID       | Profile primary key (e.g., `profile_uuid`)                             |
| `site_id`            | `siteId`            | `TEXT`            | Site identifier | e.g. `'demo-site-klagenfurt'` (e.g., `property_id`, `building_id`)     |
| `name`               | `name`              | `TEXT`            | String          | Driver name (e.g., `full_name`, `driver_name`)                         |
| `apartment_label`    | `apartmentLabel`    | `TEXT` (optional) | String          | Unit number (e.g., `address_home`, `flat_no`, `top_nr`, `door_number`) |
| `created_at`         | —                   | `TIMESTAMPTZ`     | Timestamp       | Record creation time                                                   |

```sql
CREATE OR REPLACE VIEW voltida_driver_profiles AS
SELECT
  your_id_column             AS id,
  your_site_id_column        AS site_id,
  your_full_name_column      AS name,
  your_address_home_column   AS apartment_label, -- 👈 Maps address_home to apartment_label
  your_created_at_column     AS created_at
FROM your_existing_profiles_table;
```

---

#### 4. Charging Sessions (`voltida_charging_sessions`)

| Expected View Column | TypeScript Property | Type              | Values / Units                           | Description & Common Aliases                                         |
| -------------------- | ------------------- | ----------------- | ---------------------------------------- | -------------------------------------------------------------------- |
| `id`                 | `id`                | `UUID` / `TEXT`   | Unique ID                                | Session primary key                                                  |
| `wallbox_id`         | `wallboxId`         | `UUID` / `TEXT`   | Wallbox UUID                             | Station where charge occurred                                        |
| `user_id`            | `userId`            | `TEXT`            | User identifier                          | Charging tenant                                                      |
| `profile_id`         | `profileId`         | `UUID` / `TEXT`   | Profile UUID                             | Linked profile (e.g., `userProfile`, `user_profile_id`, `driver_id`) |
| `rfid_token`         | `rfidToken`         | `TEXT` (optional) | String                                   | RFID used to authorize                                               |
| `mode`               | `mode`              | `TEXT`            | `'SMART_ECO'\|'PURE_SOLAR'\|'FAST_GRID'` | Strategy mode (e.g., `charging_mode`, `strategy`)                    |
| `start_time`         | `startTime`         | `TIMESTAMPTZ`     | Timestamp                                | Session start timestamp                                              |
| `end_time`           | `endTime`           | `TIMESTAMPTZ`     | Timestamp / null                         | Session completion timestamp                                         |
| `energy_kwh`         | `energyKwh`         | `NUMERIC`         | kWh                                      | Total energy delivered (e.g., `delivered_kwh`)                       |
| `current_power_kw`   | `currentPowerKw`    | `NUMERIC`         | kW                                       | Active power draw                                                    |
| `gea_share_percent`  | `geaSharePercent`   | `NUMERIC`         | `0` to `100`                             | % of energy from GEA/solar                                           |
| `total_cost_eur`     | `totalCostEur`      | `NUMERIC`         | EUR                                      | Accumulated charging cost                                            |
| `status`             | `status`            | `TEXT`            | `'Active'\|'Completed'\|'Cancelled'`     | Session state (e.g., `session_status`)                               |

```sql
CREATE OR REPLACE VIEW voltida_charging_sessions AS
SELECT
  your_id_column             AS id,
  your_wallbox_id_column     AS wallbox_id,
  your_user_id_column        AS user_id,
  your_user_profile_column   AS profile_id, -- 👈 Maps userProfile -> profile_id
  your_rfid_column           AS rfid_token,
  your_mode_column           AS mode,
  your_start_time_column     AS start_time,
  your_end_time_column       AS end_time,
  your_energy_kwh_column     AS energy_kwh,
  your_power_kw_column       AS current_power_kw,
  your_gea_share_column      AS gea_share_percent,
  your_total_cost_column     AS total_cost_eur,
  your_status_column         AS status
FROM your_existing_sessions_table;
```

---

#### 5. Energy Tariffs (`voltida_energy_tariffs`)

| Expected View Column     | TypeScript Property  | Type            | Values / Units | Description & Common Aliases                          |
| ------------------------ | -------------------- | --------------- | -------------- | ----------------------------------------------------- |
| `id`                     | `id`                 | `UUID` / `TEXT` | Unique ID      | Tariff ID                                             |
| `name`                   | `name`               | `TEXT`          | String         | Tariff name (e.g., `tariff_label`, `plan_name`)       |
| `gea_rate_eur_kwh`       | `geaRateEurKwh`      | `NUMERIC`       | EUR / kWh      | GEA community rate (e.g., `0.163`, `solar_rate`)      |
| `grid_rate_eur_kwh`      | `gridRateEurKwh`     | `NUMERIC`       | EUR / kWh      | Standard utility rate (e.g., `0.319`, `utility_rate`) |
| `grid_fee_saved_eur_kwh` | `gridFeeSavedEurKwh` | `NUMERIC`       | EUR / kWh      | Network fee saved (e.g., `0.071`, `network_rebate`)   |
| `active_from`            | —                    | `TIMESTAMPTZ`   | Timestamp      | Validity start date                                   |

```sql
CREATE OR REPLACE VIEW voltida_energy_tariffs AS
SELECT
  your_id_column             AS id,
  your_name_column           AS name,
  your_gea_rate_column       AS gea_rate_eur_kwh,
  your_grid_rate_column      AS grid_rate_eur_kwh,
  your_fee_saved_column      AS grid_fee_saved_eur_kwh,
  your_active_from_column    AS active_from
FROM your_existing_tariffs_table;
```

---

#### 6. Live Charger Telemetry (`voltida_charger_telemetry`)

| Expected View Column | TypeScript Property | Type            | Values / Units | Description & Common Aliases                  |
| -------------------- | ------------------- | --------------- | -------------- | --------------------------------------------- |
| `id`                 | —                   | `UUID` / `TEXT` | Unique ID      | Telemetry record ID                           |
| `wallbox_id`         | —                   | `UUID` / `TEXT` | Wallbox UUID   | Station identifier                            |
| `recorded_at`        | `recordedAt`        | `TIMESTAMPTZ`   | Timestamp      | Sensor reading timestamp                      |
| `current_power_kw`   | `currentPowerKw`    | `NUMERIC`       | kW             | Active power draw (e.g., `active_power`)      |
| `l1_amp`             | `l1Amp`             | `NUMERIC`       | Amperes        | Phase 1 current (e.g., `current_l1`)          |
| `l2_amp`             | `l2Amp`             | `NUMERIC`       | Amperes        | Phase 2 current (e.g., `current_l2`)          |
| `l3_amp`             | `l3Amp`             | `NUMERIC`       | Amperes        | Phase 3 current (e.g., `current_l3`)          |
| `pv_percent`         | `pvPercent`         | `NUMERIC`       | `0` to `100`   | % power from solar (e.g., `solar_percentage`) |
| `grid_kw`            | `gridKw`            | `NUMERIC`       | kW             | Power imported from grid                      |
| `pv_kw`              | `pvKw`              | `NUMERIC`       | kW             | Power generated from solar                    |

```sql
CREATE OR REPLACE VIEW voltida_charger_telemetry AS
SELECT
  your_id_column             AS id,
  your_wallbox_id_column     AS wallbox_id,
  your_timestamp_column      AS recorded_at,
  your_active_kw_column      AS current_power_kw,
  your_l1_column             AS l1_amp,
  your_l2_column             AS l2_amp,
  your_l3_column             AS l3_amp,
  your_solar_pct_column      AS pv_percent,
  your_grid_kw_column        AS grid_kw,
  your_solar_kw_column       AS pv_kw
FROM your_existing_telemetry_table;
```

---

#### 7. Charging Settings (`voltida_charging_settings`)

| Expected View Column    | TypeScript Property   | Type            | Values / Units                           | Description & Common Aliases   |
| ----------------------- | --------------------- | --------------- | ---------------------------------------- | ------------------------------ |
| `id`                    | `id`                  | `UUID` / `TEXT` | Unique ID                                | Settings record ID             |
| `site_id`               | `siteId`              | `TEXT`          | Site identifier                          | Site identifier                |
| `user_id`               | `userId`              | `TEXT`          | User identifier                          | Tenant identifier              |
| `mode`                  | `mode`                | `TEXT`          | `'SMART_ECO'\|'PURE_SOLAR'\|'FAST_GRID'` | Active strategy mode           |
| `buffer_charge_percent` | `bufferChargePercent` | `NUMERIC`       | `0` to `100`                             | Immediate charge SoC threshold |
| `departure_at`          | `departureAt`         | `TIMESTAMPTZ`   | Timestamp                                | Scheduled departure timestamp  |
| `target_percent`        | `targetPercent`       | `NUMERIC`       | `50` to `100`                            | Target charge SoC              |
| `updated_at`            | `updatedAt`           | `TIMESTAMPTZ`   | Timestamp                                | Last modified timestamp        |

```sql
CREATE OR REPLACE VIEW voltida_charging_settings AS
SELECT
  your_id_column             AS id,
  your_site_id_column        AS site_id,
  your_user_id_column        AS user_id,
  your_mode_column           AS mode,
  your_buffer_pct_column     AS buffer_charge_percent,
  your_departure_column      AS departure_at,
  your_target_pct_column     AS target_percent,
  your_updated_at_column     AS updated_at
FROM your_existing_settings_table;
```

---

#### 8. Day-Ahead Price Points (`voltida_price_points`)

| Expected View Column | TypeScript Property | Type            | Values / Units   | Description & Common Aliases            |
| -------------------- | ------------------- | --------------- | ---------------- | --------------------------------------- |
| `id`                 | —                   | `UUID` / `TEXT` | Unique ID        | Record ID                               |
| `site_id`            | —                   | `TEXT`          | Site identifier  | Site identifier                         |
| `price_date`         | —                   | `DATE`          | `YYYY-MM-DD`     | Date of price feed                      |
| `hour`               | `hour`              | `SMALLINT`      | `0` to `23`      | Hour of the day                         |
| `price_ct_kwh`       | `priceCtKwh`        | `NUMERIC`       | ct / kWh         | Market price (e.g., `spot_price_cents`) |
| `cheapest`           | `cheapest`          | `BOOLEAN`       | `true` / `false` | Is in cheapest daily window             |
| `source`             | `source`            | `TEXT`          | String           | e.g. `'EPEX Spot / aWATTar'`            |

```sql
CREATE OR REPLACE VIEW voltida_price_points AS
SELECT
  your_id_column             AS id,
  your_site_id_column        AS site_id,
  your_date_column           AS price_date,
  your_hour_column           AS hour,
  your_price_cents_column    AS price_ct_kwh,
  your_is_cheap_column       AS cheapest,
  COALESCE(your_source_col, 'EPEX Spot / aWATTar') AS source
FROM your_existing_prices_table;
```

---

#### 9. 15-Minute Load Profile (`voltida_load_profile`)

| Expected View Column | TypeScript Property | Type            | Values / Units  | Description & Common Aliases          |
| -------------------- | ------------------- | --------------- | --------------- | ------------------------------------- |
| `id`                 | —                   | `UUID` / `TEXT` | Unique ID       | Record ID                             |
| `site_id`            | —                   | `TEXT`          | Site identifier | Site identifier                       |
| `interval_start`     | `intervalStart`     | `TIMESTAMPTZ`   | Timestamp       | 15-min window start (e.g., `'01:00'`) |
| `energy_kwh`         | `energyKwh`         | `NUMERIC`       | kWh             | Total interval consumption            |
| `gea_kwh`            | `geaKwh`            | `NUMERIC`       | kWh             | Solar community energy consumed       |
| `grid_kwh`           | `gridKwh`           | `NUMERIC`       | kWh             | Utility grid energy consumed          |
| `cost_eur`           | `costEur`           | `NUMERIC`       | EUR             | Interval cost                         |

```sql
CREATE OR REPLACE VIEW voltida_load_profile AS
SELECT
  your_id_column             AS id,
  your_site_id_column        AS site_id,
  your_interval_time_column  AS interval_start,
  your_total_kwh_column      AS energy_kwh,
  your_solar_kwh_column      AS gea_kwh,
  your_grid_kwh_column       AS grid_kwh,
  your_interval_cost_column  AS cost_eur
FROM your_existing_load_profile_table;
```

---

#### 10. RFID Key Assignments (`voltida_rfid_assignments`)

| Expected View Column | TypeScript Property | Type            | Values / Units      | Description & Common Aliases        |
| -------------------- | ------------------- | --------------- | ------------------- | ----------------------------------- |
| `id`                 | `id`                | `UUID` / `TEXT` | Unique ID           | Assignment ID                       |
| `site_id`            | `siteId`            | `TEXT`          | Site identifier     | Site identifier                     |
| `rfid_token`         | `rfidToken`         | `TEXT`          | String              | Physical card ID (e.g., `card_uid`) |
| `profile_id`         | `profileId`         | `UUID` / `TEXT` | Profile UUID        | Linked driver profile ID            |
| `vehicle_id`         | `vehicleId`         | `UUID` / `TEXT` | Vehicle UUID / null | Optional vehicle link               |
| `created_at`         | —                   | `TIMESTAMPTZ`   | Timestamp           | Record creation time                |

```sql
CREATE OR REPLACE VIEW voltida_rfid_assignments AS
SELECT
  your_id_column             AS id,
  your_site_id_column        AS site_id,
  your_card_uid_column       AS rfid_token,
  your_profile_id_column     AS profile_id,
  your_vehicle_id_column     AS vehicle_id,
  your_created_at_column     AS created_at
FROM your_existing_rfid_table;
```

---

### 5.4 Initial Database Seeding (Required Tariffs & Price Points)

When deploying to a live Supabase environment, certain tables require initial seed rows for the module to calculate billing, cost forecasts, and chart data.

#### 1. Mandatory Energy Tariff Row (Required for Pricing & Billing)

The module **requires at least one tariff row** in `voltida_energy_tariffs` to compute session costs, savings, and GEA solar community billing:

```sql
-- Insert default energy community tariff (adjust rates for your region)
INSERT INTO voltida_energy_tariffs (
  name,
  gea_rate_eur_kwh,
  grid_rate_eur_kwh,
  grid_fee_saved_eur_kwh,
  active_from
) VALUES (
  'GEA Community Flex',  -- Energy community tariff name
  0.163,                 -- GEA solar rate in €/kWh (16.3 ct/kWh)
  0.319,                 -- Standard grid utility rate in €/kWh (31.9 ct/kWh)
  0.071,                 -- Network grid fee saved per kWh (7.1 ct/kWh)
  now()
)
ON CONFLICT DO NOTHING;
```

#### 2. Sample 24-Hour Day-Ahead Price Points (for Testing Chart UI)

To immediately populate the 24-hour day-ahead spot market price chart with realistic values for `current_date`:

```sql
-- Generate 24 hourly price points for today
INSERT INTO voltida_price_points (site_id, price_date, hour, price_ct_kwh, cheapest, source)
SELECT
  'demo-site-klagenfurt',
  current_date,
  h,
  ROUND((8.5 + (sin(h::numeric / 3.8) * 6.2) + (random() * 2.5))::numeric, 2),
  false,
  'EPEX Spot / aWATTar'
FROM generate_series(0, 23) AS h
ON CONFLICT (site_id, price_date, hour) DO NOTHING;

-- Mark the 6 cheapest hours dynamically
WITH cheap_hours AS (
  SELECT hour
  FROM voltida_price_points
  WHERE site_id = 'demo-site-klagenfurt' AND price_date = current_date
  ORDER BY price_ct_kwh ASC
  LIMIT 6
)
UPDATE voltida_price_points
SET cheapest = true
WHERE site_id = 'demo-site-klagenfurt'
  AND price_date = current_date
  AND hour IN (SELECT hour FROM cheap_hours);
```

---

### 5.5 Automated Day-Ahead Market Price Ingestion (Edge Function + Cron)

In production, energy prices should be automatically synced daily from the Austrian spot electricity market (EPEX Spot / aWATTar API).

#### 1. Supabase Edge Function (`supabase/functions/fetch-prices/index.ts`)

Deploy this Edge Function to fetch day-ahead hourly market data and compute the cheapest charging hours:

```typescript
// supabase/functions/fetch-prices/index.ts
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

Deno.serve(async () => {
  try {
    // 1. Fetch Austrian day-ahead market data from aWATTar API
    const res = await fetch("https://api.awattar.at/v1/marketdata");
    if (!res.ok) throw new Error(`aWATTar API error: ${res.status}`);
    const { data } = await res.json();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const priceDate = tomorrow.toISOString().split("T")[0];

    // 2. Transform into PricePoint rows (convert €/MWh to ct/kWh)
    const prices = data.slice(0, 24).map((entry: { marketprice: number }, hour: number) => ({
      site_id: "demo-site-klagenfurt",
      price_date: priceDate,
      hour,
      price_ct_kwh: Number((entry.marketprice / 10).toFixed(3)), // 1 €/MWh = 0.1 ct/kWh
      cheapest: false,
      source: "EPEX Spot / aWATTar",
    }));

    // 3. Flag the 6 lowest price hours as optimal charge windows
    const sorted = [...prices].sort((a, b) => a.price_ct_kwh - b.price_ct_kwh);
    const cheapHourSet = new Set(sorted.slice(0, 6).map((p) => p.hour));
    prices.forEach((p) => {
      if (cheapHourSet.has(p.hour)) p.cheapest = true;
    });

    // 4. Upsert into database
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

#### 2. Schedule via Supabase Cron (pg_cron)

Day-ahead spot prices for tomorrow are published daily at ~13:00–14:00 CET. Schedule the function in your Supabase SQL Editor or Edge Functions dashboard:

```sql
-- Runs daily at 13:00 UTC (14:00 CET / 15:00 CEST)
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

### 5.6 Production Security & User-Scoped Row Level Security (RLS)

The starter migration script in [Section 5.1](#51-quick-setup-complete-idempotent-sql-migration-script) uses permissive development policies (`USING (true)`) so that initial setup and testing work out of the box.

Before promoting to production with authenticated tenants, execute the following SQL to enforce strict **user-scoped and tenant-isolated access**:

```sql
-- ==============================================================================
-- PRODUCTION RLS POLICIES — Run before going live
-- ==============================================================================

-- 1. Drop development starter policies
DROP POLICY IF EXISTS "voltida wallboxes access"          ON voltida_wallboxes;
DROP POLICY IF EXISTS "voltida sessions access"           ON voltida_charging_sessions;
DROP POLICY IF EXISTS "voltida vehicles access"           ON voltida_vehicles;
DROP POLICY IF EXISTS "voltida driver profiles access"    ON voltida_driver_profiles;
DROP POLICY IF EXISTS "voltida rfid assignments access"   ON voltida_rfid_assignments;
DROP POLICY IF EXISTS "voltida charging settings access"  ON voltida_charging_settings;

-- 2. User-scoped Wallboxes (tenants see and control only their assigned stations)
CREATE POLICY "users manage own wallboxes"
  ON voltida_wallboxes FOR ALL
  USING (user_id = auth.uid()::text)
  WITH CHECK (user_id = auth.uid()::text);

-- 3. User-scoped Vehicles (tenants see and configure only their own EVs)
CREATE POLICY "users manage own vehicles"
  ON voltida_vehicles FOR ALL
  USING (user_id = auth.uid()::text)
  WITH CHECK (user_id = auth.uid()::text);

-- 4. User-scoped Charging Sessions
CREATE POLICY "users manage own sessions"
  ON voltida_charging_sessions FOR ALL
  USING (user_id = auth.uid()::text)
  WITH CHECK (user_id = auth.uid()::text);

-- 5. User-scoped Charging Settings
CREATE POLICY "users manage own settings"
  ON voltida_charging_settings FOR ALL
  USING (user_id = auth.uid()::text)
  WITH CHECK (user_id = auth.uid()::text);

-- 6. Site-scoped Community Profiles (tenants in the same site can view driver names for occupancy)
CREATE POLICY "site members read community profiles"
  ON voltida_driver_profiles FOR SELECT
  USING (true); -- Or check membership via: site_id IN (SELECT site_id FROM user_sites WHERE user_id = auth.uid()::text)

-- 7. RFID assignments (users see assignments belonging to their profile/vehicles)
CREATE POLICY "users manage own rfid assignments"
  ON voltida_rfid_assignments FOR ALL
  USING (
    profile_id IN (SELECT id FROM voltida_driver_profiles WHERE user_id = auth.uid()::text)
    OR vehicle_id IN (SELECT id FROM voltida_vehicles WHERE user_id = auth.uid()::text)
  )
  WITH CHECK (
    profile_id IN (SELECT id FROM voltida_driver_profiles WHERE user_id = auth.uid()::text)
  );
```

---

## 6. SmartChargingAdapter — Full API Contract

The `SmartChargingAdapter` interface defines **17 methods** that the UI calls. Every method returns a `Promise`. Here is the complete contract with expected behavior:

```typescript
export interface SmartChargingAdapter {
  readonly source: "mock" | "supabase" | (string & {});

  // ─── Wallbox / Station Management ───────────────────────
  getWallbox(userId: string): Promise<Wallbox>;
  getWallboxes(userId: string): Promise<Wallbox[]>;
  getWallboxAvailability(
    wallboxId: string,
    userId: string,
  ): Promise<WallboxAvailability>;
  saveWallbox(wallbox: Wallbox): Promise<Wallbox>;
  deleteWallbox(wallboxId: string): Promise<void>;

  // ─── Energy Tariffs ─────────────────────────────────────
  getTariff(): Promise<Tariff>;

  // ─── Vehicles ───────────────────────────────────────────
  getVehicles(userId: string): Promise<Vehicle[]>;
  updateVehicle(
    vehicleId: string,
    patch: Pick<Vehicle, "batteryPercent" | "targetPercent">,
  ): Promise<Vehicle>;

  // ─── Multi-Tenant Profiles & RFID ──────────────────────
  getDriverProfiles(siteId: string): Promise<DriverProfile[]>;
  getRfidAssignments(siteId: string): Promise<RfidAssignment[]>;
  assignRfid(input: {
    siteId: string;
    rfidToken: string;
    profileId: string;
    vehicleId?: string;
  }): Promise<RfidAssignment>;

  // ─── Charging Settings ─────────────────────────────────
  getChargingSettings(
    siteId: string,
    userId: string,
  ): Promise<ChargingSettings>;
  saveChargingSettings(settings: ChargingSettings): Promise<ChargingSettings>;

  // ─── Telemetry & Market Data ───────────────────────────
  getTelemetry(wallboxId: string): Promise<ChargingTelemetry>;
  getPricePlan(siteId: string): Promise<PricePoint[]>;
  getLoadProfile(siteId: string, userId?: string): Promise<LoadProfilePoint[]>;

  // ─── Session Lifecycle ─────────────────────────────────
  getActiveSession(userId: string): Promise<ChargingSession | null>;
  startSession(input: {
    wallboxId: string;
    userId: string;
    mode: ChargingMode;
    profileId?: string;
    rfidToken?: string;
  }): Promise<ChargingSession>;
  completeSession(
    sessionId: string,
    patch: Pick<
      ChargingSession,
      "energyKwh" | "currentPowerKw" | "geaSharePercent" | "totalCostEur"
    >,
  ): Promise<ChargingSession>;
}
```

### Method-by-Method Behavior Contract

| Method                                      | Called When                  | Expected Return                                 | Polling?      |
| ------------------------------------------- | ---------------------------- | ----------------------------------------------- | ------------- |
| `getWallboxes(userId)`                      | Component mount              | All wallboxes for user, ordered by `created_at` | Once          |
| `getWallboxAvailability(wallboxId, userId)` | Mount + every 10s            | Occupancy state of the active wallbox           | **Yes (10s)** |
| `getTariff()`                               | Mount                        | Most recent active tariff                       | Once          |
| `getVehicles(userId)`                       | Mount                        | All vehicles for user                           | Once          |
| `getPricePlan(siteId)`                      | Mount                        | 24 hourly price points for tomorrow             | Once          |
| `getLoadProfile(siteId, userId)`            | Mount                        | Up to 96 15-min intervals                       | Once          |
| `getChargingSettings(siteId, userId)`       | Mount                        | User's saved optimization prefs                 | Once          |
| `getActiveSession(userId)`                  | Mount                        | Current active session or `null`                | Once          |
| `getTelemetry(wallboxId)`                   | Mount + every 5s             | Latest hardware readings                        | **Yes (5s)**  |
| `startSession(input)`                       | User clicks "Charge now"     | New session with `status: "Active"`             | —             |
| `completeSession(id, patch)`                | User clicks "Stop"           | Updated session with `status: "Completed"`      | —             |
| `saveWallbox(wallbox)`                      | User links new station       | Upserted wallbox record                         | —             |
| `deleteWallbox(wallboxId)`                  | User unlinks station         | void                                            | —             |
| `updateVehicle(id, patch)`                  | User adjusts SoC slider      | Updated vehicle record                          | —             |
| `saveChargingSettings(settings)`            | Mode/target/departure change | Persisted settings                              | —             |

---

## 7. State Management & Lifecycle

The module uses **React hooks exclusively** (`useState`, `useEffect`, `useMemo`, `useCallback`) — no external state management library (Redux, Zustand, etc.) is required.

### 7.1 Mount Sequence

On first render, the component fires a single `Promise.all` to hydrate all initial data:

```
Component Mounts
    │
    ├─ Promise.all([
    │    adapter.getWallboxes(userId),
    │    adapter.getTariff(),
    │    adapter.getVehicles(userId),
    │    adapter.getPricePlan(siteId),
    │    adapter.getLoadProfile(siteId, userId),
    │    adapter.getChargingSettings(siteId, userId),
    │    adapter.getActiveSession(userId),
    │  ])
    │
    ├─ Then sequentially:
    │    adapter.getTelemetry(activeWallbox.id)
    │    adapter.getWallboxAvailability(activeWallbox.id, userId)
    │
    └─ State hydrated → first render with data
```

### 7.2 Polling Intervals

| What               | Interval                 | Adapter Method                               | Cleanup                                      |
| ------------------ | ------------------------ | -------------------------------------------- | -------------------------------------------- |
| Telemetry refresh  | 5 seconds                | `getTelemetry(wallbox.id)`                   | `clearInterval` on unmount or wallbox change |
| Availability check | 10 seconds               | `getWallboxAvailability(wallbox.id, userId)` | `clearInterval` on unmount                   |
| Session timer      | 5 seconds (while active) | Internal counter only                        | `clearInterval` when session ends            |

### 7.3 Optimistic Updates

All UI state changes are applied **immediately** for zero perceived latency:

- **Mode selection** → `setMode()` instantly, then `saveChargingSettings()` async
- **SoC slider** → `updateVehicle()` and `setTarget()` immediately
- **Start/Stop charging** → Button enters loading state, session created/completed via adapter, then state reconciled
- **Station link/unlink** → Added to local `wallboxes[]` array immediately, adapter persists async

### 7.4 Session Lifecycle State Machine

```
     ┌──────────┐
     │  IDLE    │ ← No active session
     └────┬─────┘
          │ User clicks "Charge Now"
          │ (requires: wallbox + vehicle.pluggedIn + !isBlocked)
          ▼
  ┌───────────────┐
  │  STARTING...  │ ← isSessionLoading = true
  └───────┬───────┘
          │ adapter.startSession() resolves
          ▼
     ┌──────────┐
     │  ACTIVE  │ ← session.status === "Active"
     │          │   telemetry polling, energy counter running
     └────┬─────┘
          │ User clicks "Stop Charging"
          ▼
  ┌───────────────┐
  │  STOPPING...  │ ← isSessionLoading = true
  └───────┬───────┘
          │ adapter.completeSession() resolves
          ▼
     ┌──────────┐
     │  IDLE    │ ← session = undefined
     └──────────┘
```

---

## 8. Styling & Design System Requirements

The module's CSS is **self-contained within `src/index.css`** using the `.smart-*` class namespace. To integrate, the Voltida host app must provide the CSS custom properties (design tokens) that the module references.

### 8.1 Required CSS Custom Properties

The module reads from a parent element with class `.reference-app`. Define these tokens either globally or on a wrapper:

```css
.reference-app {
  /* ── Backgrounds ── */
  --ref-bg: #ffffff; /* Page / app background */
  --ref-panel: #ffffff; /* Card / panel background */
  --ref-soft: #f3f5f1; /* Subtle background for tags, pills */

  /* ── Text Colors ── */
  --ref-text: #111111; /* Primary text */
  --ref-muted: #68706a; /* Secondary / label text */

  /* ── Borders ── */
  --ref-border: #222222; /* Strong borders */
  --ref-line: #d9d9d9; /* Subtle divider lines */

  /* ── Accent Colors ── */
  --ref-lime: #baff62; /* Primary accent (charging active, buttons) */
  --ref-green: #65a920; /* Success / available indicators */
}

/* Dark theme variant */
.reference-app.theme-dark {
  --ref-bg: #101311;
  --ref-panel: #171b18;
  --ref-soft: #202620;
  --ref-text: #f5f6f3;
  --ref-muted: #a2aaa2;
  --ref-border: #aab2a9;
  --ref-line: #394239;
  --ref-lime: #baff62;
  --ref-green: #baff62;
}
```

### 8.2 Required CSS Classes from Host

The module uses some shared utility classes that must exist in the host's CSS:

```css
/* Panel container */
.reference-panel {
  border: 1px solid var(--ref-line);
  background: var(--ref-panel);
}

/* Primary action button */
.reference-lime-button {
  background: var(--ref-lime);
  color: #111;
  border: none;
  font-weight: 700;
  cursor: pointer;
}

/* Outline button */
.reference-outline-button {
  background: transparent;
  border: 1px solid var(--ref-line);
  color: var(--ref-text);
  font-weight: 600;
  cursor: pointer;
}

/* Dark button */
.reference-black-button {
  background: #111;
  color: #fff;
  border: 1px solid #333;
  font-weight: 600;
}

/* Section title bar */
.reference-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 15px;
  border-bottom: 1px solid var(--ref-line);
  font-size: 11px;
  font-weight: 700;
}
```

### 8.3 Smart Charging CSS Classes (in `index.css`)

All module-specific styles live under the `.smart-*` namespace (approximately lines 985–1700 of `src/index.css`). Key class families:

| Prefix                 | Purpose                              |
| ---------------------- | ------------------------------------ |
| `.smart-page`          | Root grid container                  |
| `.smart-header-*`      | Header card and availability banner  |
| `.smart-telemetry-*`   | Live telemetry panel                 |
| `.smart-toggle-switch` | Charging ON/OFF toggle with 5 states |
| `.smart-source-*`      | PV vs Grid energy split              |
| `.smart-billing-*`     | Live/estimated consumption card      |
| `.smart-vehicle-*`     | Vehicle panel elements               |
| `.smart-mode-*`        | Strategy selector buttons            |
| `.smart-buffer-*`      | Buffer charge control                |
| `.smart-station-*`     | Station manager drawer/cards         |
| `.smart-planner-*`     | Price chart and schedule planner     |
| `.smart-ledger-*`      | Load profile table and filters       |
| `.smart-bar-*`         | Price chart bar elements             |
| `.planner-*`           | Date/time picker and console cards   |

### 8.4 External Icon Dependency

The module imports ~30 icons from `lucide-react`. Ensure it's installed:

```bash
npm install lucide-react
```

Icons used: `Activity`, `BatteryCharging`, `CalendarDays`, `CarFront`, `Check`, `ChevronDown`, `ChevronLeft`, `ChevronRight`, `CircleHelp`, `CircleStop`, `Clock`, `Download`, `Gauge`, `Grid3X3`, `KeyRound`, `Link2`, `Loader2`, `LockKeyhole`, `PlugZap`, `Plus`, `Power`, `PowerOff`, `ReceiptText`, `ShieldCheck`, `Sparkles`, `Sun`, `TimerReset`, `Trash2`, `TrendingDown`, `X`, `Zap`

### 8.5 Tailwind CSS Utility Usage

The component uses a small number of Tailwind utility classes (mainly `size-*`, `text-[var(...)]`, `shrink-0`, `gap-*`, `flex`, `items-center`). If Tailwind is already installed in your project, these classes work automatically without any additional configuration.

### 8.6 Tailwind CSS Utility Fallbacks (Vanilla CSS)

If your project does not use Tailwind CSS, add this lightweight snippet directly into your global stylesheet to support all utility classes used by the module:

```css
/* ── Tailwind Fallback Utility Classes (if Tailwind is not installed) ── */
.size-3   { width: 12px; height: 12px; }
.size-3\.5, .size-3\.5 { width: 14px; height: 14px; }
.size-4   { width: 16px; height: 16px; }
.size-5   { width: 20px; height: 20px; }
.size-6   { width: 24px; height: 24px; }
.size-7   { width: 28px; height: 28px; }
.shrink-0 { flex-shrink: 0; }

@keyframes spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
.animate-spin {
  animation: spin 1s linear infinite;
}
```

---

## 9. Plug-and-Play Integration Guide

### 9.1 Minimal Integration (5 Minutes)

**Step 1:** Copy the `src/modules/smart-charging/` folder into your project.

**Step 2:** Install the one required dependency:

```bash
npm install lucide-react
```

**Step 3:** Add the CSS custom properties to your root CSS (see [Section 8.1](#81-required-css-custom-properties)). If you want to use the bundled styles as-is, copy the `.smart-*` CSS rules from `src/index.css` (approximately lines 985–1700) into your own stylesheet.

**Step 4:** Wrap your render context in a `.reference-app` container (or add the CSS variables at `:root` level):

```tsx
import { SmartCharging } from "./modules/smart-charging";

function App() {
  return (
    <div className="reference-app">
      <SmartCharging language="de" />
    </div>
  );
}
```

This renders the module with the **built-in mock adapter** — fully interactive, no backend needed.

### 9.2 Production Integration (With Your Backend)

**Step 1:** Implement the `SmartChargingAdapter` interface with your API calls (see [Section 10](#10-custom-backend-adapter-implementation)).

**Step 2:** Pass it via props:

```tsx
import { SmartCharging } from "./modules/smart-charging";
import { myVoltidaAdapter } from "./adapters/voltidaAdapter";
import { useAuth } from "./hooks/useAuth";
import { useCurrentSite } from "./hooks/useCurrentSite";

function ChargingDashboard() {
  const { user } = useAuth();
  const { site } = useCurrentSite();

  return (
    <div className="reference-app">
      <SmartCharging
        language="de"
        userId={user.id}
        siteId={site.id}
        adapter={myVoltidaAdapter}
        onSessionChange={(session) => {
          // React to session start/stop in host app
          if (!session) {
            console.log("Charging session ended");
          }
        }}
      />
    </div>
  );
}
```

### 9.3 Switching the Default Adapter

Alternatively, modify `adapter.ts` to point to your adapter:

```typescript
// adapter.ts — custom
import { myVoltidaAdapter } from "./myVoltidaAdapter";
import type { SmartChargingAdapter } from "./types";

export const smartChargingAdapter: SmartChargingAdapter = myVoltidaAdapter;
```

Now every `<SmartCharging />` instance uses your adapter by default without needing the `adapter` prop.

### 9.4 Environment Variables & Runtime Mode Auto-Detection

The Supabase adapter (`supabaseAdapter.ts`) automatically detects whether live Supabase credentials are present in the environment via `isSupabaseConfigured()`.

#### 1. Vite Configuration (`.env.local`)

In the project root, create or update `.env.local`:

```env
# Supabase Project Credentials (from Supabase Dashboard → Settings → API)
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### 2. Next.js Configuration (`.env.local`)

For Next.js projects, use `NEXT_PUBLIC_` prefixes:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

And adjust the environment variable reads in `supabaseAdapter.ts`:

```typescript
// For Next.js:
const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "") as string;
const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "") as string;
```

> ⚠️ **Dev Server Restart:** Always restart your local development server (`npm run dev`) after modifying `.env.local` for environment variables to take effect.
>
> 💡 **Visual Mode Indicator:** The module's header status badge automatically displays **"Supabase"** when live credentials are active, or **"Demo"** when operating against the in-memory mock adapter.

### 9.5 Framework Routing Setup (React Router & Next.js)

#### 1. React Router (v6 / v7)

```tsx
// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SmartCharging } from "@/modules/smart-charging";
import { useAuth } from "@/hooks/useAuth";
import { useCurrentSite } from "@/hooks/useCurrentSite";

function ChargingRoute() {
  const { user } = useAuth();
  const { site } = useCurrentSite();

  if (!user || !site) return <div className="p-8 text-center">Loading user session...</div>;

  return (
    <div className="reference-app">
      <SmartCharging
        language="de"
        userId={user.id}
        siteId={site.id}
      />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/smart-charging" element={<ChargingRoute />} />
      </Routes>
    </BrowserRouter>
  );
}
```

#### 2. Next.js App Router (`app/smart-charging/page.tsx`)

```tsx
// src/app/smart-charging/page.tsx
"use client";

import { SmartCharging } from "@/modules/smart-charging";
import { useUser } from "@clerk/nextjs"; // or your auth provider

export default function SmartChargingPage() {
  const { user, isLoaded } = useUser();

  if (!isLoaded) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="reference-app">
      <SmartCharging
        language="de"
        userId={user?.id ?? "demo-user"}
        siteId="demo-site-klagenfurt"
      />
    </div>
  );
}
```

### 9.6 Changes Required in Your Existing Platform

| Area             | What to Do                                                                                                                               | Effort  |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| **Database**     | Create the 11 tables described in [Section 5](#5-data-layer--database-schema), or map your existing tables                               | Medium  |
| **API Layer**    | Implement the 17 adapter methods to call your API endpoints                                                                              | Medium  |
| **CSS**          | Define the 10 CSS custom properties from Section 8.1                                                                                     | Low     |
| **CSS Classes**  | Include `.reference-panel`, `.reference-lime-button`, `.reference-outline-button`, `.reference-black-button`, `.reference-section-title` | Low     |
| **Module CSS**   | Copy the `.smart-*` CSS rules (~700 lines) into your stylesheet                                                                          | Low     |
| **Dependencies** | `npm install lucide-react`                                                                                                               | Trivial |
| **Auth**         | Pass authenticated `userId` and `siteId` as props                                                                                        | Low     |
| **Routing**      | Add a route/page that renders `<SmartCharging />`                                                                                        | Trivial |

---

## 10. Custom Backend Adapter Implementation

Here is a complete, production-ready adapter template using a generic REST API client:

```typescript
import type { SmartChargingAdapter } from "./types";

const API_BASE = "https://api.voltida.com/v1";

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getAccessToken()}`, // your auth
      ...options?.headers,
    },
    ...options,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json();
}

export const voltidaApiAdapter: SmartChargingAdapter = {
  source: "voltida-api",

  async getWallbox(userId) {
    return api(`/users/${userId}/wallboxes/primary`);
  },

  async getWallboxes(userId) {
    return api(`/users/${userId}/wallboxes`);
  },

  async getWallboxAvailability(wallboxId, userId) {
    return api(`/wallboxes/${wallboxId}/availability?userId=${userId}`);
  },

  async saveWallbox(wallbox) {
    return api(`/wallboxes`, {
      method: "PUT",
      body: JSON.stringify(wallbox),
    });
  },

  async deleteWallbox(wallboxId) {
    await api(`/wallboxes/${wallboxId}`, { method: "DELETE" });
  },

  async getTariff() {
    return api(`/energy/tariffs/current`);
  },

  async getVehicles(userId) {
    return api(`/users/${userId}/vehicles`);
  },

  async updateVehicle(vehicleId, patch) {
    return api(`/vehicles/${vehicleId}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  async getDriverProfiles(siteId) {
    return api(`/sites/${siteId}/driver-profiles`);
  },

  async getRfidAssignments(siteId) {
    return api(`/sites/${siteId}/rfid-assignments`);
  },

  async assignRfid(input) {
    return api(`/rfid-assignments`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async getChargingSettings(siteId, userId) {
    return api(`/sites/${siteId}/settings?userId=${userId}`);
  },

  async saveChargingSettings(settings) {
    return api(`/charging-settings`, {
      method: "PUT",
      body: JSON.stringify(settings),
    });
  },

  async getTelemetry(wallboxId) {
    return api(`/wallboxes/${wallboxId}/telemetry/latest`);
  },

  async getPricePlan(siteId) {
    return api(`/sites/${siteId}/prices/day-ahead`);
  },

  async getLoadProfile(siteId, userId) {
    const params = userId ? `?userId=${userId}` : "";
    return api(`/sites/${siteId}/load-profile/15min${params}`);
  },

  async getActiveSession(userId) {
    return api(`/users/${userId}/sessions/active`);
  },

  async startSession(input) {
    return api(`/sessions/start`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async completeSession(sessionId, patch) {
    return api(`/sessions/${sessionId}/complete`, {
      method: "POST",
      body: JSON.stringify(patch),
    });
  },
};
```

### API Response Shape Requirements

Every API endpoint **must** return JSON objects matching the TypeScript interfaces from [Section 4](#4-complete-type-system-reference) **exactly** — using **camelCase** property names (not snake_case). The adapter is responsible for any field name transformation.

If your backend uses snake_case (like the Supabase adapter does), add mapping functions:

```typescript
// Example: map snake_case DB row → camelCase TypeScript interface
const toWallbox = (row: any): Wallbox => ({
  id: row.id,
  userId: row.user_id,
  serialNumber: row.serial_number,
  modelName: row.model_name,
  maxPowerKw: Number(row.max_power_kw),
  status: row.status,
  location: row.location ?? undefined,
  stationType: row.station_type ?? "wallbox",
  connectorType: row.connector_type ?? "Type 2 AC",
  phases: Number(row.phases ?? 3),
});
```

---

## 11. Props API Reference

```typescript
export interface SmartChargingProps {
  /** Display language — "en" or "de" */
  language: "en" | "de";

  /** Authenticated user ID. Defaults to "demo-user" for mock mode */
  userId?: string;

  /** Site identifier for multi-site deployments. Defaults to "demo-site-klagenfurt" */
  siteId?: string;

  /** Custom data adapter. Defaults to the export from adapter.ts */
  adapter?: SmartChargingAdapter;

  /** Additional CSS class name applied to root container */
  className?: string;

  /** Callback fired when a session starts or stops */
  onSessionChange?: (session: ChargingSession | undefined) => void;
}
```

### Usage Examples

```tsx
// Minimal — demo mode with German UI
<SmartCharging language="de" />

// Production — authenticated with session tracking
<SmartCharging
  language="de"
  userId={user.id}
  siteId={currentSite.id}
  onSessionChange={(session) => {
    if (session) analytics.track("charging_started", { mode: session.mode });
    else analytics.track("charging_stopped");
  }}
/>

// Custom adapter
<SmartCharging
  language="en"
  userId="user-8849"
  siteId="site-vienna"
  adapter={myCustomAdapter}
  className="my-charging-widget"
/>
```

---

## 12. Module Exports (Barrel File)

Everything is exported from `index.ts`:

```typescript
// Component
export { SmartCharging } from "./SmartCharging";
export type { SmartChargingProps } from "./SmartCharging";

// Adapters
export { smartChargingAdapter } from "./adapter";
export { mockSmartChargingAdapter } from "./mockAdapter";
export {
  supabaseSmartChargingAdapter,
  isSupabaseConfigured,
} from "./supabaseAdapter";

// All Types
export type {
  WallboxStatus,
  ChargingMode,
  ChargingStationType,
  WallboxOccupancyStatus,
  WallboxAvailability,
  Wallbox,
  Tariff,
  Vehicle,
  DriverProfile,
  RfidAssignment,
  ChargingSettings,
  ChargingTelemetry,
  PricePoint,
  LoadProfilePoint,
  ChargingSession,
  SmartChargingAdapter,
} from "./types";
```

### Import Patterns

```typescript
// Import everything you need from the barrel
import {
  SmartCharging,
  type SmartChargingAdapter,
  type Wallbox,
  type ChargingSession,
  mockSmartChargingAdapter,
} from "@/modules/smart-charging";
```

---

## 13. Error Handling & Resilience Strategy

The module implements a **graceful degradation** pattern at every layer:

### Adapter Level

- The Supabase adapter wraps every query in `try/catch` blocks
- On failure, most read methods return **sensible defaults** (e.g., a default wallbox, default tariff) instead of throwing
- Write operations (`startSession`, `completeSession`) do throw on failure — the UI catches these and logs to console

### UI Level

- `Promise.all` initialization catch → `() => undefined` (silent mount failure, renders with empty state)
- Telemetry polling catch → `() => undefined` (last known values persist)
- Availability polling catch → `() => undefined` (banner stays in last known state)
- Session actions → `try/catch` with `finally` block to always reset loading states

### What This Means for Integration

Your custom adapter should follow the same pattern:

1. **Read methods**: Return sensible defaults on failure rather than throwing
2. **Write methods**: Throw on failure so the UI can surface the error
3. **Network timeouts**: Handle within your adapter — the UI does not set timeouts

---

## 14. Localization (i18n)

The module ships with complete **English** and **German** translations built into `SmartCharging.tsx` via the `copy` constant (~240 translation keys per language).

### Available Languages

| `language` prop | Language          |
| --------------- | ----------------- |
| `"en"`          | English           |
| `"de"`          | German (Austrian) |

### Translation Coverage

All user-facing strings are translated: button labels, status messages, panel headings, tooltips, planner UI, billing labels, station management, error messages, and unit labels.

### Adding a New Language

To add a new language (e.g., Italian), add a new key to the `copy` object in `SmartCharging.tsx`:

```typescript
const copy = {
  en: { ... },
  de: { ... },
  it: {
    title: "Ricarica Intelligente",
    // ... all ~240 keys
  },
} as const;
```

Then update the `SmartChargingProps.language` type:

```typescript
language: "en" | "de" | "it";
```

---

## 15. Responsive Design & Accessibility

### Responsive Breakpoints

The CSS is fully responsive across three tiers:

| Breakpoint          | Layout                                            |
| ------------------- | ------------------------------------------------- |
| Desktop (> 1024px)  | 2-column dashboard grid, full price chart         |
| Tablet (640–1024px) | Single column, compact charts                     |
| Mobile (< 640px)    | Stacked layout, touch-swipe for ledger pagination |

### Touch Interactions

- **Ledger table**: Swipe left/right to paginate (50px threshold)
- **Price chart bars**: Touch-friendly hover tooltips
- **Date picker**: Native `<input type="date">` and `<input type="time">` controls

### Accessibility Features

- Toggle switch uses `role="switch"` with `aria-checked`
- All icon-only buttons have `title` attributes for screen readers
- Close buttons have `aria-label="Close"`
- Disabled states use `:disabled` with `cursor: not-allowed`
- Status indicators use both color AND text (not color alone)
- All interactive elements have unique DOM IDs under `#smart-charging`

---

## 16. Comprehensive Troubleshooting & Diagnostics Guide

Use this section to quickly diagnose and resolve common integration, runtime, and data layer issues.

### 16.1 Error Diagnostic Matrix

| Symptom / Console Message | Root Cause | Solution |
| ------------------------- | ---------- | -------- |
| `relation "voltida_wallboxes" does not exist` | Database tables or views have not been created yet | Run the SQL migration script from [Section 5.1](#51-quick-setup-complete-idempotent-sql-migration-script) in Supabase SQL Editor. |
| Badge displays `Demo` instead of `Supabase` | Environment variables missing or invalid in `.env.local` | Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then restart the dev server (`npm run dev`). |
| `new row violates row-level security policy` | Authenticated `userId` does not match Supabase `auth.uid()` | Ensure the `userId` prop matches `auth.uid()`, or verify development RLS policies are applied ([Section 5.1](#51-quick-setup-complete-idempotent-sql-migration-script)). |
| `Cannot find module 'lucide-react'` | Missing SVG icon package dependency | Run `npm install lucide-react` (or `pnpm add lucide-react` / `bun add lucide-react`). |
| Module renders blank with unstyled text/cards | Missing `.reference-app` wrapper or custom CSS properties | Wrap `<SmartCharging />` in `<div className="reference-app">` and ensure design tokens from [Section 8.1](#81-required-css-custom-properties) are defined. |
| Day-ahead spot price chart is empty / 0 ct | `voltida_price_points` has no entries for `current_date` | Run the seed SQL query from [Section 5.4](#54-initial-database-seeding-required-tariffs--price-points) or trigger the daily price ingestion Edge Function ([Section 5.5](#55-automated-day-ahead-market-price-ingestion-edge-function--cron)). |
| Telemetry or spinner icons missing / layout broken | Tailwind classes like `size-*` or `animate-spin` not active | If not using Tailwind CSS, add the vanilla CSS fallback rules from [Section 8.6](#86-tailwind-css-utility-fallbacks-vanilla-css). |
| Total cost always shows `0.00 €` | `voltida_energy_tariffs` table is empty | Insert at least one tariff row using the SQL in [Section 5.4](#54-initial-database-seeding-required-tariffs--price-points). |

---

### 16.2 Direct Supabase Connection Test Script

To verify that your project can reach Supabase and query the smart charging tables independently of the UI:

```typescript
// scripts/verify-supabase.ts
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "https://your-project.supabase.co";
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || "your-anon-key";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testConnection() {
  console.log("Testing Supabase connection to:", SUPABASE_URL);

  const { data: tariffs, error: tariffErr } = await supabase
    .from("voltida_energy_tariffs")
    .select("*")
    .limit(1);

  if (tariffErr) {
    console.error("❌ Failed to query voltida_energy_tariffs:", tariffErr.message);
  } else {
    console.log("✅ voltida_energy_tariffs reachable. Found rows:", tariffs?.length);
  }

  const { data: wallboxes, error: wbErr } = await supabase
    .from("voltida_wallboxes")
    .select("id, model_name, status, user_id")
    .limit(5);

  if (wbErr) {
    console.error("❌ Failed to query voltida_wallboxes:", wbErr.message);
  } else {
    console.log("✅ voltida_wallboxes reachable. Found stations:", wallboxes?.length);
  }
}

testConnection();
```

---

## 17. End-to-End Functional Verification Matrix

After completing integration, verify that all smart charging subsystems function end-to-end:

### 1. Live Telemetry & Polling
- [ ] **Live Power Readout:** Active draw displays in kW with dynamic power bar.
- [ ] **Energy Split Bar:** Correctly splits PV solar (green) vs. Grid (dark grey).
- [ ] **Phase Currents:** L1, L2, L3 currents reflect telemetry data and update every 5 seconds.
- [ ] **Wallbox Availability Banner:** Renders current occupancy state (`Available`, `Your session is active`, or `Wallbox Occupied by Tenant`) and updates every 10 seconds.

### 2. Charging Session Controls
- [ ] **Charging Toggle:** Reflects station state (`OFF`, `ON`, `SWITCH`, `BUSY`, `LOADING`).
- [ ] **Start Session:** Clicking "Charge Now" switches toggle to active, starts session timer, and creates an `Active` row in `voltida_charging_sessions`.
- [ ] **Stop Session:** Clicking "Stop" updates session status to `Completed` with recorded energy and final cost.
- [ ] **Optimistic State:** Loading indicators show during in-flight network requests with automatic rollback on error.

### 3. Vehicle & Battery Management
- [ ] **Vehicle Dropdown:** Lists all vehicles linked to the current `userId`.
- [ ] **Battery SoC Slider:** Moving the slider optimistically updates the local vehicle and persists `battery_percent` to `voltida_vehicles`.
- [ ] **Target SoC Slider:** Adjusting desired target recalculates required energy (kWh) and estimated time to completion.

### 4. Charging Strategy & Mode Selection
- [ ] **Strategy Buttons:** Selecting `SMART_ECO`, `PURE_SOLAR`, or `FAST_GRID` highlights the option and updates `voltida_charging_settings`.
- [ ] **Buffer SoC Stepper:** Adjusting minimum buffer threshold persists immediately.
- [ ] **Departure Date/Time Picker:** Opens popup modal, allows selection of time and quick presets (+2h, Tomorrow 07:00, Tomorrow 08:00), and saves ISO 8601 target.

### 5. Day-Ahead Spot Market Pricing
- [ ] **24-Hour Price Chart:** Renders 24 vertical bars with hourly prices in ct/kWh.
- [ ] **Optimal Window Highlighting:** The 6 cheapest hours are highlighted in accent green (`.bar-cheap`).
- [ ] **Average Price Line:** Displays horizontal dotted reference line with calculated daily average price.
- [ ] **Interactive Tooltips:** Hovering or tapping bars displays hour, price, and optimization advice.

### 6. GEA Energy Community Billing Ledger
- [ ] **15-Minute Interval Table:** Displays paginated rows with interval timestamp, total kWh, GEA solar share, grid import, and calculated cost (€).
- [ ] **Filter Tabs:** Filtering by `All`, `Solar Peak (12–15h)`, `Night (00–06h)`, and `Afternoon (16–20h)` updates ledger view.
- [ ] **CSV Export:** Clicking "CSV" generates and downloads a clean comma-separated export file.
- [ ] **PDF Export:** Clicking "PDF" renders printable document view.

### 7. Station Manager & Multi-Wallbox Tray
- [ ] **Active Station Card:** Displays model name, hardware serial, max power (kW), connector type, and phases.
- [ ] **Station Switcher:** If user owns multiple stations, switcher dropdown switches the active station.
- [ ] **Link New Wallbox Form:** Submitting form creates a new station record in `voltida_wallboxes` and immediately adds it to local station list.
- [ ] **Unlink Wallbox:** Removes station from database and resets selection gracefully.

---

## Appendix A: Charging Mode Logic

| Mode         | Behavior                                                | Power                               | Cost Basis                           |
| ------------ | ------------------------------------------------------- | ----------------------------------- | ------------------------------------ |
| `FAST_GRID`  | Immediate full-power charge from grid                   | `maxPowerKw` (e.g., 11 kW)          | `gridRateEurKwh` (e.g., 31.9 ct/kWh) |
| `PURE_SOLAR` | Only charge when PV surplus exceeds threshold           | 4.1 kW (3-phase) / 1.4 kW (1-phase) | 0 ct/kWh (free solar)                |
| `SMART_ECO`  | Optimize for cheapest Austrian day-ahead tariff windows | ~7.4 kW average                     | `geaRateEurKwh` (e.g., 16.3 ct/kWh)  |

### Buffer Charge Override

When `mode ≠ FAST_GRID` AND `vehicle.batteryPercent < bufferChargePercent`:

- Override mode → immediate charging at full power
- Once SoC ≥ buffer threshold → resume selected optimization strategy

---

## Appendix B: Quick Checklist for Voltida Team

- [ ] Copy `src/modules/smart-charging/` into your project
- [ ] Install `lucide-react` (the only external dependency)
- [ ] Define the CSS custom properties (`--ref-bg`, `--ref-panel`, `--ref-text`, `--ref-muted`, `--ref-lime`, `--ref-green`, `--ref-border`, `--ref-line`, `--ref-soft`)
- [ ] Include the `.smart-*` CSS rules and `.reference-*` utility classes
- [ ] Wrap the component in a `.reference-app` container (or equivalent)
- [ ] Implement `SmartChargingAdapter` for your backend API
- [ ] Pass `language`, `userId`, `siteId`, and `adapter` props
- [ ] Create/map the database tables from Section 5
- [ ] Seed initial data (tariff, wallboxes, vehicles, price points)
- [ ] Wire `onSessionChange` callback for analytics/notifications
- [ ] Apply production RLS policies to all `voltida_*` tables
- [ ] Test with `mockSmartChargingAdapter` first, then switch to production adapter
