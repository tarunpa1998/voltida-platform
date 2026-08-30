export type WallboxStatus = "Disconnected" | "Ready" | "Charging" | "Suspended";
export type ChargingMode = "SMART_ECO" | "PURE_SOLAR" | "FAST_GRID";
export type ChargingStationType = "wallbox" | "public_ac";
export type WallboxOccupancyStatus = "available" | "occupied_by_you" | "occupied_by_tenant" | "reserved" | "faulted";

export interface WallboxAvailability {
  wallboxId: string;
  status: WallboxOccupancyStatus;
  /** True if the current user's session is active */
  ownedByCurrentUser: boolean;
  /** Anonymised label of the occupying tenant, e.g. "Tenant · Top 04" — never exposes personal data */
  occupantLabel?: string;
  /** RFID token of the current occupant (only populated when ownedByCurrentUser is true) */
  occupantRfidToken?: string;
  /** ISO timestamp of when the wallbox is expected to become free */
  estimatedFreeAt?: string;
  /** kWh delivered so far in the active session (if ownedByCurrentUser) */
  sessionEnergyKwh?: number;
}

export interface Wallbox {
  id: string;
  userId: string;
  serialNumber: string;
  modelName: string;
  maxPowerKw: number;
  status: WallboxStatus;
  location?: string;
  stationType?: ChargingStationType;
  connectorType?: string;
  phases?: number;
}

export interface Tariff {
  id: string;
  name: string;
  geaRateEurKwh: number;
  gridRateEurKwh: number;
  gridFeeSavedEurKwh: number;
}

export interface Vehicle {
  id: string;
  userId: string;
  name: string;
  model: string;
  batteryPercent: number;
  targetPercent: number;
  pluggedIn: boolean;
  rfidToken?: string;
  assignedWallboxId?: string;
  assignedWallboxName?: string;
}

export interface DriverProfile {
  id: string;
  siteId: string;
  name: string;
  apartmentLabel?: string;
}

export interface RfidAssignment {
  id: string;
  siteId: string;
  rfidToken: string;
  profileId: string;
  profileName: string;
  vehicleId?: string;
}

export interface ChargingSettings {
  id: string;
  siteId: string;
  userId: string;
  mode: ChargingMode;
  bufferChargePercent: number;
  departureAt: string;
  targetPercent: number;
  updatedAt?: string;
}

export interface ChargingTelemetry {
  recordedAt: string;
  currentPowerKw: number;
  l1Amp: number;
  l2Amp: number;
  l3Amp: number;
  pvPercent: number;
  gridKw: number;
  pvKw: number;
}

export interface PricePoint {
  hour: number;
  priceCtKwh: number;
  cheapest: boolean;
  source: string;
}

export interface LoadProfilePoint {
  intervalStart: string;
  energyKwh: number;
  geaKwh: number;
  gridKwh: number;
  costEur: number;
}

export interface ChargingSession {
  id: string;
  wallboxId: string;
  userId: string;
  profileId?: string;
  rfidToken?: string;
  mode: ChargingMode;
  startTime: string;
  endTime?: string;
  energyKwh: number;
  currentPowerKw: number;
  geaSharePercent: number;
  totalCostEur: number;
  status: "Active" | "Completed" | "Cancelled";
}

export interface SmartChargingAdapter {
  readonly source: "mock" | "supabase" | (string & {});
  getWallbox(userId: string): Promise<Wallbox>;
  getWallboxes(userId: string): Promise<Wallbox[]>;
  getWallboxAvailability(wallboxId: string, userId: string): Promise<WallboxAvailability>;
  saveWallbox(wallbox: Wallbox): Promise<Wallbox>;
  deleteWallbox(wallboxId: string): Promise<void>;
  getTariff(): Promise<Tariff>;
  getVehicles(userId: string): Promise<Vehicle[]>;
  updateVehicle(vehicleId: string, patch: Pick<Vehicle, "batteryPercent" | "targetPercent">): Promise<Vehicle>;
  getDriverProfiles(siteId: string): Promise<DriverProfile[]>;
  getRfidAssignments(siteId: string): Promise<RfidAssignment[]>;
  assignRfid(input: { siteId: string; rfidToken: string; profileId: string; vehicleId?: string }): Promise<RfidAssignment>;
  getChargingSettings(siteId: string, userId: string): Promise<ChargingSettings>;
  saveChargingSettings(settings: ChargingSettings): Promise<ChargingSettings>;
  getTelemetry(wallboxId: string): Promise<ChargingTelemetry>;
  getPricePlan(siteId: string): Promise<PricePoint[]>;
  getLoadProfile(siteId: string, userId?: string, date?: string): Promise<LoadProfilePoint[]>;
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
    patch: Pick<ChargingSession, "energyKwh" | "currentPowerKw" | "geaSharePercent" | "totalCostEur">,
  ): Promise<ChargingSession>;
}
