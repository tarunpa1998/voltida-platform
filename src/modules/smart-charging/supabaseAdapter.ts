import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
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
import { generateDayLoadProfile } from "./mockAdapter";

export const isSupabaseConfigured = Boolean(supabase);

const requireClient = (): SupabaseClient => {
  if (!supabase) {
    throw new Error("Supabase is not configured");
  }
  return supabase;
};

const toWallbox = (row: Record<string, unknown>): Wallbox => ({
  id: String(row.id),
  userId: String(row.user_id),
  serialNumber: String(row.serial_number),
  modelName: String(row.model_name),
  maxPowerKw: Number(row.max_power_kw),
  status:
    row.status === "Charging" ||
    row.status === "Disconnected" ||
    row.status === "Suspended"
      ? row.status
      : "Ready",
  location: row.location ? String(row.location) : undefined,
  stationType: row.station_type === "public_ac" ? "public_ac" : "wallbox",
  connectorType: row.connector_type ? String(row.connector_type) : "Type 2 AC",
  phases: row.phases ? Number(row.phases) : 3,
});

const toTariff = (row: Record<string, unknown>): Tariff => ({
  id: String(row.id),
  name: String(row.name),
  geaRateEurKwh: Number(row.gea_rate_eur_kwh),
  gridRateEurKwh: Number(row.grid_rate_eur_kwh),
  gridFeeSavedEurKwh: Number(row.grid_fee_saved_eur_kwh),
});

const toSession = (row: Record<string, unknown>): ChargingSession => ({
  id: String(row.id),
  wallboxId: String(row.wallbox_id),
  userId: String(row.user_id),
  profileId: row.profile_id ? String(row.profile_id) : undefined,
  rfidToken: row.rfid_token ? String(row.rfid_token) : undefined,
  mode:
    row.mode === "FAST_GRID"
      ? "FAST_GRID"
      : row.mode === "PURE_SOLAR"
        ? "PURE_SOLAR"
        : "SMART_ECO",
  startTime: String(row.start_time),
  endTime: row.end_time ? String(row.end_time) : undefined,
  energyKwh: Number(row.energy_kwh),
  currentPowerKw: Number(row.current_power_kw),
  geaSharePercent: Number(row.gea_share_percent),
  totalCostEur: Number(row.total_cost_eur),
  status:
    row.status === "Completed"
      ? "Completed"
      : row.status === "Cancelled"
        ? "Cancelled"
        : "Active",
});

export const supabaseSmartChargingAdapter: SmartChargingAdapter = {
  source: "supabase",
  async getWallbox(userId) {
    try {
      const { data, error } = await requireClient()
        .from("voltida_wallboxes")
        .select("*")
        .eq("user_id", userId)
        .limit(1);
      if (!error && data && data.length > 0) {
        return toWallbox(data[0] as Record<string, unknown>);
      }
    } catch {
      // fallback below
    }
    return {
      id: `wb-${userId}`,
      userId,
      serialNumber: "GOE-AT-240184",
      modelName: "go-e Charger Gemini",
      maxPowerKw: 11,
      status: "Ready",
      stationType: "wallbox",
      connectorType: "Type 2 AC",
      phases: 3,
    };
  },
  async getWallboxes(userId) {
    try {
      const { data, error } = await requireClient()
        .from("voltida_wallboxes")
        .select("*")
        .eq("user_id", userId)
        .order("created_at");
      if (!error && data && data.length > 0) {
        return data.map((row) => toWallbox(row as Record<string, unknown>));
      }
    } catch {
      // fallback below
    }
    return [
      {
        id: `wb-${userId}`,
        userId,
        serialNumber: "GOE-AT-240184",
        modelName: "go-e Charger Gemini",
        maxPowerKw: 11,
        status: "Ready",
        stationType: "wallbox",
        connectorType: "Type 2 AC",
        phases: 3,
      },
    ];
  },
  async saveWallbox(wallbox) {
    const { data, error } = await requireClient()
      .from("voltida_wallboxes")
      .upsert({
        id: wallbox.id,
        user_id: wallbox.userId,
        serial_number: wallbox.serialNumber,
        model_name: wallbox.modelName,
        max_power_kw: wallbox.maxPowerKw,
        status: wallbox.status,
        location: wallbox.location ?? null,
        station_type: wallbox.stationType ?? "wallbox",
        connector_type: wallbox.connectorType ?? "Type 2 AC",
        phases: wallbox.phases ?? 3,
      })
      .select()
      .limit(1);
    if (error) throw error;
    return toWallbox((data?.[0] ?? wallbox) as Record<string, unknown>);
  },
  async deleteWallbox(wallboxId) {
    const { error } = await requireClient()
      .from("voltida_wallboxes")
      .delete()
      .eq("id", wallboxId);
    if (error) throw error;
  },
  async getWallboxAvailability(
    wallboxId,
    userId,
  ): Promise<WallboxAvailability> {
    // Query active sessions for this wallbox
    const { data, error } = await requireClient()
      .from("voltida_charging_sessions")
      .select("id, user_id, rfid_token, energy_kwh, start_time")
      .eq("wallbox_id", wallboxId)
      .eq("status", "Active")
      .order("start_time", { ascending: false })
      .limit(1);
    if (error) throw error;
    if (!data || data.length === 0) {
      return { wallboxId, status: "available", ownedByCurrentUser: false };
    }
    const row = data[0] as Record<string, unknown>;
    if (String(row.user_id) === userId) {
      return {
        wallboxId,
        status: "occupied_by_you",
        ownedByCurrentUser: true,
        occupantRfidToken: row.rfid_token ? String(row.rfid_token) : undefined,
        sessionEnergyKwh: Number(row.energy_kwh),
      };
    }
    // Another tenant — only expose anonymised info
    return {
      wallboxId,
      status: "occupied_by_tenant",
      ownedByCurrentUser: false,
      occupantLabel: "Another tenant", // Real impl would join to profile for apartment label
    };
  },
  async getTariff() {
    try {
      const { data, error } = await requireClient()
        .from("voltida_energy_tariffs")
        .select("*")
        .order("active_from", { ascending: false })
        .limit(1);
      if (!error && data && data.length > 0) {
        return toTariff(data[0] as Record<string, unknown>);
      }
    } catch {
      // fallback below
    }
    return {
      id: "tariff-gea-community",
      name: "GEA Community Flex",
      geaRateEurKwh: 0.163,
      gridRateEurKwh: 0.319,
      gridFeeSavedEurKwh: 0.071,
    };
  },
  async getVehicles(userId): Promise<Vehicle[]> {
    const { data, error } = await requireClient()
      .from("voltida_vehicles")
      .select("*")
      .eq("user_id", userId)
      .order("created_at");
    if (error) throw error;
    return (data ?? []).map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      name: String(row.name),
      model: String(row.model),
      batteryPercent: Number(row.battery_percent),
      targetPercent: Number(row.target_percent),
      pluggedIn: Boolean(row.plugged_in),
      rfidToken: row.rfid_token ? String(row.rfid_token) : undefined,
      assignedWallboxId: row.assigned_wallbox_id ? String(row.assigned_wallbox_id) : undefined,
    }));
  },
  async updateVehicle(vehicleId, patch): Promise<Vehicle> {
    const { data, error } = await requireClient()
      .from("voltida_vehicles")
      .update({
        battery_percent: patch.batteryPercent,
        target_percent: patch.targetPercent,
      })
      .eq("id", vehicleId)
      .select()
      .limit(1);
    if (error) throw error;
    const row = ((data && data[0]) ?? {}) as Record<string, unknown>;
    return {
      id: String(row.id ?? vehicleId),
      userId: String(row.user_id ?? ""),
      name: String(row.name ?? ""),
      model: String(row.model ?? ""),
      batteryPercent: Number(row.battery_percent ?? patch.batteryPercent),
      targetPercent: Number(row.target_percent ?? patch.targetPercent),
      pluggedIn: Boolean(row.plugged_in),
      rfidToken: row.rfid_token ? String(row.rfid_token) : undefined,
      assignedWallboxId: row.assigned_wallbox_id ? String(row.assigned_wallbox_id) : undefined,
    };
  },
  async getDriverProfiles(siteId): Promise<DriverProfile[]> {
    const { data, error } = await requireClient()
      .from("voltida_driver_profiles")
      .select("*")
      .eq("site_id", siteId)
      .order("name");
    if (error) throw error;
    return (data ?? []).map((row) => ({
      id: String(row.id),
      siteId: String(row.site_id),
      name: String(row.name),
      apartmentLabel: row.apartment_label
        ? String(row.apartment_label)
        : undefined,
    }));
  },
  async getRfidAssignments(siteId): Promise<RfidAssignment[]> {
    const { data, error } = await requireClient()
      .from("voltida_rfid_assignments")
      .select("*, voltida_driver_profiles(name)")
      .eq("site_id", siteId)
      .order("rfid_token");
    if (error) throw error;
    return (data ?? []).map((row) => {
      const profile = row.voltida_driver_profiles as { name?: string } | null;
      return {
        id: String(row.id),
        siteId: String(row.site_id),
        rfidToken: String(row.rfid_token),
        profileId: String(row.profile_id),
        profileName: profile?.name ?? String(row.profile_id),
        vehicleId: row.vehicle_id ? String(row.vehicle_id) : undefined,
      };
    });
  },
  async assignRfid(input): Promise<RfidAssignment> {
    const { data, error } = await requireClient()
      .from("voltida_rfid_assignments")
      .upsert(
        {
          rfid_token: input.rfidToken,
          site_id: input.siteId,
          profile_id: input.profileId,
          vehicle_id: input.vehicleId ?? null,
        },
        { onConflict: "site_id,rfid_token" },
      )
      .select("*, voltida_driver_profiles(name)")
      .limit(1);
    if (error) throw error;
    const row = ((data && data[0]) ?? {}) as Record<string, unknown>;
    const profile = row.voltida_driver_profiles as { name?: string } | null;
    return {
      id: String(row.id ?? ""),
      siteId: String(row.site_id ?? input.siteId),
      rfidToken: String(row.rfid_token ?? input.rfidToken),
      profileId: String(row.profile_id ?? input.profileId),
      profileName: profile?.name ?? String(row.profile_id ?? input.profileId),
      vehicleId: row.vehicle_id ? String(row.vehicle_id) : undefined,
    };
  },
  async getChargingSettings(siteId, userId): Promise<ChargingSettings> {
    try {
      const { data, error } = await requireClient()
        .from("voltida_charging_settings")
        .select("*")
        .eq("site_id", siteId)
        .eq("user_id", userId)
        .limit(1);
      if (!error && data && data.length > 0) {
        const item = data[0] as Record<string, unknown>;
        return {
          id: String(item.id),
          siteId: String(item.site_id),
          userId: String(item.user_id),
          mode:
            item.mode === "FAST_GRID"
              ? "FAST_GRID"
              : item.mode === "PURE_SOLAR"
                ? "PURE_SOLAR"
                : "SMART_ECO",
          bufferChargePercent: Number(item.buffer_charge_percent),
          departureAt: String(item.departure_at),
          targetPercent: Number(item.target_percent),
          updatedAt: item.updated_at ? String(item.updated_at) : undefined,
        };
      }
    } catch {
      // fallback below
    }
    return {
      id: crypto.randomUUID(),
      siteId,
      userId,
      mode: "SMART_ECO",
      bufferChargePercent: 30,
      departureAt: "2026-08-29T07:00",
      targetPercent: 80,
    };
  },
  async saveChargingSettings(settings): Promise<ChargingSettings> {
    const { data, error } = await requireClient()
      .from("voltida_charging_settings")
      .upsert(
        {
          id: settings.id,
          site_id: settings.siteId,
          user_id: settings.userId,
          mode: settings.mode,
          buffer_charge_percent: settings.bufferChargePercent,
          departure_at: settings.departureAt,
          target_percent: settings.targetPercent,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "site_id,user_id" },
      )
      .select()
      .limit(1);
    if (error) throw error;
    const row = ((data && data[0]) ?? settings) as Record<string, unknown>;
    return {
      id: String(row.id ?? settings.id),
      siteId: String(row.site_id ?? settings.siteId),
      userId: String(row.user_id ?? settings.userId),
      mode:
        row.mode === "FAST_GRID"
          ? "FAST_GRID"
          : row.mode === "PURE_SOLAR"
            ? "PURE_SOLAR"
            : "SMART_ECO",
      bufferChargePercent: Number(row.buffer_charge_percent ?? settings.bufferChargePercent),
      departureAt: String(row.departure_at ?? settings.departureAt),
      targetPercent: Number(row.target_percent ?? settings.targetPercent),
      updatedAt: row.updated_at ? String(row.updated_at) : undefined,
    };
  },
  async getTelemetry(wallboxId): Promise<ChargingTelemetry> {
    try {
      const { data, error } = await requireClient()
        .from("voltida_charger_telemetry")
        .select("*")
        .eq("wallbox_id", wallboxId)
        .order("recorded_at", { ascending: false })
        .limit(1);
      if (!error && data && data.length > 0) {
        const item = data[0] as Record<string, unknown>;
        return {
          recordedAt: String(item.recorded_at),
          currentPowerKw: Number(item.current_power_kw),
          l1Amp: Number(item.l1_amp),
          l2Amp: Number(item.l2_amp),
          l3Amp: Number(item.l3_amp),
          pvPercent: Number(item.pv_percent),
          gridKw: Number(item.grid_kw),
          pvKw: Number(item.pv_kw),
        };
      }
    } catch {
      // fallback below
    }
    return {
      recordedAt: new Date().toISOString(),
      currentPowerKw: 0,
      l1Amp: 0,
      l2Amp: 0,
      l3Amp: 0,
      pvPercent: 66,
      gridKw: 0,
      pvKw: 0,
    };
  },
  async getPricePlan(siteId, date = "2026-08-29"): Promise<PricePoint[]> {
    const { data, error } = await requireClient()
      .from("voltida_price_points")
      .select("*")
      .eq("site_id", siteId)
      .eq("price_date", date)
      .order("hour", { ascending: true })
      .limit(24);
    if (error) throw error;
    return (data ?? []).map((row) => ({
      hour: Number(row.hour),
      priceCtKwh: Number(row.price_ct_kwh),
      cheapest: Boolean(row.cheapest),
      source: String(row.source),
    }));
  },
  async getLoadProfile(
    siteId = "demo-site-klagenfurt",
    userId,
    date = "2026-08-30",
  ): Promise<LoadProfilePoint[]> {
    const shareFactor =
      userId === "user-anna-berger"
        ? 0.125
        : userId === "user-max-wallner"
          ? 0.24
          : 0.163;

    try {
      const client = requireClient();
      const startOfDay = `${date}T00:00:00.000Z`;
      const endOfDay = `${date}T23:59:59.999Z`;

      const { data, error } = await client
        .from("voltida_load_profile")
        .select("*")
        .eq("site_id", siteId)
        .gte("interval_start", startOfDay)
        .lte("interval_start", endOfDay)
        .order("interval_start", { ascending: true })
        .limit(96);

      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          intervalStart: String(row.interval_start),
          energyKwh:
            Math.round(Number(row.energy_kwh) * shareFactor * 100) / 100,
          geaKwh: Math.round(Number(row.gea_kwh) * shareFactor * 100) / 100,
          gridKwh: Math.round(Number(row.grid_kwh) * shareFactor * 100) / 100,
          costEur: Math.round(Number(row.cost_eur) * shareFactor * 100) / 100,
        }));
      }

      // If no records in Supabase for this date, dynamically generate the day's profile
      const generated = generateDayLoadProfile(date, shareFactor);

      // Attempt non-blocking background upsert if DB write is permitted
      try {
        const rowsToInsert = generated.map((pt) => {
          const parts = pt.intervalStart.split(" ");
          const d = parts[0];
          const t = parts[1] || "00:00";
          return {
            site_id: siteId,
            interval_start: `${d}T${t}:00.000Z`,
            energy_kwh: pt.energyKwh,
            gea_kwh: pt.geaKwh,
            grid_kwh: pt.gridKwh,
            cost_eur: pt.costEur,
          };
        });
        void client
          .from("voltida_load_profile")
          .upsert(rowsToInsert, { onConflict: "site_id,interval_start" });
      } catch {}

      return generated;
    } catch {
      return generateDayLoadProfile(date, shareFactor);
    }
  },
  async getActiveSession(userId): Promise<ChargingSession | null> {
    try {
      const { data, error } = await requireClient()
        .from("voltida_charging_sessions")
        .select("*")
        .eq("user_id", userId)
        .eq("status", "Active")
        .order("start_time", { ascending: false })
        .limit(1);
      if (!error && data && data.length > 0) {
        return toSession(data[0] as Record<string, unknown>);
      }
    } catch {
      // fallback
    }
    return null;
  },
  async startSession(input) {
    const { data, error } = await requireClient()
      .from("voltida_charging_sessions")
      .insert({
        wallbox_id: input.wallboxId,
        user_id: input.userId,
        profile_id: input.profileId ?? null,
        rfid_token: input.rfidToken ?? null,
        mode: input.mode,
        status: "Active",
      })
      .select()
      .limit(1);
    if (error) throw error;
    return toSession((data?.[0] ?? {}) as Record<string, unknown>);
  },
  async completeSession(sessionId, patch) {
    const { data, error } = await requireClient()
      .from("voltida_charging_sessions")
      .update({
        energy_kwh: patch.energyKwh,
        current_power_kw: 0,
        gea_share_percent: patch.geaSharePercent,
        total_cost_eur: patch.totalCostEur,
        end_time: new Date().toISOString(),
        status: "Completed",
      })
      .eq("id", sessionId)
      .select()
      .limit(1);
    if (error) throw error;
    return toSession((data?.[0] ?? {}) as Record<string, unknown>);
  },
};
