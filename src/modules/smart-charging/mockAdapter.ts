import type {
  ChargingSession,
  ChargingSettings,
  ChargingTelemetry,
  DriverProfile,
  LoadProfilePoint,
  PricePoint,
  RfidAssignment,
  SmartChargingAdapter,
  Tariff,
  Vehicle,
  WallboxAvailability,
  Wallbox,
} from "./types";

/** Simulated tenant occupying the wallbox every ~90 seconds for demo purposes.
 *  Only their anonymised apartment label is exposed — never their name or vehicle. */
const TENANT_OCCUPATION_CYCLE_MS = 90_000;
const TENANT_OCCUPATION_DURATION_MS = 55_000;
const sessionStart = Date.now();

function getTenantOccupancyState(): {
  occupied: boolean;
  estimatedFreeAt: string;
} {
  const elapsed = (Date.now() - sessionStart) % TENANT_OCCUPATION_CYCLE_MS;
  const occupied = elapsed < TENANT_OCCUPATION_DURATION_MS;
  const remainingMs = occupied
    ? TENANT_OCCUPATION_DURATION_MS - elapsed
    : TENANT_OCCUPATION_CYCLE_MS - elapsed;
  return {
    occupied,
    estimatedFreeAt: new Date(Date.now() + remainingMs).toISOString(),
  };
}

const demoWallboxes: Wallbox[] = [
  {
    id: "wallbox-demo-01",
    userId: "demo-user",
    serialNumber: "GOE-AT-240184",
    modelName: "go-e Charger Gemini",
    maxPowerKw: 11,
    status: "Ready",
    location: "Wohnhaus Klagenfurt",
    stationType: "wallbox",
    connectorType: "Type 2 AC",
    phases: 3,
  },
  {
    id: "wallbox-demo-02",
    userId: "demo-user",
    serialNumber: "KEBA-AT-P30-0042",
    modelName: "KEBA KeContact P30 x-series",
    maxPowerKw: 22,
    status: "Ready",
    location: "Public Hub Klagenfurt",
    stationType: "public_ac",
    connectorType: "Type 2 AC",
    phases: 3,
  },
];

const demoVehicles: Vehicle[] = [
  {
    id: "vehicle-tesla-y",
    userId: "demo-user",
    name: "Tesla Model Y",
    model: "Long Range · 2024",
    batteryPercent: 20,
    targetPercent: 80,
    pluggedIn: true,
    rfidToken: "RFID · LK-2048",
    assignedWallboxId: "wallbox-demo-01",
    assignedWallboxName: "go-e Charger Gemini",
  },
  {
    id: "vehicle-fiat-500e",
    userId: "demo-user",
    name: "Fiat 500e",
    model: "Icon · 2023",
    batteryPercent: 64,
    targetPercent: 90,
    pluggedIn: false,
    rfidToken: "RFID · LK-1832",
    assignedWallboxId: "wallbox-demo-02",
    assignedWallboxName: "KEBA KeContact P30 x-series",
  },
];

const demoProfiles: DriverProfile[] = [
  {
    id: "profile-lukas",
    siteId: "demo-site-klagenfurt",
    name: "Lukas Steiner",
    apartmentLabel: "Top 04",
  },
  {
    id: "profile-anna",
    siteId: "demo-site-klagenfurt",
    name: "Anna Berger",
    apartmentLabel: "Top 12",
  },
  {
    id: "profile-property",
    siteId: "demo-site-klagenfurt",
    name: "Hausverwaltung",
    apartmentLabel: "Gemeinschaft",
  },
];

let demoAssignments: RfidAssignment[] = [
  {
    id: "rfid-assignment-1",
    siteId: "demo-site-klagenfurt",
    rfidToken: "LK-2048",
    profileId: "profile-lukas",
    profileName: "Lukas Steiner",
    vehicleId: "vehicle-tesla-y",
  },
  {
    id: "rfid-assignment-2",
    siteId: "demo-site-klagenfurt",
    rfidToken: "LK-1832",
    profileId: "profile-anna",
    profileName: "Anna Berger",
    vehicleId: "vehicle-fiat-500e",
  },
];

let currentSettings: ChargingSettings = {
  id: "00000000-0000-4000-8000-000000000001",
  siteId: "demo-site-klagenfurt",
  userId: "demo-user",
  mode: "SMART_ECO",
  bufferChargePercent: 30,
  departureAt: "2026-08-29T07:00",
  targetPercent: 80,
  updatedAt: new Date().toISOString(),
};

const demoPricePlan: PricePoint[] = [
  14, 13, 12, 11, 10, 12, 15, 19, 22, 20, 17, 15, 13, 12, 10, 8, 6, 5, 7, 11,
  14, 16, 15, 14,
].map((priceCtKwh, hour) => ({
  hour,
  priceCtKwh,
  cheapest: priceCtKwh <= 8,
  source: "EPEX Spot / aWATTar",
}));

export function generateDayLoadProfile(
  dateStr = "2026-08-30",
  shareFactor = 0.163,
): LoadProfilePoint[] {
  const points: LoadProfilePoint[] = [];
  const month = parseInt(dateStr.slice(5, 7) || "8", 10);
  const isSummer = month >= 5 && month <= 8;
  const isWinter = month >= 11 || month <= 2;
  const solarMultiplier = isSummer ? 1.25 : isWinter ? 0.45 : 0.85;

  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 15) {
      const timeStr = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      const iso = `${dateStr} ${timeStr}`;

      let baseEnergy = 0.45;
      let solarShare = 0.05;

      // Overnight off-peak Smart Eco charging session (01:00 - 04:45)
      if (h >= 1 && h <= 3) {
        baseEnergy = 2.75;
        solarShare = 0;
      } else if (h === 4) {
        baseEnergy = 1.8;
        solarShare = 0;
      }
      // Morning solar ramp-up (09:00 - 11:45)
      else if (h >= 9 && h <= 11) {
        baseEnergy = 1.15 + (h - 9) * 0.55;
        solarShare = (0.45 + (h - 9) * 0.15) * solarMultiplier;
      }
      // Midday peak solar surplus (12:00 - 15:45)
      else if (h >= 12 && h <= 15) {
        baseEnergy = 2.75;
        solarShare =
          (0.82 + Math.sin(((h - 12) / 3) * Math.PI) * 0.15) * solarMultiplier;
      }
      // Afternoon / Evening peak (16:00 - 18:45)
      else if (h >= 16 && h <= 18) {
        baseEnergy = 1.6;
        solarShare = 0.35 * solarMultiplier;
      }
      // Night base (19:00 - 00:45)
      else {
        baseEnergy = 0.35 + (h % 4) * 0.05;
        solarShare = 0.02;
      }

      const totalKwh = Math.max(
        0.05,
        Math.round(baseEnergy * shareFactor * 100) / 100,
      );
      const geaKwh =
        Math.round(totalKwh * Math.min(1, Math.max(0, solarShare)) * 100) / 100;
      const gridKwh = Math.max(0, Math.round((totalKwh - geaKwh) * 100) / 100);
      const costEur = Math.max(
        0.01,
        Math.round((geaKwh * 0.163 + gridKwh * 0.319) * 100) / 100,
      );

      points.push({
        intervalStart: iso,
        energyKwh: totalKwh,
        geaKwh,
        gridKwh,
        costEur,
      });
    }
  }
  return points;
}

const completedDynamicIntervals: LoadProfilePoint[] = [];

const demoTariff: Tariff = {
  id: "tariff-gea-2026",
  name: "GEA Community Flex",
  geaRateEurKwh: 0.163,
  gridRateEurKwh: 0.319,
  gridFeeSavedEurKwh: 0.071,
};

let currentWallboxId = "wallbox-demo-01";
let currentSession: ChargingSession | undefined;

const makeId = (prefix: string) => `${prefix}-${Date.now()}`;

export const mockSmartChargingAdapter: SmartChargingAdapter = {
  source: "mock",
  async getWallbox() {
    const wb =
      demoWallboxes.find((w) => w.id === currentWallboxId) ?? demoWallboxes[0];
    return { ...wb };
  },
  async getWallboxes() {
    return demoWallboxes.map((w) => ({ ...w }));
  },
  async getWallboxAvailability(wallboxId, userId) {
    // If the current user has an ACTIVE session → occupied_by_you
    if (
      currentSession &&
      currentSession.status === "Active" &&
      currentSession.wallboxId === wallboxId &&
      currentSession.userId === userId
    ) {
      const rfid = demoAssignments.find(
        (a) =>
          a.vehicleId === demoVehicles.find((v) => v.userId === userId)?.id,
      )?.rfidToken;
      return {
        wallboxId,
        status: "occupied_by_you",
        ownedByCurrentUser: true,
        occupantRfidToken: rfid,
        sessionEnergyKwh: currentSession.energyKwh,
      } satisfies WallboxAvailability;
    }
    // simulate the shared-tenant occupation cycle
    const { occupied, estimatedFreeAt } = getTenantOccupancyState();
    if (!currentSession && occupied) {
      return {
        wallboxId,
        status: "occupied_by_tenant",
        ownedByCurrentUser: false,
        occupantLabel: "Tenant · Top 12",
        estimatedFreeAt,
      } satisfies WallboxAvailability;
    }
    return {
      wallboxId,
      status: "available",
      ownedByCurrentUser: false,
    } satisfies WallboxAvailability;
  },
  async saveWallbox(wallbox) {
    const idx = demoWallboxes.findIndex((w) => w.id === wallbox.id);
    const saved: Wallbox = {
      ...wallbox,
      status: wallbox.status || "Ready",
      stationType: wallbox.stationType ?? "wallbox",
      connectorType: wallbox.connectorType ?? "Type 2 AC",
      phases: wallbox.phases ?? 3,
    };
    if (idx >= 0) {
      demoWallboxes[idx] = saved;
    } else {
      demoWallboxes.push(saved);
    }
    return { ...saved };
  },
  async deleteWallbox(wallboxId) {
    const idx = demoWallboxes.findIndex((w) => w.id === wallboxId);
    if (idx >= 0) demoWallboxes.splice(idx, 1);
    if (currentWallboxId === wallboxId && demoWallboxes.length > 0) {
      currentWallboxId = demoWallboxes[0].id;
    }
  },
  async getTariff() {
    return { ...demoTariff };
  },
  async getVehicles() {
    return demoVehicles.map((vehicle) => ({ ...vehicle }));
  },
  async updateVehicle(vehicleId, patch) {
    const vehicle = demoVehicles.find((item) => item.id === vehicleId);
    if (!vehicle) throw new Error("Vehicle not found");
    Object.assign(vehicle, patch);
    return { ...vehicle };
  },
  async getDriverProfiles() {
    return demoProfiles.map((profile) => ({ ...profile }));
  },
  async getRfidAssignments() {
    return demoAssignments.map((assignment) => ({ ...assignment }));
  },
  async assignRfid(input) {
    const profile = demoProfiles.find((item) => item.id === input.profileId);
    if (!profile) throw new Error("Driver profile not found");
    const existing = demoAssignments.find(
      (item) => item.rfidToken === input.rfidToken,
    );
    const assignment: RfidAssignment = {
      id: existing?.id ?? makeId("rfid-assignment"),
      siteId: input.siteId,
      rfidToken: input.rfidToken,
      profileId: input.profileId,
      profileName: profile.name,
      vehicleId: input.vehicleId,
    };
    demoAssignments = [
      ...demoAssignments.filter(
        (item) =>
          item.id !== assignment.id && item.vehicleId !== input.vehicleId,
      ),
      assignment,
    ];
    return { ...assignment };
  },
  async getChargingSettings() {
    return { ...currentSettings };
  },
  async saveChargingSettings(settings) {
    currentSettings = { ...settings, updatedAt: new Date().toISOString() };
    return { ...currentSettings };
  },
  async getTelemetry() {
    return {
      recordedAt: new Date().toISOString(),
      currentPowerKw: currentSession ? 7.4 : 0,
      l1Amp: currentSession ? 10.8 : 0,
      l2Amp: currentSession ? 10.6 : 0,
      l3Amp: currentSession ? 10.7 : 0,
      pvPercent: currentSession ? 68 : 74,
      gridKw: currentSession ? 2.4 : 0.8,
      pvKw: currentSession ? 5 : 2.3,
    } satisfies ChargingTelemetry;
  },
  async getPricePlan() {
    return demoPricePlan.map((point) => ({ ...point }));
  },
  async getLoadProfile(_siteId, userId, date = "2026-08-30") {
    const shareFactor =
      userId === "user-anna-berger"
        ? 0.125
        : userId === "user-max-wallner"
          ? 0.24
          : 0.163;
    const generated = generateDayLoadProfile(date, shareFactor);
    const matchingSessions = completedDynamicIntervals.filter((i) =>
      i.intervalStart.startsWith(date),
    );
    return [...matchingSessions, ...generated];
  },
  async getActiveSession(userId) {
    if (
      currentSession &&
      currentSession.userId === userId &&
      currentSession.status === "Active"
    ) {
      return { ...currentSession };
    }
    return null;
  },
  async startSession({ wallboxId, userId, mode, profileId, rfidToken }) {
    currentSession = {
      id: makeId("session"),
      wallboxId,
      userId,
      profileId,
      rfidToken,
      mode,
      startTime: new Date().toISOString(),
      energyKwh: 0,
      currentPowerKw: 11,
      geaSharePercent:
        mode === "PURE_SOLAR" ? 100 : mode === "SMART_ECO" ? 72 : 0,
      totalCostEur: 0,
      status: "Active",
    };
    const wb = demoWallboxes.find((w) => w.id === wallboxId);
    if (wb) wb.status = "Charging";
    currentWallboxId = wallboxId;
    return { ...currentSession };
  },
  async completeSession(sessionId, patch) {
    if (!currentSession || currentSession.id !== sessionId) {
      throw new Error("Charging session not found");
    }
    currentSession = {
      ...currentSession,
      ...patch,
      endTime: new Date().toISOString(),
      status: "Completed",
      currentPowerKw: 0,
    };
    const wb = demoWallboxes.find((w) => w.id === currentSession!.wallboxId);
    if (wb) wb.status = "Ready";

    if (patch?.energyKwh && patch.energyKwh > 0) {
      const now = new Date();
      const datePart = now.toISOString().split("T")[0];
      const timePart = `${String(now.getHours()).padStart(2, "0")}:${String(Math.floor(now.getMinutes() / 15) * 15).padStart(2, "0")}`;
      const startInterval = `${datePart} ${timePart}`;
      const pvPct =
        patch.geaSharePercent ??
        (currentSession.mode === "PURE_SOLAR" ? 100 : 72);
      const geaKwh = Number(((patch.energyKwh * pvPct) / 100).toFixed(2));
      const gridKwh = Number((patch.energyKwh - geaKwh).toFixed(2));
      const costEur =
        patch.totalCostEur ??
        Number((geaKwh * 0.163 + gridKwh * 0.319).toFixed(2));

      completedDynamicIntervals.unshift({
        intervalStart: startInterval,
        energyKwh: patch.energyKwh,
        geaKwh,
        gridKwh,
        costEur,
      });
    }

    return { ...currentSession };
  },
};
