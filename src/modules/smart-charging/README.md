# Voltida Smart Charging Module

Welcome to the **Voltida Smart Charging Module** (`@/modules/smart-charging`).

This module is designed for instant, plug-and-play integration into the existing Voltida platform. It provides a complete, standalone EV charging and energy community management interface with zero external framework lock-in.

---

## 📚 Complete Developer Documentation

| Document | Description |
|---|---|
| [MODULE_FUNCTIONALITY.md](./MODULE_FUNCTIONALITY.md) | **Functional Specification**: Comprehensive breakdown of every feature, UI component, charging mode (Smart Eco, Pure Solar, Fast Grid), solar optimization, dynamic load management, pricing planner, and 15-minute GEA ledger. |
| [ARCHITECTURE_AND_USAGE.md](./ARCHITECTURE_AND_USAGE.md) | **Technical Architecture & Usage**: File structure, component tree, contract-first `SmartChargingAdapter` pattern, types, state management, and how to plug into React/Next.js/Vite apps. |
| [INTEGRATION_ASSESSMENT.md](./INTEGRATION_ASSESSMENT.md) | **Integration & Production Guide**: Definition of full integration, local execution steps, live Supabase instructions, OCPP/hardware bridging, and production migration checklist. |
| [FUTURE_IMPLEMENTATIONS.md](./FUTURE_IMPLEMENTATIONS.md) | **Future Roadmap**: ISO 15118 Plug & Charge, Smart Queue, Time-Slot Booking, Guest QR charging, and power-curve fingerprinting. |

---

## ⚡ Quick Start / Plug & Play

```tsx
import { SmartCharging } from "@/modules/smart-charging";

export function App() {
  return (
    <SmartCharging
      language="de"                          // "de" | "en"
      userId="user-123"                      // Optional: defaults to "demo-user"
      siteId="site-klagenfurt"               // Optional: defaults to "demo-site-klagenfurt"
      onSessionChange={(session) => {
        console.log("Session updated:", session);
      }}
    />
  );
}
```

---

## 🛠️ File Structure

- `SmartCharging.tsx` — Self-contained primary React component with embedded subcomponents and drawers.
- `types.ts` — Type definitions, domain models, and the `SmartChargingAdapter` interface.
- `adapter.ts` — Resilient adapter router (automatically selects Supabase when configured, or Mock adapter otherwise).
- `mockAdapter.ts` — Realistic in-memory mock adapter with simulated tenant occupancy cycles.
- `supabaseAdapter.ts` — Live PostgreSQL/Supabase PostgREST adapter.
- `index.ts` — Public export barrel.
