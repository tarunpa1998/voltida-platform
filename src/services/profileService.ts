import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { UserProfile, UpdateUserProfileInput } from "@/types/user-profile";

const LEGACY_STORAGE_KEY = "voltida_user_profile";
const getStorageKey = (userId = "demo-user") => `voltida_user_profile_${userId}`;

const DEFAULT_PROFILES: Record<string, UserProfile> = {
  "demo-user": {
    id: "profile-demo-01",
    userId: "demo-user",
    name: "Lukas Steiner",
    email: "lukas.steiner@voltida.internal",
    phone: "+43 664 7821940",
    role: "Resident / Tenant",
    siteId: "demo-site-klagenfurt",
    siteName: "Wohnhaus Klagenfurt",
    address: "Bahnhofstraße 12, 9020 Klagenfurt am Wörthersee, Austria",
    apartmentLabel: "Top 04",
    geaMemberId: "GEA-KLG-2026-04",
    geaSharePercent: 16.3,
    rfidToken: "LK-2048",
    primaryVehicle: "Tesla Model Y · Long Range (2024)",
    assignedWallbox: "go-e Charger Gemini (11 kW)",
    language: "de",
    notifications: {
      chargingFinished: true,
      lowSpotPriceAlert: true,
      solarSurplusReady: true,
      monthlyLedgerReady: true,
    },
    createdAt: "2026-01-15T08:00:00Z",
    updatedAt: "2026-01-15T08:00:00Z",
  },
  "user-anna-berger": {
    id: "profile-demo-02",
    userId: "user-anna-berger",
    name: "Anna Berger",
    email: "anna.berger@voltida.internal",
    phone: "+43 664 5518290",
    role: "Resident / Tenant",
    siteId: "demo-site-klagenfurt",
    siteName: "Wohnhaus Klagenfurt",
    address: "Bahnhofstraße 12, 9020 Klagenfurt am Wörthersee, Austria",
    apartmentLabel: "Top 12",
    geaMemberId: "GEA-KLG-2026-12",
    geaSharePercent: 14.8,
    rfidToken: "AB-4096",
    primaryVehicle: "BMW i4 eDrive40 (2024)",
    assignedWallbox: "go-e Charger Gemini (11 kW)",
    language: "de",
    notifications: {
      chargingFinished: true,
      lowSpotPriceAlert: true,
      solarSurplusReady: true,
      monthlyLedgerReady: true,
    },
    createdAt: "2026-01-20T10:00:00Z",
    updatedAt: "2026-01-20T10:00:00Z",
  },
  "user-max-wallner": {
    id: "profile-demo-03",
    userId: "user-max-wallner",
    name: "Dr. Maximilian Wallner",
    email: "maximilian.wallner@voltida.internal",
    phone: "+43 664 1239841",
    role: "Property Manager",
    siteId: "demo-site-klagenfurt",
    siteName: "Wohnhaus Klagenfurt",
    address: "Bahnhofstraße 12, 9020 Klagenfurt am Wörthersee, Austria",
    apartmentLabel: "Top 01 / Gemeinschaft",
    geaMemberId: "GEA-KLG-2026-01",
    geaSharePercent: 25.0,
    rfidToken: "MW-8192",
    primaryVehicle: "Porsche Taycan 4S / Community Pool",
    assignedWallbox: "go-e Charger Gemini (22 kW Pro)",
    language: "de",
    notifications: {
      chargingFinished: true,
      lowSpotPriceAlert: true,
      solarSurplusReady: true,
      monthlyLedgerReady: true,
    },
    createdAt: "2026-01-10T09:00:00Z",
    updatedAt: "2026-01-10T09:00:00Z",
  },
};

export function getLocalProfile(userId = "demo-user"): UserProfile {
  const baseDefault = DEFAULT_PROFILES[userId] || DEFAULT_PROFILES["demo-user"];
  if (typeof window === "undefined") return { ...baseDefault };

  try {
    const key = getStorageKey(userId);
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...baseDefault, ...parsed, userId };
    }

    // Check legacy single-profile key if it matches userId
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw);
      if (legacyParsed.userId === userId || (!legacyParsed.userId && userId === "demo-user")) {
        return { ...baseDefault, ...legacyParsed, userId };
      }
    }
  } catch (err) {
    console.warn(`Failed to load user profile for ${userId} from localStorage`, err);
  }
  return { ...baseDefault };
}

export function setLocalProfile(userId: string, profile: UserProfile) {
  if (typeof window === "undefined") return;
  try {
    const key = getStorageKey(userId);
    localStorage.setItem(key, JSON.stringify(profile));
    localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.warn(`Failed to save user profile for ${userId} to localStorage`, err);
  }
}

export const profileService = {
  getSynchronousProfile(userId = "demo-user"): UserProfile {
    return getLocalProfile(userId);
  },

  async getUserProfile(userId = "demo-user", siteId = "demo-site-klagenfurt"): Promise<UserProfile> {
    if (isSupabaseConfigured && supabase) {
      try {
        let query = supabase.from("voltida_driver_profiles").select("*");
        if (userId === "user-anna-berger") {
          query = query.eq("name", "Anna Berger");
        } else if (userId === "user-max-wallner") {
          query = query.eq("name", "Dr. Maximilian Wallner");
        } else {
          query = query.eq("name", "Lukas Steiner");
        }
        const { data, error } = await query.limit(1);

        if (error) {
          console.warn("Supabase profile fetch error, using local profile fallback", error);
        } else if (data && data.length > 0) {
          const row = data[0] as Record<string, unknown>;
          const local = getLocalProfile(userId);
          const merged: UserProfile = {
            ...local,
            id: String(row.id || local.id),
            userId,
            name: String(row.name || local.name),
            email: row.email ? String(row.email) : local.email,
            phone: row.phone ? String(row.phone) : local.phone,
            role: (row.role as UserProfile["role"]) || local.role,
            siteId: String(row.site_id || siteId),
            siteName: local.siteName,
            address: row.address ? String(row.address) : local.address,
            apartmentLabel: String(row.apartment_label || local.apartmentLabel),
            geaMemberId: row.gea_member_id ? String(row.gea_member_id) : local.geaMemberId,
            geaSharePercent: row.gea_share_percent ? Number(row.gea_share_percent) : local.geaSharePercent,
            notifications: (row.notifications as UserProfile["notifications"]) || local.notifications,
            updatedAt: row.updated_at ? String(row.updated_at) : new Date().toISOString(),
          };
          setLocalProfile(userId, merged);
          return merged;
        }
      } catch (err) {
        console.warn("Supabase query failed, falling back to local profile", err);
      }
    }

    return getLocalProfile(userId);
  },

  async updateUserProfile(
    userId = "demo-user",
    siteId = "demo-site-klagenfurt",
    input: UpdateUserProfileInput,
  ): Promise<UserProfile> {
    const current = getLocalProfile(userId);
    const updated: UserProfile = {
      ...current,
      ...input,
      updatedAt: new Date().toISOString(),
    };

    setLocalProfile(userId, updated);

    if (isSupabaseConfigured && supabase) {
      try {
        const payload: Record<string, unknown> = {
          user_id: userId,
          site_id: siteId,
          name: updated.name,
          apartment_label: updated.apartmentLabel,
          email: updated.email,
          phone: updated.phone,
          role: updated.role,
          address: updated.address,
          gea_member_id: updated.geaMemberId,
          gea_share_percent: updated.geaSharePercent,
          notifications: updated.notifications,
          updated_at: updated.updatedAt,
        };

        if (updated.id && !updated.id.startsWith("profile-demo")) {
          payload.id = updated.id;
        }

        const { data, error } = await supabase
          .from("voltida_driver_profiles")
          .upsert(payload, { onConflict: "site_id,name" })
          .select()
          .limit(1);

        if (error) {
          console.warn("Supabase profile update warning:", error);
        } else if (data && data.length > 0) {
          const row = data[0] as Record<string, unknown>;
          updated.id = String(row.id);
          setLocalProfile(userId, updated);
        }
      } catch (err) {
        console.warn("Supabase upsert failed, changes stored locally:", err);
      }
    }

    return updated;
  },
};
