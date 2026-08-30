# Voltida Smart Charging — Future Implementation Roadmap

> This document outlines planned features and implementation strategies for the Smart Charging module.
> Each section describes the real-world problem, the proposed solution, data model changes needed,
> and the expected adapter methods to be added.

---

## 1. Time-Slot Booking

### Problem
In a shared wallbox building (e.g. Wohnhausanlage Klagenfurt), multiple tenants compete for the
same charging point. Currently it is first-come, first-served — which is unfair and unpredictable.

### Solution
Tenants reserve a charging window in advance via the Voltida app, similar to booking a shared
laundry room in an apartment building.

```
User opens App → "Book Charging Slot"
      ↓
Selects date + start time + estimated duration
      ↓
Voltida checks: is slot available for that wallbox?
      ↓
Slot confirmed → calendar entry created
      ↓
At reservation time: wallbox unlocks automatically for that user's RFID
      ↓
After duration: wallbox locks again → next slot opens
```

### Data Model

```typescript
export interface ChargingSlot {
  id: string;
  wallboxId: string;
  userId: string;
  siteId: string;
  startAt: string;          // ISO 8601 datetime
  endAt: string;
  estimatedEnergyKwh: number;
  status: "pending" | "active" | "completed" | "cancelled";
  bookedAt: string;
}
```

### Adapter Methods to Add

```typescript
bookChargingSlot(input: {
  wallboxId: string;
  userId: string;
  startAt: string;
  durationMinutes: number;
}): Promise<ChargingSlot>;

getChargingSlots(wallboxId: string, userId: string): Promise<ChargingSlot[]>;

cancelChargingSlot(slotId: string): Promise<void>;
```

### UI Changes
- Add a "Book Slot" button on the Smart Charging page.
- Show a weekly/daily calendar view of wallbox availability.
- Availability banner shows "Booked until HH:MM" when another tenant has a slot.
- Push notification 15 minutes before a booked slot starts.

---

## 2. Dynamic Load Sharing

### Problem
Multiple wallboxes on the same building connection (Hausanschluss) must not exceed the
building fuse limit (e.g. 63 kVA). Naive charging would trip the breaker.

### Solution
The go-e Controller orchestrates real-time power splits across all active wallboxes via MQTT.

```
Building limit: 63 kW
Current building load: 18 kW (HVAC, lighting)
Available for EVs: 45 kW

Wallbox A (Hans – Tesla):  assigned 11 kW
Wallbox B (Maria – Fiat):  assigned 7.4 kW
                            ↓
If building load rises to 28 kW:
  → Available drops to 35 kW
  → Hans: 11 kW → 9 kW | Maria: 7.4 kW → 6 kW
  → Commands sent via MQTT in < 100 ms
```

### Protocol (go-e API)
```
PATCH http://192.168.1.50/api/set   →  { "amp": 14 }
MQTT go-e/GOE-240184/cmd/set        →  { "amp": 14, "frc": 1 }
```

### Data Model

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

### Adapter Methods to Add

```typescript
getLoadSharingStatus(siteId: string): Promise<LoadSharingStatus>;
setWallboxAmpLimit(wallboxId: string, amperes: number): Promise<void>;
saveLoadSharingPolicy(policy: LoadSharingPolicy): Promise<LoadSharingPolicy>;
```

### UI Changes
- Add a "Load Sharing" card in the Hardware & Connectivity panel.
- Real-time allocation bar per wallbox.
- Building manager sets priority levels per parking space.

---

## 3. Smart Queue

### Problem
When Car B plugs in while Car A is charging, Car B waits blindly with no scheduling intelligence.
The waiting tenant has no visibility and no guarantee of when they will charge.

### Solution
Voltida detects a second car plugged in waiting (Control Pilot state `car: 2`) and automatically
schedules the waiting car for the cheapest overnight window after the current session ends.

```
22:00 — Hans plugs in → charging starts (Smart Eco)
22:30 — Maria plugs in → wallbox busy
               ↓
  Voltida detects: Control Pilot = car:2 (connected, not charging)
               ↓
  Reads EPEX Spot for tonight:
    00:00–02:00 → cheapest window (5–6 ct/kWh)
               ↓
  Hans estimated done: 23:45 (based on his target SoC)
               ↓
  Maria auto-scheduled: 23:45 → 02:00 at cheapest rate
               ↓
  Maria push notification:
    "Your car is queued. Charging starts ~23:45.
     Estimated cost: €2.10 · solar + cheap grid"
```

### Queue Detection
| `car` value | Meaning |
|---|---|
| `1` | No car connected |
| `2` | Car connected, not charging (WAITING) |
| `3` | Charging active |

### Data Model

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
  notificationSentAt?: string;
}
```

### Adapter Methods to Add

```typescript
getChargingQueue(wallboxId: string): Promise<ChargingQueueEntry[]>;
joinChargingQueue(input: {
  wallboxId: string;
  userId: string;
  vehicleId?: string;
  rfidToken?: string;
}): Promise<ChargingQueueEntry>;
leaveChargingQueue(queueEntryId: string): Promise<void>;
```

### UI Changes
- Availability banner shows: "Wallbox Occupied · You are #1 in queue · Starts ~23:45"
- Show estimated wait time and auto-scheduled cheapest window.
- Allow user to cancel queue entry if plans change.

---

## 4. Guest Charging Scenario

### Problem
When a visitor plugs their car into the user's wallbox:
- Wallbox does not know who the guest is.
- Car model, battery size, and SoC are unknown.
- Billing is unclear — host pays? Guest pays?

---

### 4a. QR Code Ad-hoc Charging (Easiest — Recommended Phase 1)

QR sticker on wallbox → guest scans → web page opens (no app install needed).

```
voltida.app/charge?wallbox=GOE-240184
      ↓
Guest enters: battery size, current %, target %
Optionally: pays via Stripe / Payrexx
      ↓
Guest session starts — host sees it in real time
Host can stop session remotely at any time
```

```typescript
export interface GuestSession {
  id: string;
  wallboxId: string;
  hostUserId: string;
  guestToken: string;
  vehicleCapacityKwh?: number;
  startSocPercent?: number;
  targetSocPercent?: number;
  paymentIntentId?: string;
  energyKwh: number;
  totalCostEur: number;
  billedTo: "host" | "guest";
  status: "active" | "completed" | "cancelled";
  startTime: string;
  endTime?: string;
}
```

---

### 4b. RFID Card for Returning Guests (Regular Visitors)

Host registers a physical RFID card to a named guest profile:

```
Host: Admin → Add Guest Card
  Name: "Uncle Hans"
  RFID Token: LK-9912
  Car: Fiat 500e (42 kWh)
  Billing: charge to my account / guest pays separately
      ↓
Hans taps card → session auto-starts with known profile
```

Extension to existing `RfidAssignment`:
```typescript
billedTo: "host_account" | "guest_wallet";
guestDisplayName?: string;   // shown anonymised in host app
```

---

### 4c. Power-Curve Fingerprinting (Passive Detection)

Voltida analyses the charging curve shape to guess the car:

```
Session starts at 11 kW → tapers at 73% SoC → drops sharply
      ↓
Matches profile: Tesla Model 3 LR (82 kWh)
App asks: "Looks like a Tesla Model 3 — is that right?"
Guest confirms → SoC and capacity auto-populated
```

```typescript
export interface VehicleCurveProfile {
  vehicleModel: string;
  batteryKwh: number;
  peakChargeRateKw: number;
  taperStartPercent: number;
  taperEndPercent: number;
  signaturePoints: Array<{ socPercent: number; powerKw: number }>;
}
```

---

### 4d. ISO 15118 Plug & Charge (Future — Most Elegant)

Car and wallbox handshake automatically via the charging cable:

```
Guest plugs in cable
      ↓
EV sends encrypted certificate via Control Pilot (ISO 15118)
      ↓
Wallbox reads: Car ID, Battery kWh, current SoC, max charge rate
      ↓
Session starts automatically — zero manual input
```

**Requirements:**
- go-e Charger Gemini firmware ≥ v055 (ISO 15118-2)
- Guest EV must support Plug & Charge (VW ID.4, BMW iX, Hyundai IONIQ 6, Tesla OCPP 2.0.1)
- Voltida backend acts as CPMS with ISO 15118 certificate chain

```typescript
handlePlugAndCharge(event: {
  wallboxId: string;
  vehicleCertificateId: string;
  vehicleCapacityKwh: number;
  currentSocPercent: number;
  maxChargeRateKw: number;
}): Promise<ChargingSession>;
```

---

## 5. Hardware & Connectivity Console (Admin / Technician View)

### Background & Architecture
The hardware layer connects physical charging hardware to Voltida cloud. Regular EV drivers/tenants
do not need to see hardware serial numbers, bus protocols, or raw phase metrics in their daily charging view.
These capabilities are moved to the **Admin / Technician Workspace** (`/admin` or Settings).

### Monitored Hardware Stack
1. **go-e Controller (Energy Manager in main fuse box):**
   - Communicates via Modbus TCP (Fronius/SolarEdge inverter) and local HTTP API.
   - Measures 3-phase building current (L1, L2, L3) via Rogowski CT coils.
   - Publishes real-time solar surplus and grid exchange data every 1–5 seconds.
2. **go-e Charger Gemini (Wallbox):**
   - Supports OCPP 1.6-J and local HTTP API (`/api/status`, `/api/set`).
   - Handles physical EV plug detection (Control Pilot PWM), lock solenoid, and contactor relays.
3. **go-e Cloud Bridge:**
   - Low-latency MQTT connection to `go-e/GOE-XXXXXX/status`.
   - Sends telemetry up to Voltida and accepts down-link current limit commands in < 100 ms.
4. **Hausanschluss Guardian (Dynamic Fuse Protector):**
   - Monitors the 63 kVA property main breaker limit in real time.
   - Automatically sheds EV charging load when building base demand (elevators, heat pumps, lighting) rises.

### Configuration & Data Model

```typescript
export interface WallboxHardwareConfig {
  id: string;
  userId: string;
  siteId: string;
  serialNumber: string;         // e.g. "GOE-AT-240184"
  modelName: string;            // e.g. "go-e Charger Gemini"
  location: string;             // e.g. "Wohnhaus Klagenfurt · Top 04 Garage"
  maxPowerKw: 11 | 22;          // 16A vs 32A three-phase
  connectionType: "http_local" | "ocpp_16" | "mqtt_cloud";
  firmwareVersion?: string;
  hausanschlussFuseLimitKva: number; // e.g. 63 kVA
  lastHeartbeatAt: string;
}
```

### Planned Admin Methods

```typescript
// Save or update hardware configuration
saveWallboxHardware(config: WallboxHardwareConfig): Promise<WallboxHardwareConfig>;

// Run live hardware diagnostic self-test
runHardwareDiagnostics(wallboxId: string): Promise<{
  controllerStatus: "online" | "offline";
  wallboxStatus: "online" | "offline";
  cloudBridgeLatencyMs: number;
  phaseVoltages: [number, number, number];
  contactorRelayHealthy: boolean;
}>;

// Trigger remote firmware upgrade via OCPP
triggerFirmwareUpdate(wallboxId: string, firmwareUrl: string): Promise<{ status: "initiated" }>;
```

---

## Implementation Priority Matrix

| Feature | Complexity | Business Value | Phase |
|---|---|---|---|
| QR Code Guest Charging | Low | High | Phase 1 |
| RFID Guest Cards | Low | High | Phase 1 |
| Smart Queue (basic) | Medium | High | Phase 2 |
| Time-Slot Booking | Medium | High | Phase 2 |
| Dynamic Load Sharing | Medium | Very High | Phase 2 |
| Hardware & Admin Console | Low | High | Phase 2 |
| Power Curve Fingerprinting | Medium | Medium | Phase 3 |
| ISO 15118 Plug & Charge | High | Very High | Phase 4 |

---

## Developer Notes

- All multi-tenant data is isolated via Supabase Row Level Security (RLS) policies.
- Guest sessions never expose one tenant's data to another.
- RFID tokens are SHA-256 hashed before storage — only compared server-side.
- The `occupantLabel` in the availability banner must always be anonymised
  (e.g. "Tenant · Top 04") — never a real name or email address.
- Dynamic load sharing commands must have a hardware failsafe:
  if Voltida cloud loses contact with the Controller for > 60 seconds,
  the Controller falls back to its local OCPP configuration automatically.
- Smart Queue scheduling must re-calculate when EPEX Spot prices update at 14:00 CET.

