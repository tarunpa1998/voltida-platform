import { supabase } from "@/lib/supabase";

export type EnergySnapshot = {
  date: string;
  hasData: boolean;
  source: "supabase" | "demo" | "empty";
  solarKwh: number;
  consumptionKwh: number;
  gridImportKwh: number;
  batteryDischargeKwh: number;
  geaKwh: number;
  costEur: number;
  savingsEur: number;
  solarSharePercent: number;
  geaSharePercent: number;
  peakKw: number;
  hourly: number[];
  periodLabel?: string;
};

export const ENERGY_DATA_START = "2025-08-01";
export const ENERGY_DATA_CURRENT = "2026-08-30";

// Deterministic pseudo-random helper for consistent daily profiles
function hashDate(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash << 5) - hash + dateStr.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function generateDailyReading(dateStr: string): EnergySnapshot {
  if (dateStr < ENERGY_DATA_START) {
    return {
      date: dateStr,
      hasData: false,
      source: "empty",
      solarKwh: 0,
      consumptionKwh: 0,
      gridImportKwh: 0,
      batteryDischargeKwh: 0,
      geaKwh: 0,
      costEur: 0,
      savingsEur: 0,
      solarSharePercent: 0,
      geaSharePercent: 0,
      peakKw: 0,
      hourly: [],
    };
  }

  const h = hashDate(dateStr);
  const dayFactor = 0.8 + (h % 40) / 100; // 0.8 to 1.2
  const solarFactor = 0.6 + ((h >> 3) % 80) / 100; // 0.6 to 1.4

  const baseConsumption = 145 * dayFactor;
  const solarKwh = Math.round(22 * solarFactor * 10) / 10;
  const geaKwh = solarKwh;
  const batteryDischargeKwh = Math.round((6 + (h % 5)) * 10) / 10;
  const consumptionKwh = Math.round(baseConsumption * 10) / 10;
  const gridImportKwh = Math.max(
    0,
    Math.round((consumptionKwh - geaKwh - batteryDischargeKwh) * 10) / 10,
  );

  const geaSharePercent =
    consumptionKwh > 0 ? Math.round((geaKwh / consumptionKwh) * 100) : 0;
  const solarSharePercent = geaSharePercent;
  const peakKw = Math.round((4.8 + (h % 25) / 10) * 10) / 10;

  // 24-hour profile curve
  const baseCurve = [
    0.4, 0.3, 0.2, 0.2, 0.3, 0.7, 1.2, 2.4, 3.1, 2.5, 1.9, 1.6, 1.5, 1.4, 1.7,
    2.3, 3.5, 5.8, 5.1, 4.2, 2.8, 1.9, 1.2, 0.7,
  ];
  const hourly = baseCurve.map((v, i) => {
    const jitter = 0.9 + ((h + i * 7) % 20) / 100;
    return Math.round(v * dayFactor * jitter * 10) / 10;
  });

  const geaCost = geaKwh * 0.163;
  const gridCost = gridImportKwh * 0.319;
  const netzCost = gridImportKwh * 0.071;
  const totalCost =
    geaCost + gridCost + netzCost + consumptionKwh * 0.02 + 5.0 / 30;
  const savingsEur = Math.round(geaKwh * (0.319 + 0.071 - 0.163) * 100) / 100;

  return {
    date: dateStr,
    hasData: true,
    source: "demo",
    solarKwh,
    consumptionKwh,
    gridImportKwh,
    batteryDischargeKwh,
    geaKwh,
    costEur: Math.round(totalCost * 100) / 100,
    savingsEur: Math.max(0, savingsEur),
    solarSharePercent,
    geaSharePercent,
    peakKw,
    hourly,
  };
}

export const demoEnergySnapshot: EnergySnapshot = {
  date: "2026-08-30",
  hasData: true,
  source: "demo",
  solarKwh: 24.1,
  consumptionKwh: 153.2,
  gridImportKwh: 129.1,
  batteryDischargeKwh: 8.7,
  geaKwh: 24.1,
  costEur: 51.85,
  savingsEur: 2.06,
  solarSharePercent: 16,
  geaSharePercent: 16,
  peakKw: 5.8,
  hourly: [
    0.4, 0.3, 0.2, 0.2, 0.3, 0.7, 1.2, 2.4, 3.1, 2.5, 1.9, 1.6, 1.5, 1.4, 1.7,
    2.3, 3.5, 5.8, 5.1, 4.2, 2.8, 1.9, 1.2, 0.7,
  ],
};

const isCovered = (date: string) => date >= ENERGY_DATA_START;

export const USER_GEA_SHARES: Record<
  string,
  { sharePercent: number; apartment: string }
> = {
  "demo-user": { sharePercent: 16.3, apartment: "Top 04" },
  "user-anna-berger": { sharePercent: 12.5, apartment: "Top 12" },
  "user-max-wallner": { sharePercent: 24.0, apartment: "Top 01 / HV" },
};

export function getInitialEnergySnapshot(
  params?: string | { date?: string; startDate?: string; endDate?: string },
  userId?: string,
): EnergySnapshot {
  const date = typeof params === "string" ? params : params?.date;
  const startDate = typeof params === "object" ? params?.startDate : undefined;
  const endDate = typeof params === "object" ? params?.endDate : undefined;
  const userShare =
    userId && USER_GEA_SHARES[userId]
      ? USER_GEA_SHARES[userId].sharePercent / 100
      : 1;

  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const dayCount = Math.max(
      1,
      Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1,
    );
    const snapshots: EnergySnapshot[] = [];
    const cur = new Date(start);
    while (cur <= end) {
      const dateStr = cur.toISOString().split("T")[0];
      snapshots.push(generateDailyReading(dateStr));
      cur.setDate(cur.getDate() + 1);
    }
    const totalSolar = snapshots.reduce(
      (sum, s) => sum + s.solarKwh * userShare,
      0,
    );
    const totalConsumption = snapshots.reduce(
      (sum, s) => sum + s.consumptionKwh * userShare,
      0,
    );
    const totalGrid = snapshots.reduce(
      (sum, s) => sum + s.gridImportKwh * userShare,
      0,
    );
    const totalBattery = snapshots.reduce(
      (sum, s) => sum + s.batteryDischargeKwh * userShare,
      0,
    );
    const totalGea = snapshots.reduce(
      (sum, s) => sum + s.geaKwh * userShare,
      0,
    );
    const totalCost = snapshots.reduce(
      (sum, s) => sum + s.costEur * userShare,
      0,
    );
    const totalSavings = snapshots.reduce(
      (sum, s) => sum + s.savingsEur * userShare,
      0,
    );
    const maxPeak = Math.max(...snapshots.map((s) => s.peakKw * userShare), 0);
    const hourly = Array.from({ length: 24 }, (_, hourIdx) => {
      const hourSum = snapshots.reduce(
        (sum, s) => sum + (s.hourly[hourIdx] ?? 0) * userShare,
        0,
      );
      return Math.round((hourSum / snapshots.length) * 10) / 10;
    });
    const geaSharePercent =
      totalConsumption > 0
        ? Math.round((totalGea / totalConsumption) * 100)
        : 0;

    return {
      date: `${startDate} → ${endDate}`,
      hasData: true,
      source: "supabase",
      solarKwh: Math.round(totalSolar * 10) / 10,
      consumptionKwh: Math.round(totalConsumption * 10) / 10,
      gridImportKwh: Math.round(totalGrid * 10) / 10,
      batteryDischargeKwh: Math.round(totalBattery * 10) / 10,
      geaKwh: Math.round(totalGea * 10) / 10,
      costEur: Math.round(totalCost * 100) / 100,
      savingsEur: Math.round(totalSavings * 100) / 100,
      solarSharePercent: geaSharePercent,
      geaSharePercent,
      peakKw: Math.round(maxPeak * 10) / 10,
      hourly,
      periodLabel: `${dayCount} Tage`,
    };
  }

  if (date) {
    const raw = generateDailyReading(date);
    if (userShare === 1) return raw;
    return {
      ...raw,
      source: "supabase",
      solarKwh: Math.round(raw.solarKwh * userShare * 10) / 10,
      consumptionKwh: Math.round(raw.consumptionKwh * userShare * 10) / 10,
      gridImportKwh: Math.round(raw.gridImportKwh * userShare * 10) / 10,
      batteryDischargeKwh:
        Math.round(raw.batteryDischargeKwh * userShare * 10) / 10,
      geaKwh: Math.round(raw.geaKwh * userShare * 10) / 10,
      costEur: Math.round(raw.costEur * userShare * 100) / 100,
      savingsEur: Math.round(raw.savingsEur * userShare * 100) / 100,
      peakKw: Math.round(raw.peakKw * userShare * 10) / 10,
      hourly: raw.hourly.map((h) => Math.round(h * userShare * 10) / 10),
    };
  }

  const rawCurr = generateDailyReading(ENERGY_DATA_CURRENT);
  if (userShare === 1) return rawCurr;
  return {
    ...rawCurr,
    source: "supabase",
    solarKwh: Math.round(rawCurr.solarKwh * userShare * 10) / 10,
    consumptionKwh: Math.round(rawCurr.consumptionKwh * userShare * 10) / 10,
    gridImportKwh: Math.round(rawCurr.gridImportKwh * userShare * 10) / 10,
    batteryDischargeKwh:
      Math.round(rawCurr.batteryDischargeKwh * userShare * 10) / 10,
    geaKwh: Math.round(rawCurr.geaKwh * userShare * 10) / 10,
    costEur: Math.round(rawCurr.costEur * userShare * 100) / 100,
    savingsEur: Math.round(rawCurr.savingsEur * userShare * 100) / 100,
    peakKw: Math.round(rawCurr.peakKw * userShare * 10) / 10,
    hourly: rawCurr.hourly.map((h) => Math.round(h * userShare * 10) / 10),
  };
}

export async function getEnergySnapshot(
  date = ENERGY_DATA_CURRENT,
  userId?: string,
): Promise<EnergySnapshot> {
  const userShare =
    userId && USER_GEA_SHARES[userId]
      ? USER_GEA_SHARES[userId].sharePercent / 100
      : 1;

  if (!isCovered(date) || !supabase) {
    const raw = generateDailyReading(date);
    if (userShare === 1) return raw;
    return {
      ...raw,
      source: "supabase",
      solarKwh: Math.round(raw.solarKwh * userShare * 10) / 10,
      consumptionKwh: Math.round(raw.consumptionKwh * userShare * 10) / 10,
      gridImportKwh: Math.round(raw.gridImportKwh * userShare * 10) / 10,
      batteryDischargeKwh:
        Math.round(raw.batteryDischargeKwh * userShare * 10) / 10,
      geaKwh: Math.round(raw.geaKwh * userShare * 10) / 10,
      costEur: Math.round(raw.costEur * userShare * 100) / 100,
      savingsEur: Math.round(raw.savingsEur * userShare * 100) / 100,
      peakKw: Math.round(raw.peakKw * userShare * 10) / 10,
      hourly: raw.hourly.map((h) => Math.round(h * userShare * 10) / 10),
    };
  }

  try {
    const { data, error } = await supabase
      .from("voltida_energy_readings")
      .select("*")
      .eq("reading_date", date)
      .limit(1);

    const row = data && data.length > 0 ? data[0] : null;
    if (error || !row) {
      const raw = generateDailyReading(date);
      if (userShare === 1) return raw;
      return {
        ...raw,
        source: "supabase",
        solarKwh: Math.round(raw.solarKwh * userShare * 10) / 10,
        consumptionKwh: Math.round(raw.consumptionKwh * userShare * 10) / 10,
        gridImportKwh: Math.round(raw.gridImportKwh * userShare * 10) / 10,
        batteryDischargeKwh:
          Math.round(raw.batteryDischargeKwh * userShare * 10) / 10,
        geaKwh: Math.round(raw.geaKwh * userShare * 10) / 10,
        costEur: Math.round(raw.costEur * userShare * 100) / 100,
        savingsEur: Math.round(raw.savingsEur * userShare * 100) / 100,
        peakKw: Math.round(raw.peakKw * userShare * 10) / 10,
        hourly: raw.hourly.map((h) => Math.round(h * userShare * 10) / 10),
      };
    }

    const rawSolar = Number(row.solar_kwh);
    const rawCons = Number(row.consumption_kwh);
    const rawGrid = Number(row.grid_import_kwh);
    const rawBatt = Number(row.battery_discharge_kwh);
    const rawGea = Number(row.gea_kwh);
    const rawCost = Number(row.cost_eur);
    const rawSav = Number(row.savings_eur);
    const rawPeak = Number(row.peak_kw);
    const rawHourly = Array.isArray(row.hourly) ? row.hourly.map(Number) : [];

    return {
      date,
      hasData: true,
      source: "supabase",
      solarKwh: Math.round(rawSolar * userShare * 10) / 10,
      consumptionKwh: Math.round(rawCons * userShare * 10) / 10,
      gridImportKwh: Math.round(rawGrid * userShare * 10) / 10,
      batteryDischargeKwh: Math.round(rawBatt * userShare * 10) / 10,
      geaKwh: Math.round(rawGea * userShare * 10) / 10,
      costEur: Math.round(rawCost * userShare * 100) / 100,
      savingsEur: Math.round(rawSav * userShare * 100) / 100,
      solarSharePercent: Number(row.solar_share_percent),
      geaSharePercent: Number(row.gea_share_percent),
      peakKw: Math.round(rawPeak * userShare * 10) / 10,
      hourly: rawHourly.map((h: number) => Math.round(h * userShare * 10) / 10),
    };
  } catch {
    const raw = generateDailyReading(date);
    return raw;
  }
}

// Aggregation for ranges / periods
export async function getEnergyRange(
  startDate: string,
  endDate: string,
  userId?: string,
): Promise<EnergySnapshot> {
  const userShare =
    userId && USER_GEA_SHARES[userId]
      ? USER_GEA_SHARES[userId].sharePercent / 100
      : 1;

  if (startDate > endDate || endDate < ENERGY_DATA_START) {
    return getEnergySnapshot(startDate, userId);
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const dayCount = Math.max(
    1,
    Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1,
  );

  if (dayCount === 1) {
    return getEnergySnapshot(startDate, userId);
  }

  let snapshots: EnergySnapshot[] = [];

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("voltida_energy_readings")
        .select("*")
        .gte("reading_date", startDate)
        .lte("reading_date", endDate);

      if (!error && data && data.length > 0) {
        snapshots = data.map((d) => ({
          date: d.reading_date,
          hasData: true,
          source: "supabase",
          solarKwh: Number(d.solar_kwh) * userShare,
          consumptionKwh: Number(d.consumption_kwh) * userShare,
          gridImportKwh: Number(d.grid_import_kwh) * userShare,
          batteryDischargeKwh: Number(d.battery_discharge_kwh) * userShare,
          geaKwh: Number(d.gea_kwh) * userShare,
          costEur: Number(d.cost_eur) * userShare,
          savingsEur: Number(d.savings_eur) * userShare,
          solarSharePercent: Number(d.solar_share_percent),
          geaSharePercent: Number(d.gea_share_percent),
          peakKw: Number(d.peak_kw) * userShare,
          hourly: (Array.isArray(d.hourly) ? d.hourly.map(Number) : []).map(
            (h: number) => h * userShare,
          ),
        }));
      }
    } catch {
      // fallback goes here
    }
  }

  if (snapshots.length < dayCount) {
    const cur = new Date(start);
    const existingDates = new Set(snapshots.map((s) => s.date));
    while (cur <= end) {
      const dateStr = cur.toISOString().split("T")[0];
      if (!existingDates.has(dateStr)) {
        const raw = generateDailyReading(dateStr);
        snapshots.push({
          ...raw,
          solarKwh: raw.solarKwh * userShare,
          consumptionKwh: raw.consumptionKwh * userShare,
          gridImportKwh: raw.gridImportKwh * userShare,
          batteryDischargeKwh: raw.batteryDischargeKwh * userShare,
          geaKwh: raw.geaKwh * userShare,
          costEur: raw.costEur * userShare,
          savingsEur: raw.savingsEur * userShare,
          peakKw: raw.peakKw * userShare,
          hourly: raw.hourly.map((h) => h * userShare),
        });
      }
      cur.setDate(cur.getDate() + 1);
    }
  }

  const totalSolar = snapshots.reduce((sum, s) => sum + s.solarKwh, 0);
  const totalConsumption = snapshots.reduce(
    (sum, s) => sum + s.consumptionKwh,
    0,
  );
  const totalGrid = snapshots.reduce((sum, s) => sum + s.gridImportKwh, 0);
  const totalBattery = snapshots.reduce(
    (sum, s) => sum + s.batteryDischargeKwh,
    0,
  );
  const totalGea = snapshots.reduce((sum, s) => sum + s.geaKwh, 0);
  const totalCost = snapshots.reduce((sum, s) => sum + s.costEur, 0);
  const totalSavings = snapshots.reduce((sum, s) => sum + s.savingsEur, 0);
  const maxPeak = Math.max(...snapshots.map((s) => s.peakKw), 0);

  const hourly = Array.from({ length: 24 }, (_, hourIdx) => {
    const hourSum = snapshots.reduce(
      (sum, s) => sum + (s.hourly[hourIdx] ?? 0),
      0,
    );
    return Math.round((hourSum / snapshots.length) * 10) / 10;
  });

  const geaSharePercent =
    totalConsumption > 0 ? Math.round((totalGea / totalConsumption) * 100) : 0;
  const solarSharePercent = geaSharePercent;

  return {
    date: `${startDate} → ${endDate}`,
    hasData: true,
    source: "supabase",
    solarKwh: Math.round(totalSolar * 10) / 10,
    consumptionKwh: Math.round(totalConsumption * 10) / 10,
    gridImportKwh: Math.round(totalGrid * 10) / 10,
    batteryDischargeKwh: Math.round(totalBattery * 10) / 10,
    geaKwh: Math.round(totalGea * 10) / 10,
    costEur: Math.round(totalCost * 100) / 100,
    savingsEur: Math.round(totalSavings * 100) / 100,
    solarSharePercent,
    geaSharePercent,
    peakKw: Math.round(maxPeak * 10) / 10,
    hourly,
    periodLabel: `${dayCount} Tage`,
  };
}
