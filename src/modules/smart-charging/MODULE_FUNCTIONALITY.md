# Voltida Smart Charging — Module Functionality Specification

> **Module Name:** `@/modules/smart-charging`  
> **Primary Component:** `SmartCharging.tsx`  
> **Status:** Production Ready / Self-Contained Plug-and-Play  
> **Languages Supported:** German (`de`) & English (`en`)  
> **Architecture Pattern:** Contract-First Adapter Layer (`SmartChargingAdapter`)

---

## 1. Executive Summary & Purpose

The **Voltida Smart Charging Module** is a comprehensive, standalone electric vehicle (EV) charging and energy optimization interface designed for residential apartment complexes, commercial real estate, and private homes integrated into Austrian Renewable Energy Communities (**GEA — Gemeinschaftliche Erzeugungsanlagen**).

The module orchestrates:
1. **Photovoltaic (PV) Solar Optimization:** Maximizing consumption of local rooftop solar generation before drawing from the utility grid.
2. **Dynamic Day-Ahead Spot-Price Optimization:** Scheduling battery charging into the lowest-cost hours of the EPEX Spot / aWATTar Austrian electricity market.
3. **Hausanschluss Fuse Protection & Dynamic Load Management (DLM):** Preventing building grid connection overload (e.g. 63 kVA property limit) through real-time load balancing and phase monitoring.
4. **Multi-Station Management:** Linking, configuring, and monitoring multiple charging stations (private Type 2 Wallboxes & public AC Hubs).
5. **Shared Building Occupancy & Multi-Tenant Privacy:** Real-time occupancy status with anonymized tenant badges, vehicle SoC tracking, and RFID identity assignment.
6. **15-Minute Load Profile & GEA Ledger Accounting:** Detailed historical and live consumption accounting with automated CSV and formatted PDF report exports.

---

## 2. Core Functional Components & Features

### 2.1 Header & Real-Time Telemetry Bar

The top header provides immediate situational awareness and charging control:
- **Title & Status Pill:** Displays active operational status (`Charging Active`, `Optimizing · Paused for Low Prices`, `Connected & Waiting`, or `Offline`).
- **Adapter Source Indicator:** Visual badge indicating whether the module is currently powered by `Demo Telemetry` (in-memory mock) or `Live Backend / Supabase`.
- **Occupancy Banner:**
  - `Available (Green)`: Wallbox is free and ready to plug in. Shows model, location, max kW, and connector type.
  - `Your Session Active (Lime)`: Current user is charging. Displays delivered kWh and connected RFID token.
  - `Occupied by Tenant (Red/Amber)`: Another resident is charging. Displays anonymized apartment tag (e.g. `Tenant · Top 12`) and estimated time until free (e.g. `~35 min`) without leaking personal data.

#### Live Telemetry Data Points
- **Active Charging Power (kW):** Real-time power draw (e.g. 11.0 kW, 7.4 kW, 4.1 kW, or 0 kW).
- **3-Phase Current Breakdown (L1, L2, L3 in Amperes):** Balanced 3-phase live current monitoring (e.g. 10.8A / 10.6A / 10.7A).
- **Energy Source Mix (PV vs Utility Grid):** Real-time calculation of clean solar energy share (%) vs utility grid import (%).
- **Interactive Start / Stop / Resume Controls:** One-click execution to begin or terminate sessions with safety checks (verifies car is plugged in and station is not occupied by another tenant).

---

### 2.2 Charging Strategy Optimization Engine

The module features three distinct intelligent charging algorithms:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CHARGING STRATEGY ENGINE                        │
├───────────────────┬────────────────────────────┬───────────────────────┤
│    SMART ECO      │        PURE SOLAR          │       FAST GRID       │
│  (Recommended)    │       (Zero Grid)          │   (Immediate Boost)   │
├───────────────────┼────────────────────────────┼───────────────────────┤
│ • PV surplus +    │ • 100% Rooftop solar       │ • Max power (11/22kW) │
│   cheapest spot   │ • Auto-pauses on clouds    │ • Charges immediately │
│   market hours    │ • Grid import = 0 kW       │ • Standard utility    │
│ • Departure lock  │ • Minimum threshold:       │   grid pricing        │
│ • 60-75% savings  │   1.4 kW (1p) / 4.1 kW (3p)│ • No optimization     │
└───────────────────┴────────────────────────────┴───────────────────────┘
```

1. **Smart Eco Mode (`SMART_ECO`):**
   - Combines local PV solar generation with the cheapest Austrian day-ahead electricity tariff windows (EPEX Spot).
   - Guarantees the vehicle reaches the target SoC before the user-configured departure time.
2. **Pure Solar Mode (`PURE_SOLAR`):**
   - Charges *exclusively* from surplus rooftop photovoltaic production.
   - Automatically modulates charging current between 6A and 16A/32A.
   - Requires a minimum solar threshold of 1.4 kW (single-phase) or 4.1 kW (three-phase); pauses dynamically when solar irradiance drops below threshold.
3. **Fast Mode (`FAST_GRID`):**
   - Bypasses optimization to charge at full station capacity (11 kW or 22 kW) immediately.

---

### 2.3 Buffer Charge & SoC Target Management

- **Buffer Charge Slider (0% – 100%):** Ensures the car immediately charges to a safety buffer (e.g. 30% or 50% SoC) as fast as possible regardless of current electricity prices, protecting the user from unexpected emergency trips. Once the buffer is reached, the system automatically transitions into optimization mode.
- **Target SoC Slider (50% – 100%):** Sets the desired end state of charge for the battery (typically 80% for battery longevity, or 100% for long road trips).
- **Vehicle Selection & Battery Telemetry:** Multi-vehicle switcher displaying current SoC, plugged-in status, battery capacity (kWh), and assigned wallbox link.
- **Estimated Energy & Cost Calculation:** Real-time estimation of required kWh to reach target SoC, estimated cost under GEA Community rates (€0.163/kWh) vs full utility grid (€0.319/kWh), and net money saved.

---

### 2.4 Interactive Price & Schedule Planner

- **EPEX Spot / aWATTar Day-Ahead Hourly Chart:**
  - 24-hour visual bar chart displaying hourly Austrian electricity market prices (in ct/kWh).
  - Highlights lowest-cost price valleys (e.g. 5–8 ct/kWh) with distinct visual accents.
  - Interactive hover tooltips showing exact hour, price, and market source feed.
- **Interactive Departure DateTime Picker:**
  - User-friendly modal/drawer allowing custom departure time selection.
  - Quick-preset chips (`Tomorrow 07:00`, `Tomorrow 08:00`, `Today 18:00`).
  - Automatically computes the required charging duration (e.g. `4 hours needed`) and locks the optimal charging window before departure.

---

### 2.5 Multi-Station Manager (Wallbox & Public AC)

The embedded Station Manager drawer allows users to manage multiple charging points from a single interface:
- **Station Type Support:**
  - `Private Wallbox` (e.g. go-e Charger Gemini, 11 kW, 3-phase, Type 2).
  - `Public AC Station` (e.g. KEBA KeContact P30 x-series, 22 kW, 3-phase, Type 2).
- **Station Switcher:** Instant active station switching; automatically updates associated vehicle, max power draw, and phase metrics.
- **Link New Station:** Modal form to register new hardware via Serial Number, Model Name, Location, Max Power (kW), Connector Type, and Phases.
- **Unlink Station Safety:** Active session lock prevents unlinking a station while a charging session is currently in progress.

---

### 2.6 Hausanschluss Guardian & Dynamic Load Management (DLM)

- **Main Breaker Guardian:** Monitors total building load against the main property connection limit (e.g. 63 kVA fuse limit).
- **Dynamic Load Shedding:** If building base consumption (heat pumps, elevators, central lighting) peaks, the wallbox dynamically throttles charging current in real time (< 100 ms) to prevent circuit breaker trips.
- **Phase Balance:** Active monitoring of phase symmetry across L1, L2, and L3.

---

### 2.7 15-Minute Load Profile & GEA Ledger

- **Quarter-Hour Consumption Breakdown:** Standard Austrian smart meter 15-minute interval table matching grid operator standards (*Netzbetreiber*).
- **Energy Split:** Displays Total Delivered kWh, Community GEA Solar kWh, Utility Grid Import kWh, and Cost (€).
- **Interactive View Filters:**
  - `All (24h)`: Complete 24-hour load curve.
  - `Solar Surplus (12:00–15:00)`: Highest solar contribution intervals.
  - `Night Smart Eco (01:00–03:15)`: Low-cost off-peak grid intervals.
  - `Afternoon (16:00–18:00)`: Transition period intervals.
- **Mobile Gesture Navigation:** Touch swipe left/right to page through interval records on touchscreens.
- **Export Engine:** One-click download of consumption reports in **CSV** (spreadsheet format) or **Formatted Plaintext/PDF** summary for property management reimbursement.

---

## 3. User Flows & State Transitions

```mermaid
stateDiagram-v2
    [*] --> Idle_Disconnected: Vehicle Unplugged
    Idle_Disconnected --> Ready_Waiting: Plug in Cable
    Ready_Waiting --> Buffer_Charging: Start Charging (SoC < Buffer)
    Buffer_Charging --> Smart_Optimizing: Buffer Reached (SoC >= Buffer)
    Ready_Waiting --> Smart_Optimizing: Start Charging (SoC >= Buffer & Cheap Window)
    Ready_Waiting --> Fast_Charging: Start Charging (Fast Mode)
    Ready_Waiting --> Pure_Solar_Charging: Start Charging (Solar Mode & PV > 4.1kW)
    Smart_Optimizing --> Charging_Active: Low Price Window / Solar Available
    Charging_Active --> Smart_Optimizing: High Price Window / Solar Drops
    Charging_Active --> Completed: Target SoC Reached
    Charging_Active --> Ready_Waiting: User Clicks "Stop Charging"
    Completed --> [*]: Unplug Cable
```

---

## 4. Anonymized Privacy Standards

In compliance with Austrian and European data privacy laws (GDPR):
- Other tenants' names, license plates, and vehicle models are **never** rendered on another tenant's screen.
- Shared wallboxes occupied by another resident display only generic apartment markers (e.g. `Tenant · Top 12`).
- RFID token numbers are only visible to the owner of the active session.
