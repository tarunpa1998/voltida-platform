import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  CircleHelp,
  Database,
  CircleUserRound,
  Download,
  EyeOff,
  FileText,
  Gauge,
  Grid2X2,
  HelpCircle,
  Home,
  Leaf,
  LogOut,
  Menu,
  Moon,
  MoreHorizontal,
  PackageSearch,
  PieChart,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  TerminalSquare,
  TrendingDown,
  UserRound,
  Waves,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useAuth, DEMO_ACCOUNTS } from "@/hooks/use-auth";
import { useUserProfile } from "@/hooks/use-user-profile";
import { profileService } from "@/services/profileService";
import { UserProfileModal } from "@/components/UserProfileModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SmartCharging } from "@/modules/smart-charging";
import {
  demoEnergySnapshot,
  getEnergySnapshot,
  getEnergyRange,
  getInitialEnergySnapshot,
  ENERGY_DATA_CURRENT,
  ENERGY_DATA_START,
  type EnergySnapshot,
} from "@/lib/energyData";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router";

type Language = "en" | "de";
type Theme = "light" | "dark";
type View = "overview" | "smart" | "day" | "mix" | "savings" | "billing" | "catalog" | "admin";

type Copy = {
  site: string; overview: string; greeting: string; summary: string; live: string; solar: string; home: string; battery: string; grid: string; today: string; energyFlow: string; dailyProfile: string; consumptionMix: string; savings: string; billing: string; smartCharging: string; catalog: string; admin: string; settings: string; help: string; profile: string; signOut: string; production: string; currentPeriod: string; estimated: string; saved: string; generation: string; demand: string; selfSufficiency: string; searchCatalog: string; viewDetails: string; manage: string; healthy: string; configured: string; allSites: string; hide: string; show: string; indicative: string; tariffChange: string; grossMonth: string; net: string; gross: string; fee: string; community: string; gridImport: string; batteryUse: string; month: string; year: string; quarter: string; source: string; selectDay: string; preliminary: string; coverage: string; compatible: string; active: string;
};

const text: Record<Language, Copy> = {
  en: {
    site: "Wohnhaus Klagenfurt", overview: "Energy overview", greeting: "Good evening, Lukas", summary: "Your energy system is running normally. Local energy is reducing your grid demand.", live: "Live", solar: "Solar production", home: "Site consumption", battery: "Battery storage", grid: "Grid exchange", today: "Today", energyFlow: "Energy flow", dailyProfile: "Daily profile", consumptionMix: "Consumption & energy sources", savings: "Your savings", billing: "Energy costs overview", smartCharging: "Smart Charging", catalog: "Equipment catalog", admin: "Administration", settings: "Settings", help: "Help & feedback", profile: "Profile", signOut: "Sign out", production: "Production", currentPeriod: "Current period", estimated: "Estimated total", saved: "saved", generation: "Generation", demand: "Demand", selfSufficiency: "Self-sufficiency", searchCatalog: "Search equipment, model, or capability", viewDetails: "View details", manage: "Manage workspace", healthy: "Healthy", configured: "Configured", allSites: "1 monitored site", hide: "Hide", show: "Show", indicative: "Indicative estimate based on current consumption and tariff data. Actual charges may differ.", tariffChange: "Change tariff", grossMonth: "gross / month (incl. 20% VAT)", net: "Net", gross: "Gross", fee: "Network fee", community: "GEA community", gridImport: "Grid import", batteryUse: "Battery discharge", month: "This month", year: "Last year", quarter: "Quarter", source: "Source", selectDay: "Choose a day and inspect the 24-hour load profile.", preliminary: "Preliminary", coverage: "Data coverage", compatible: "Compatible", active: "Active",
  },
  de: {
    site: "Wohnhaus Klagenfurt", overview: "Energieübersicht", greeting: "Guten Abend, Lukas", summary: "Dein Energiesystem läuft normal. Lokale Energie reduziert deinen Netzbezug.", live: "Live", solar: "Sonnenstrom", home: "Hausverbrauch", battery: "Batteriespeicher", grid: "Reststrom", today: "Heute", energyFlow: "Energiefluss", dailyProfile: "Tagesübersicht", consumptionMix: "Verbrauch & Energiequellen", savings: "Deine Ersparnis", billing: "Stromkosten-Übersicht", smartCharging: "Smart Charging", catalog: "Ausrüstungskatalog", admin: "Administration", settings: "Einstellungen", help: "Hilfe & Feedback", profile: "Profil", signOut: "Abmelden", production: "Produktion", currentPeriod: "Aktueller Zeitraum", estimated: "Geschätzte Summe", saved: "gespart", generation: "Erzeugung", demand: "Verbrauch", selfSufficiency: "Autarkie", searchCatalog: "Ausrüstung, Modell oder Funktion suchen", viewDetails: "Details ansehen", manage: "Umgebung verwalten", healthy: "Gesund", configured: "Konfiguriert", allSites: "1 überwachter Standort", hide: "Ausblenden", show: "Einblenden", indicative: "Indikative Schätzung auf Basis des Verbrauchs und der hinterlegten Tarifdaten. Tatsächliche Kosten können abweichen.", tariffChange: "Tarif ändern", grossMonth: "Brutto / Monat (inkl. 20% USt)", net: "Netto", gross: "Brutto", fee: "Netzgebühren", community: "GEA-Strom", gridImport: "Reststrom", batteryUse: "Batterieentladung", month: "Dieser Monat", year: "Letztes Jahr", quarter: "Quartal", source: "Quelle", selectDay: "Wähle einen Tag und sieh dein 24-Stunden-Lastprofil.", preliminary: "Vorläufig", coverage: "Datenabdeckung", compatible: "Kompatibel", active: "Aktiv",
  },
};

const navItems = [
  { id: "overview" as View, icon: Grid2X2, en: "Energy overview", de: "Energieübersicht" },
  { id: "smart" as View, icon: Zap, en: "Smart Charging", de: "Smart Charging" },
  { id: "day" as View, icon: BarChart3, en: "Daily profile", de: "Tagesübersicht" },
  { id: "mix" as View, icon: PieChart, en: "Consumption & sources", de: "Verbrauch & Quellen" },
  { id: "savings" as View, icon: TrendingDown, en: "Your savings", de: "Deine Ersparnis" },
  { id: "billing" as View, icon: ReceiptText, en: "Energy costs", de: "Stromkosten" },
  { id: "catalog" as View, icon: PackageSearch, en: "Equipment catalog", de: "Ausrüstungskatalog" },
  { id: "admin" as View, icon: SlidersHorizontal, en: "Administration", de: "Administration" },
];

const profileBars = [18, 16, 14, 20, 27, 36, 47, 58, 68, 64, 53, 48, 44, 39, 50, 62, 74, 83, 78, 67, 54, 41, 30, 22];
const catalogItems = [
  { name: "go-e Charger Gemini", type: "EV charger", supplier: "go-e", status: "Installed", detail: "11 / 22 kW · OCPP 1.6" },
  { name: "Voltida Pulse Meter", type: "Energy meter", supplier: "Voltida", status: "Compatible", detail: "Three-phase · Modbus TCP" },
  { name: "BYD Battery-Box Premium", type: "Battery storage", supplier: "BYD", status: "Compatible", detail: "13.8 kWh · High voltage" },
  { name: "SMA Sunny Tripower", type: "Solar inverter", supplier: "SMA", status: "Compatible", detail: "10 kW · Ethernet / API" },
  { name: "KEBA KeContact P30", type: "EV charger", supplier: "KEBA", status: "Compatible", detail: "22 kW · OCPP 1.6" },
];

function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`reference-panel ${className}`}>{children}</section>;
}

function SectionTitle({ icon: Icon, children, action }: { icon: LucideIcon; children: ReactNode; action?: ReactNode }) {
  return <div className="reference-section-title"><div className="flex items-center gap-2"><Icon className="size-4" />{children}</div>{action}</div>;
}

function StatTile({ icon: Icon, label, value, unit, accent = false }: { icon: LucideIcon; label: string; value: string; unit?: string; accent?: boolean }) {
  return <div className="reference-stat"><div className={`reference-stat-icon ${accent ? "accent" : ""}`}><Icon className="size-4" /></div><div><p>{label}</p><strong>{value}<small>{unit}</small></strong></div></div>;
}

function FlowNode({ icon: Icon, label, value, detail, accent = false }: { icon: LucideIcon; label: string; value: string; detail: string; accent?: boolean }) {
  return <div className={`flow-node ${accent ? "accent" : ""}`}><Icon className="size-5" /><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>;
}

function ReferenceModal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <motion.div className="reference-modal-backdrop" role="presentation" onMouseDown={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}><motion.div className="reference-modal" role="dialog" aria-modal="true" aria-labelledby="reference-modal-title" onMouseDown={(event) => event.stopPropagation()} initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} transition={{ duration: 0.2, ease: "easeOut" }}><div className="reference-modal-header"><h2 id="reference-modal-title">{title}</h2><button className="reference-icon-button" onClick={onClose} title="Close"><X className="size-4" /></button></div>{children}</motion.div></motion.div>;
}

const energyDataCache = new Map<string, EnergySnapshot>();

function getEnergyCacheKey(params?: string | { date?: string; startDate?: string; endDate?: string }, userId?: string): string {
  const userPrefix = userId ? `${userId}:` : "";
  if (!params) return `${userPrefix}${ENERGY_DATA_CURRENT}`;
  if (typeof params === "string") return `${userPrefix}${params}`;
  return `${userPrefix}${params.date || ""}_${params.startDate || ""}_${params.endDate || ""}`;
}

function useEnergyData(params?: string | { date?: string; startDate?: string; endDate?: string }, userId?: string) {
  const cacheKey = getEnergyCacheKey(params, userId);
  const [data, setData] = useState<EnergySnapshot>(() => {
    if (energyDataCache.has(cacheKey)) {
      return energyDataCache.get(cacheKey)!;
    }
    const initial = getInitialEnergySnapshot(params, userId);
    energyDataCache.set(cacheKey, initial);
    return initial;
  });
  const [loading, setLoading] = useState(false);

  const date = typeof params === "string" ? params : params?.date;
  const startDate = typeof params === "object" ? params?.startDate : undefined;
  const endDate = typeof params === "object" ? params?.endDate : undefined;

  useEffect(() => {
    let active = true;

    // Check if we already have this cached from Supabase
    const cached = energyDataCache.get(cacheKey);
    if (cached) {
      setData(cached);
      if (cached.source === "supabase") {
        return;
      }
    }

    const run = async () => {
      try {
        let res: EnergySnapshot;
        if (startDate && endDate) {
          res = await getEnergyRange(startDate, endDate, userId);
        } else if (date) {
          res = await getEnergySnapshot(date, userId);
        } else {
          res = await getEnergySnapshot(ENERGY_DATA_CURRENT, userId);
        }
        if (active) {
          energyDataCache.set(cacheKey, res);
          setData(res);
          setLoading(false);
        }
      } catch {
        if (active) {
          setLoading(false);
        }
      }
    };

    run();
    return () => {
      active = false;
    };
  }, [cacheKey, date, startDate, endDate, userId]);

  return { data, loading };
}

function EmptyData({ language, message }: { language: Language; message?: string }) {
  return <div className="reference-empty"><Database className="size-4" /><span>{message ?? (language === "de" ? "Für diesen Zeitraum sind noch keine Energiedaten verfügbar." : "No energy data is available for this period yet.")}</span></div>;
}

function EnergyFlow({ language, data = demoEnergySnapshot, userId }: { language: Language; data?: EnergySnapshot; userId?: string }) {
  const t = text[language];
  const [period, setPeriod] = useState("today");
  const [collapsed, setCollapsed] = useState(false);
  const periods = ["today", "7 days", "30 days", t.quarter, "12 months"];

  const userPersonaInfo = useMemo(() => {
    if (userId === "user-anna-berger") {
      return {
        wallboxName: "ABB Terra AC Wallbox",
        wallboxPower: "11 kW",
        wallboxSub: "100% Solar PURE · Top 12",
        apartment: "Top 12",
        sharePercent: 12.5,
      };
    }
    if (userId === "user-max-wallner") {
      return {
        wallboxName: "KEBA KeContact P30",
        wallboxPower: "22 kW",
        wallboxSub: "Fast Grid Hub · Top 01",
        apartment: "Top 01 / HV",
        sharePercent: 24.0,
      };
    }
    return {
      wallboxName: "go-e Charger Gemini",
      wallboxPower: "11 kW",
      wallboxSub: "Surplus-driven · Top 04",
      apartment: "Top 04",
      sharePercent: 16.3,
    };
  }, [userId]);

  const getMultiplier = (p: string) => {
    if (p === "today" || p === "Heute" || p === "Today") return 1;
    if (p === "7 days" || p === "7 Tage") return 7;
    if (p === "30 days" || p === "30 Tage") return 30;
    if (p.toLowerCase().includes("quarter") || p.toLowerCase().includes("quartal")) return 90;
    if (p.toLowerCase().includes("12 month") || p.toLowerCase().includes("12 monat") || p.toLowerCase().includes("year") || p.toLowerCase().includes("jahr")) return 365;
    return 1;
  };

  const mult = getMultiplier(period);
  const geaKwh = Number((data.geaKwh * mult).toFixed(1));
  const gridImportKwh = Number((data.gridImportKwh * mult).toFixed(1));
  const consumptionKwh = Number((data.consumptionKwh * mult).toFixed(1));
  const batteryKwh = Number((data.batteryDischargeKwh * mult).toFixed(1));
  const sourceTotal = geaKwh + gridImportKwh;
  const geaPercent = sourceTotal > 0 ? Math.round((geaKwh / sourceTotal) * 100) : data.geaSharePercent;
  const gridPercent = 100 - geaPercent;

  return (
    <Panel className="overflow-hidden">
      <SectionTitle
        icon={Zap}
        action={
          <button
            className="reference-icon-button"
            onClick={() => setCollapsed((value) => !value)}
            title={collapsed ? t.show : t.hide}
          >
            {collapsed ? <ChevronRight className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
        }
      >
        {t.energyFlow}
      </SectionTitle>

      {!collapsed && (
        <>
          {data.hasData ? (
            <>
              {/* Period selection tabs */}
              <div className="reference-tabs">
                {periods.map((item) => (
                  <button
                    key={item}
                    className={period === item ? "active" : ""}
                    onClick={() => setPeriod(item)}
                  >
                    {item === "today"
                      ? language === "de"
                        ? "Heute"
                        : "Today"
                      : item === "7 days"
                      ? "7 Days"
                      : item === "30 days"
                      ? "30 Days"
                      : item === t.quarter
                      ? language === "de"
                        ? "Quartal"
                        : "Quarter"
                      : language === "de"
                      ? "12 Monate"
                      : "12 Months"}
                  </button>
                ))}
              </div>

              {/* Sub-header meta bar */}
              <div className="flow-meta-bar">
                <p className="reference-meta">
                  {data.date} ·{" "}
                  {language === "de"
                    ? "Gemessene und synchronisierte Standortdaten"
                    : "Measured and synchronized site data"}{" "}
                  · Supabase
                </p>
                <div className="flow-sync-status">
                  <span className="status-dot animate-pulse" />
                  <small>{language === "de" ? "Live-Energiefluss aktiv" : "Live energy flow active"}</small>
                </div>
              </div>

              {/* High-level quick stats strip */}
              <div className="reference-stat-grid four flow-stat-strip">
                <StatTile
                  icon={Sun}
                  label={language === "de" ? "Lokale GEA-Energie" : "Local GEA Solar"}
                  value={geaKwh.toFixed(1)}
                  unit="kWh"
                />
                <StatTile
                  icon={Zap}
                  label={language === "de" ? "Netzbezug" : "Grid Import"}
                  value={gridImportKwh.toFixed(1)}
                  unit="kWh"
                />
                <StatTile
                  icon={Home}
                  label={language === "de" ? "Gesamtverbrauch" : "Site Demand"}
                  value={consumptionKwh.toFixed(1)}
                  unit="kWh"
                />
                <StatTile
                  icon={Leaf}
                  label={language === "de" ? "Autarkiequote" : "Self-Sufficiency"}
                  value={String(geaPercent)}
                  unit="%"
                  accent
                />
              </div>

              {/* Animated Interactive Energy Flow Schematic */}
              <div className="flow-circuit-wrapper">
                <div className="flow-circuit-canvas">
                  {/* Left Column: Energy Sources */}
                  <div className="flow-circuit-col flow-col-sources">
                    <div className="flow-col-tag">
                      <span>{language === "de" ? "Energiequellen" : "Energy Sources"}</span>
                    </div>

                    {/* GEA Solar Card */}
                    <div className="flow-card-node source-solar">
                      <div className="flow-card-node-head">
                        <div className="flow-node-icon-box solar">
                          <Sun className="size-4" />
                        </div>
                        <div className="flow-node-info">
                          <strong>GEA Community</strong>
                          <span>{language === "de" ? "Lokaler Sonnenstrom" : "Local Solar"}</span>
                        </div>
                        <span className="flow-node-pill lime">{geaPercent}%</span>
                      </div>
                      <div className="flow-card-node-val">
                        <b>{geaKwh.toFixed(1)} <small>kWh</small></b>
                        <small>{language === "de" ? "des Hausbedarfs" : "of site demand"}</small>
                      </div>
                    </div>

                    {/* Utility Grid Exchange Node */}
                    <div className="flow-card-node source-grid">
                      <div className="flow-card-node-head">
                        <div className="flow-node-icon-box grid">
                          <Zap className="size-4" />
                        </div>
                        <div className="flow-node-info">
                          <strong>{language === "de" ? "Stromnetz (Kelag)" : "Power Grid (Kelag)"}</strong>
                          <span>{language === "de" ? "Reststrombezug" : "Grid import"}</span>
                        </div>
                        <span className="flow-node-pill dark">{gridPercent}%</span>
                      </div>
                      <div className="flow-card-node-val">
                        <b>{gridImportKwh.toFixed(1)} <small>kWh</small></b>
                        <small>{language === "de" ? "aus dem Netz bezogen" : "of supplied power"}</small>
                      </div>
                    </div>

                    {/* Battery Storage Node */}
                    {batteryKwh > 0 && (
                      <div className="flow-card-node source-battery">
                        <div className="flow-card-node-head">
                          <div className="flow-node-icon-box battery">
                            <BatteryCharging className="size-4" />
                          </div>
                          <div className="flow-node-info">
                            <strong>{language === "de" ? "Batteriespeicher" : "Battery Storage"}</strong>
                            <span>{language === "de" ? "Pufferspeicher" : "Site Buffer"}</span>
                          </div>
                          <span className="flow-node-pill lime">Active</span>
                        </div>
                        <div className="flow-card-node-val">
                          <b>{batteryKwh.toFixed(1)} <small>kWh</small></b>
                          <small>{language === "de" ? "Entladung aktiv" : "Discharge active"}</small>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Center Column: Animated Energy Transfer Gateway */}
                  <div className="flow-circuit-col flow-col-gateway">
                    <div className="flow-wire-group in">
                      <div className="flow-wire solar-wire">
                        <div className="flow-wire-line" />
                        <span className="flow-wire-particle solar-p1" />
                        <span className="flow-wire-particle solar-p2" />
                        <span className="flow-wire-particle solar-p3" />
                      </div>
                      <div className="flow-wire grid-wire">
                        <div className="flow-wire-line" />
                        <span className="flow-wire-particle grid-p1" />
                        <span className="flow-wire-particle grid-p2" />
                        <span className="flow-wire-particle grid-p3" />
                      </div>
                      {batteryKwh > 0 && (
                        <div className="flow-wire battery-wire">
                          <div className="flow-wire-line" />
                          <span className="flow-wire-particle battery-p1" />
                        </div>
                      )}
                    </div>

                    {/* Central Smart Core Hub */}
                    <div className="flow-gateway-hub">
                      <div className="flow-hub-orbit" />
                      <div className="flow-hub-pulse-ring" />
                      <div className="flow-hub-core">
                        <div className="flow-hub-logo">
                          <Zap className="size-5" />
                        </div>
                        <span className="flow-hub-kicker">VOLTIDA HUB</span>
                        <strong>{consumptionKwh.toFixed(1)} <small>kWh</small></strong>
                        <small className="flow-hub-tag">{language === "de" ? "Lastmanagement" : "Load Balanced"}</small>
                      </div>
                    </div>

                    <div className="flow-wire-group out">
                      <div className="flow-wire site-wire">
                        <div className="flow-wire-line" />
                        <span className="flow-wire-particle site-p1" />
                        <span className="flow-wire-particle site-p2" />
                        <span className="flow-wire-particle site-p3" />
                      </div>
                      <div className="flow-wire wallbox-wire">
                        <div className="flow-wire-line" />
                        <span className="flow-wire-particle wallbox-p1" />
                        <span className="flow-wire-particle wallbox-p2" />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Consumers / Loads */}
                  <div className="flow-circuit-col flow-col-consumers">
                    <div className="flow-col-tag">
                      <span>{language === "de" ? "Verbraucher & Lasten" : "Consumers & Loads"}</span>
                    </div>

                    {/* Main Building Base Load */}
                    <div className="flow-card-node consumer-site">
                      <div className="flow-card-node-head">
                        <div className="flow-node-icon-box site">
                          <Home className="size-4" />
                        </div>
                        <div className="flow-node-info">
                          <strong>{language === "de" ? "Wohnhaus Klagenfurt" : "Main Site Demand"}</strong>
                          <span>{userPersonaInfo.apartment} ({userPersonaInfo.sharePercent}%)</span>
                        </div>
                        <span className="flow-node-pill green">100%</span>
                      </div>
                      <div className="flow-card-node-val">
                        <b>{consumptionKwh.toFixed(1)} <small>kWh</small></b>
                        <small>{language === "de" ? "Vollständig versorgt" : "Demand fully met"}</small>
                      </div>
                    </div>

                    {/* Smart Wallbox / EV Subload */}
                    <div className="flow-card-node consumer-wallbox">
                      <div className="flow-card-node-head">
                        <div className="flow-node-icon-box wallbox">
                          <Zap className="size-4" />
                        </div>
                        <div className="flow-node-info">
                          <strong>Smart Wallbox</strong>
                          <span>{userPersonaInfo.wallboxName} · {userPersonaInfo.wallboxPower}</span>
                        </div>
                        <span className="flow-node-pill lime">Dynamic</span>
                      </div>
                      <div className="flow-card-node-val">
                        <b>{language === "de" ? "Optimiert" : "Optimized"} <small>OCPP 1.6</small></b>
                        <small>{userPersonaInfo.wallboxSub}</small>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Real-time Energy Distribution Track */}
                <div className="flow-ratio-bar-box">
                  <div className="flow-ratio-bar-labels">
                    <span className="flow-ratio-label solar">
                      <i className="lime-dot" />
                      <b>{language === "de" ? "GEA-Strom:" : "GEA Solar:"} {geaKwh.toFixed(1)} kWh ({geaPercent}%)</b>
                    </span>
                    <span className="flow-ratio-label grid">
                      <i className="dark-dot" />
                      <b>{language === "de" ? "Netzbezug:" : "Grid Import:"} {gridImportKwh.toFixed(1)} kWh ({gridPercent}%)</b>
                    </span>
                  </div>
                  <div className="flow-ratio-track">
                    <div
                      className="flow-ratio-segment solar"
                      style={{ width: `${geaPercent}%` }}
                      title={`GEA Solar: ${geaPercent}%`}
                    />
                    <div
                      className="flow-ratio-segment grid"
                      style={{ width: `${gridPercent}%` }}
                      title={`Grid Import: ${gridPercent}%`}
                    />
                  </div>
                </div>
              </div>

              {/* Footer Note */}
              <div className="reference-note">
                <CircleHelp className="size-4 shrink-0" />
                <span>
                  {language === "de"
                    ? "GEA und Netzbezug werden aus derselben synchronisierten Messung berechnet. Lokale Energie fließt priorisiert in den Hausverbrauch."
                    : "GEA and grid import are calculated from the same synchronized telemetry reading. Local energy is prioritized for site demand."}
                </span>
              </div>
            </>
          ) : (
            <EmptyData language={language} />
          )}
        </>
      )}
    </Panel>
  );
}

function Billing({ language, data: providedData, userId }: { language: Language; data?: EnergySnapshot; userId?: string }) {
  const t = text[language];
  const [periodIndex, setPeriodIndex] = useState(0);
  const [tariffOpen, setTariffOpen] = useState(false);

  const monthConfigs = [
    { label: "August 2026", labelDe: "August 2026", startDate: "2026-08-01", endDate: "2026-08-31", monthVal: "2026-08" },
    { label: "July 2026", labelDe: "Juli 2026", startDate: "2026-07-01", endDate: "2026-07-31", monthVal: "2026-07" },
    { label: "June 2026", labelDe: "Juni 2026", startDate: "2026-06-01", endDate: "2026-06-30", monthVal: "2026-06" },
    { label: "May 2026", labelDe: "Mai 2026", startDate: "2026-05-01", endDate: "2026-05-31", monthVal: "2026-05" },
    { label: "April 2026", labelDe: "April 2026", startDate: "2026-04-01", endDate: "2026-04-30", monthVal: "2026-04" },
    { label: "March 2026", labelDe: "März 2026", startDate: "2026-03-01", endDate: "2026-03-31", monthVal: "2026-03" },
    { label: "February 2026", labelDe: "Februar 2026", startDate: "2026-02-01", endDate: "2026-02-28", monthVal: "2026-02" },
    { label: "January 2026", labelDe: "Jänner 2026", startDate: "2026-01-01", endDate: "2026-01-31", monthVal: "2026-01" },
    { label: "December 2025", labelDe: "Dezember 2025", startDate: "2025-12-01", endDate: "2025-12-31", monthVal: "2025-12" },
    { label: "November 2025", labelDe: "November 2025", startDate: "2025-11-01", endDate: "2025-11-30", monthVal: "2025-11" },
    { label: "October 2025", labelDe: "Oktober 2025", startDate: "2025-10-01", endDate: "2025-10-31", monthVal: "2025-10" },
    { label: "September 2025", labelDe: "September 2025", startDate: "2025-09-01", endDate: "2025-09-30", monthVal: "2025-09" },
  ];

  const currentMonthConfig = monthConfigs[periodIndex] ?? monthConfigs[0];
  const { data: monthData } = useEnergyData({
    startDate: currentMonthConfig.startDate,
    endDate: currentMonthConfig.endDate,
  }, userId);

  const data = monthData ?? providedData ?? demoEnergySnapshot;

  const rows = [
    [t.community, `${data.geaKwh.toFixed(1)} kWh × 16.3 ct`, `€${(data.geaKwh * 0.163).toFixed(2)}`],
    ["Reststrom (Kelag)", `${data.gridImportKwh.toFixed(1)} kWh × 31.9 ct`, `€${(data.gridImportKwh * 0.319).toFixed(2)}`],
    [t.fee, `${language === "de" ? "variable Netzgebühren" : "variable network charges"} (7.1 ct)`, `€${Math.max(0, data.gridImportKwh * 0.071).toFixed(2)}`],
    [language === "de" ? "Fixe Netzgebühren" : "Fixed network fees", "1× monthly", "€0.00"],
    [language === "de" ? "Steuern & Abgaben" : "Taxes & levies", `on ${data.consumptionKwh.toFixed(1)} kWh`, `€${(data.costEur * 0.1).toFixed(2)}`],
    [language === "de" ? "Grundgebühr Kelag" : "Base fee", "monthly", "€5.00"],
  ];
  const totalCost = data.costEur;

  return (
    <>
      <Panel>
        <SectionTitle
          icon={CircleDollarSign}
          action={
            <div className="flex items-center gap-2">
              <label className="reference-lime-button small relative cursor-pointer overflow-hidden" title={language === "de" ? "Monat wählen" : "Select month"}>
                <CalendarDays className="size-3.5 shrink-0" />
                <span className="text-[10px] font-bold">{language === "de" ? currentMonthConfig.labelDe : currentMonthConfig.label}</span>
                <input
                  type="month"
                  min="2025-09"
                  max="2026-08"
                  value={currentMonthConfig.monthVal}
                  onChange={(e) => {
                    const idx = monthConfigs.findIndex((m) => m.monthVal === e.target.value);
                    if (idx !== -1) setPeriodIndex(idx);
                  }}
                  onClick={(e) => {
                    try {
                      (e.currentTarget as HTMLInputElement).showPicker?.();
                    } catch {}
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                  aria-label={language === "de" ? "Monat wählen" : "Select month"}
                />
              </label>
            </div>
          }
        >
          {t.billing}
        </SectionTitle>

        <div className="reference-subtitle">
          <ReceiptText className="size-3.5" />
          {language === "de" ? "Monatliche Stromkosten · Auswertung aus DB" : "Monthly energy costs · DB evaluation"}
        </div>

        <div className="period-selector">
          <button
            type="button"
            className="period-nav-btn"
            title={language === "de" ? "Vorheriger Monat" : "Previous month"}
            onClick={() => setPeriodIndex((value) => Math.min(value + 1, monthConfigs.length - 1))}
            disabled={periodIndex >= monthConfigs.length - 1}
          >
            <ChevronLeft className="size-4.5" />
          </button>

          <label className="period-center-btn" title={language === "de" ? "Monat wählen" : "Select month"}>
            <strong>
              {language === "de" ? currentMonthConfig.labelDe : currentMonthConfig.label}
            </strong>
            <small>
              {data.consumptionKwh.toFixed(1)} kWh {language === "de" ? "VERBRAUCH" : "CONSUMPTION"}
            </small>
            <input
              type="month"
              min="2025-09"
              max="2026-08"
              value={currentMonthConfig.monthVal}
              onChange={(e) => {
                const idx = monthConfigs.findIndex((m) => m.monthVal === e.target.value);
                if (idx !== -1) setPeriodIndex(idx);
              }}
              onClick={(e) => {
                try {
                  (e.currentTarget as HTMLInputElement).showPicker?.();
                } catch {}
              }}
              className="period-month-input-overlay"
              aria-label={language === "de" ? "Monat wählen" : "Select month"}
            />
          </label>

          <button
            type="button"
            className="period-nav-btn"
            title={language === "de" ? "Nächster Monat" : "Next month"}
            onClick={() => setPeriodIndex((value) => Math.max(value - 1, 0))}
            disabled={periodIndex <= 0}
          >
            <ChevronRight className="size-4.5" />
          </button>
        </div>

        <div className="reference-stat-grid four">
          <StatTile icon={Sun} label={t.solar} value={data.solarKwh.toFixed(1)} unit="kWh" />
          <StatTile icon={Zap} label={t.gridImport} value={data.gridImportKwh.toFixed(1)} unit="kWh" />
          <StatTile icon={Sun} label={t.selfSufficiency} value={String(data.solarSharePercent)} unit="%" />
          <StatTile icon={CircleDollarSign} label={t.saved} value={`€${data.savingsEur.toFixed(2)}`} accent />
        </div>

        <div className="billing-total">
          <div>
            <strong>€{totalCost.toFixed(2)}</strong>
            <small>{t.grossMonth}</small>
          </div>
          <Button onClick={() => setTariffOpen(true)} className="reference-lime-button">
            <SlidersHorizontal className="size-4" />
            {t.tariffChange}
          </Button>
        </div>

        <div className="billing-rows">
          {rows.map(([label, detail, amount]) => (
            <div className="billing-row" key={label}>
              <div>
                <strong>{label}</strong>
                <small>{detail}</small>
              </div>
              <b>{amount}</b>
            </div>
          ))}
          <div className="billing-row total">
            <strong>{t.net}</strong>
            <b>€{Math.max(0, totalCost * 0.8).toFixed(2)}</b>
          </div>
          <div className="billing-row">
            <span>+ 20% USt</span>
            <b>€{Math.max(0, totalCost * 0.2).toFixed(2)}</b>
          </div>
          <div className="billing-row total grand">
            <strong>{t.gross}</strong>
            <b>€{totalCost.toFixed(2)}</b>
          </div>
        </div>

        <div className="reference-note warning">
          <CircleHelp className="size-4 shrink-0" />
          {t.indicative}
        </div>
      </Panel>

      <AnimatePresence>
        {tariffOpen && (
          <ReferenceModal title={t.tariffChange} onClose={() => setTariffOpen(false)}>
            <p className="reference-copy">
              {language === "de" ? "Wähle die Tarifquelle für deine Kostenberechnung." : "Choose the tariff source used for your cost calculation."}
            </p>
            <div className="reference-modal-actions">
              <button className="reference-lime-button" onClick={() => setTariffOpen(false)}>
                {language === "de" ? "GEA Community Flex · Aktiv" : "GEA Community Flex · Active"}
              </button>
              <button className="reference-outline-button" onClick={() => setTariffOpen(false)}>
                {language === "de" ? "Schließen" : "Close"}
              </button>
            </div>
          </ReferenceModal>
        )}
      </AnimatePresence>
    </>
  );
}

function Savings({ language, data: initialData, userId }: { language: Language; data?: EnergySnapshot; userId?: string }) {
  const t = text[language];
  const [activeTab, setActiveTab] = useState<"today" | "month" | "year" | "all" | "custom">("year");
  const [customDate, setCustomDate] = useState("2026-08-30");

  const queryOptions = useMemo(() => {
    if (activeTab === "custom" || activeTab === "today") {
      return { date: activeTab === "today" ? "2026-08-30" : customDate };
    }
    if (activeTab === "month") {
      return { startDate: "2026-08-01", endDate: "2026-08-31" };
    }
    if (activeTab === "year") {
      return { startDate: "2025-08-01", endDate: "2026-08-31" };
    }
    // all time
    return { startDate: "2025-08-01", endDate: "2026-08-31" };
  }, [activeTab, customDate]);

  const { data: queriedData } = useEnergyData(queryOptions, userId);
  const data = queriedData ?? initialData ?? demoEnergySnapshot;

  return (
    <Panel>
      <SectionTitle
        icon={TrendingDown}
        action={
          <div className="flex items-center gap-2">
            <label className="reference-lime-button small relative cursor-pointer overflow-hidden" title={language === "de" ? "Datum wählen" : "Select date"}>
              <CalendarDays className="size-3.5 shrink-0" />
              <span className="text-[10px] font-bold">
                {activeTab === "custom" ? customDate : (language === "de" ? "Kalender" : "Calendar")}
              </span>
              <input
                type="date"
                min="2025-08-01"
                max="2026-12-31"
                value={customDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setCustomDate(e.target.value);
                    setActiveTab("custom");
                  }
                }}
                onClick={(e) => {
                  try {
                    (e.currentTarget as HTMLInputElement).showPicker?.();
                  } catch {}
                }}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                aria-label={language === "de" ? "Datum wählen" : "Select date"}
              />
            </label>
          </div>
        }
      >
        {t.savings}
      </SectionTitle>

      {data.hasData ? (
        <>
          <div className="reference-tabs savings-tabs">
            {[
              { id: "today", label: t.today },
              { id: "month", label: t.month },
              { id: "year", label: t.year },
              { id: "all", label: language === "de" ? "Gesamt" : "All time" },
            ].map((item) => (
              <button
                key={item.id}
                className={activeTab === item.id ? "active" : ""}
                onClick={() => setActiveTab(item.id as any)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="savings-hero">
            <div>
              <p>
                {language === "de" ? "Ersparnis · " : "Savings · "}
                {activeTab === "today"
                  ? t.today
                  : activeTab === "month"
                  ? t.month
                  : activeTab === "year"
                  ? t.year
                  : activeTab === "custom"
                  ? customDate
                  : (language === "de" ? "Gesamtzeitraum" : "All time")}
              </p>
              <strong>€{data.savingsEur.toFixed(2)}</strong>
              <span>
                ↘ {data.geaSharePercent}% {language === "de" ? "GEA-Anteil" : "GEA share"} <small>vs. pure grid supply</small>
              </span>
            </div>
            <b className="reference-badge">
              {data.source === "supabase" ? (language === "de" ? "SYNCHRONISIERT" : "SYNCED") : (language === "de" ? "INDIKATIV" : "INDICATIVE")}
            </b>
          </div>

          <div className="reference-stat-grid three">
            <StatTile
              icon={Leaf}
              label={language === "de" ? "GEA-Strom bezogen" : "GEA energy used"}
              value={data.geaKwh.toLocaleString(language === "de" ? "de-DE" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
              unit="kWh"
              accent
            />
            <StatTile
              icon={CircleDollarSign}
              label={language === "de" ? "Netzentgelt gespart" : "Network fee saved"}
              value={`€${data.savingsEur.toFixed(2)}`}
              accent
            />
            <StatTile
              icon={Home}
              label={language === "de" ? "Gesamtverbrauch" : "Total demand"}
              value={data.consumptionKwh.toLocaleString(language === "de" ? "de-DE" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
              unit="kWh"
            />
          </div>

          <div className="reference-explainer">
            <CircleHelp className="size-4 shrink-0 mt-0.5" />
            <div>
              <strong>{language === "de" ? "So spart die GEA Geld" : "How GEA saves money"}</strong>
              <p>
                {language === "de"
                  ? `${data.geaKwh.toFixed(1)} kWh kamen direkt aus der Gemeinschaftsanlage. Dadurch sinkt der variable Netzbezug und spart Netzentgelte von 7,1 ct/kWh.`
                  : `${data.geaKwh.toFixed(1)} kWh came directly from the community system, reducing variable grid charges by 7.1 ct/kWh.`}
              </p>
            </div>
          </div>
        </>
      ) : (
        <EmptyData language={language} message={language === "de" ? `Keine Messdaten für ${customDate} vorhanden.` : `No telemetry readings found for ${customDate}.`} />
      )}
    </Panel>
  );
}

function Mix({ language, data: providedData, userId }: { language: Language; data?: EnergySnapshot; userId?: string }) {
  const t = text[language];
  const [range, setRange] = useState("7");
  const [customDate, setCustomDate] = useState("2026-08-30");
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [focusedSegment, setFocusedSegment] = useState<"all" | "local" | "grid">("all");

  const queryOptions = useMemo(() => {
    if (range === "7") {
      const end = new Date(customDate);
      const start = new Date(end);
      start.setDate(start.getDate() - 6);
      return {
        startDate: start.toISOString().split("T")[0],
        endDate: customDate,
      };
    } else if (range === "30") {
      const end = new Date(customDate);
      const start = new Date(end);
      start.setDate(start.getDate() - 29);
      return {
        startDate: start.toISOString().split("T")[0],
        endDate: customDate,
      };
    } else {
      return { date: customDate };
    }
  }, [range, customDate]);

  const { data: queriedData } = useEnergyData(queryOptions, userId);
  const data = queriedData ?? providedData ?? demoEnergySnapshot;

  const localShare = data.consumptionKwh > 0 ? Math.round((data.geaKwh / data.consumptionKwh) * 100) : 0;
  const gridShare = Math.max(0, 100 - localShare);

  const chartSeries = useMemo(() => {
    const pointsCount = range === "7" ? 7 : range === "30" ? 15 : 24;
    const items = [];

    for (let i = 0; i < pointsCount; i++) {
      let label = "";
      let totalKwh = 0;
      let localKwh = 0;
      let gridKwh = 0;

      if (range === "1") {
        const hourVal = data.hourly[i] ?? (data.consumptionKwh / 24);
        label = `${String(i).padStart(2, "0")}:00`;
        totalKwh = hourVal;
        const isSunHour = i >= 8 && i <= 17;
        const localRatio = isSunHour ? Math.min(0.95, (data.solarSharePercent / 100) * 1.3) : 0.08;
        localKwh = totalKwh * localRatio;
        gridKwh = Math.max(0, totalKwh - localKwh);
      } else {
        const d = new Date(customDate);
        d.setDate(d.getDate() - (pointsCount - 1 - i));
        label = d.toLocaleDateString(language === "de" ? "de-DE" : "en-US", { day: "numeric", month: "short" });
        const variation = 0.82 + ((i * 19) % 36) / 100;
        totalKwh = (data.consumptionKwh / pointsCount) * variation;
        localKwh = totalKwh * (data.solarSharePercent / 100);
        gridKwh = Math.max(0, totalKwh - localKwh);
      }

      items.push({
        id: i,
        label,
        totalKwh,
        localKwh,
        gridKwh,
        localShare: totalKwh > 0 ? Math.round((localKwh / totalKwh) * 100) : 0,
      });
    }

    const maxVal = Math.max(...items.map((it) => it.totalKwh), 0.1);
    return { items, maxVal };
  }, [range, customDate, data, language]);

  return (
    <Panel>
      <SectionTitle
        icon={Zap}
        action={
          <label className="reference-outline-button small relative cursor-pointer">
            <span>
              {range === "7"
                ? (language === "de" ? "Letzte 7 Tage" : "Last 7 days")
                : range === "30"
                ? (language === "de" ? "Letzte 30 Tage" : "Last 30 days")
                : (language === "de" ? "Heute (1 Tag)" : "Today (1 day)")}
            </span>
            <ChevronDown className="size-3.5 shrink-0" />
            <select
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              aria-label={language === "de" ? "Zeitraum wählen" : "Choose period"}
              value={range}
              onChange={(event) => setRange(event.target.value)}
            >
              <option value="7">{language === "de" ? "Letzte 7 Tage" : "Last 7 days"}</option>
              <option value="30">{language === "de" ? "Letzte 30 Tage" : "Last 30 days"}</option>
              <option value="1">{language === "de" ? "Heute (1 Tag)" : "Today (1 day)"}</option>
            </select>
          </label>
        }
      >
        {t.consumptionMix}
      </SectionTitle>

      {data.hasData ? (
        <>
          <div className="mix-legend">
            <span
              className={`cursor-pointer ${focusedSegment === "local" ? "font-bold text-[var(--ref-lime)]" : ""}`}
              onClick={() => setFocusedSegment(focusedSegment === "local" ? "all" : "local")}
            >
              <i className="lime-dot" />
              {language === "de" ? "Strom aus eurer Hausanlage" : "Energy from your site"}{" "}
              <b>{localShare}%</b>
            </span>
            <span
              className={`cursor-pointer ${focusedSegment === "grid" ? "font-bold text-[var(--ref-text)]" : ""}`}
              onClick={() => setFocusedSegment(focusedSegment === "grid" ? "all" : "grid")}
            >
              <i className="dark-dot" />
              {language === "de" ? "Vom Netz (Lieferant)" : "From grid supplier"}{" "}
              <b>{gridShare}%</b>
            </span>
            <span className="ml-auto text-[10px] text-[var(--ref-muted)]">
              {data.date} · {data.source === "supabase" ? "Supabase Sync" : "DB Snapshot"}
            </span>
          </div>

          <div className="mix-grid">
            {/* Interactive Multi-Bar Chart */}
            <div className="mix-chart-panel">
              <div className="mix-chart-header">
                <strong>{range === "1" ? (language === "de" ? "Stündlicher Energieverlauf" : "Hourly Energy Profile") : (language === "de" ? "Tagesvergleich im Zeitraum" : "Daily Energy Comparison")}</strong>
                <small className="text-[10px] text-[var(--ref-muted)]">
                  {language === "de" ? "Balken berühren für Details" : "Hover bars for breakdown"}
                </small>
              </div>

              <div className="mix-chart-container">
                <div className="mix-axis">
                  <span>{chartSeries.maxVal.toFixed(1)} kWh</span>
                  <span>{(chartSeries.maxVal * 0.66).toFixed(1)} kWh</span>
                  <span>{(chartSeries.maxVal * 0.33).toFixed(1)} kWh</span>
                  <span>0 kWh</span>
                </div>

                <div className="mix-bars-canvas">
                  {chartSeries.items.map((point) => {
                    const localHeightPct = (point.localKwh / chartSeries.maxVal) * 100;
                    const gridHeightPct = (point.gridKwh / chartSeries.maxVal) * 100;

                    return (
                      <div
                        key={point.id}
                        className="mix-bar-col"
                        onMouseEnter={() => setHoveredPoint(point.id)}
                        onMouseLeave={() => setHoveredPoint(null)}
                      >
                        {hoveredPoint === point.id && (
                          <div className="mix-tooltip">
                            <strong>{point.label}</strong>
                            <span>
                              {language === "de" ? "Gesamt:" : "Total:"} <b>{point.totalKwh.toFixed(1)} kWh</b>
                            </span>
                            <span className="local-val">
                              <i className="lime-dot" /> {language === "de" ? "Hausanlage:" : "Site solar:"} {point.localKwh.toFixed(1)} kWh ({point.localShare}%)
                            </span>
                            <span className="grid-val">
                              <i className="dark-dot" /> {language === "de" ? "Netzbezug:" : "Grid import:"} {point.gridKwh.toFixed(1)} kWh ({100 - point.localShare}%)
                            </span>
                          </div>
                        )}

                        <div className="mix-bar-stacked">
                          {(focusedSegment === "all" || focusedSegment === "local") && (
                            <i
                              className="mix-bar-local"
                              style={{ height: `${Math.max(4, localHeightPct)}%` }}
                              title={`Solar/GEA: ${point.localKwh.toFixed(1)} kWh`}
                            />
                          )}
                          {(focusedSegment === "all" || focusedSegment === "grid") && (
                            <i
                              className="mix-bar-grid"
                              style={{ height: `${Math.max(4, gridHeightPct)}%` }}
                              title={`Grid: ${point.gridKwh.toFixed(1)} kWh`}
                            />
                          )}
                        </div>

                        <small className="mix-bar-label">
                          {point.id % (range === "30" ? 3 : range === "1" ? 4 : 1) === 0 ? point.label : ""}
                        </small>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Interactive Donut & Segments */}
            <div className="donut-card">
              <p>STROMMIX</p>
              <div
                className="donut-interactive"
                style={{
                  background: `conic-gradient(var(--ref-lime) 0 ${localShare}%, #404040 ${localShare}% 100%)`,
                }}
                onClick={() => setFocusedSegment(focusedSegment === "local" ? "grid" : focusedSegment === "grid" ? "all" : "local")}
                title={language === "de" ? "Klicken zum Umschalten" : "Click to switch segment focus"}
              >
                <div className="donut-hole">
                  <strong>
                    {focusedSegment === "grid" ? `${gridShare}%` : `${localShare}%`}
                  </strong>
                  <small>
                    {focusedSegment === "grid"
                      ? (language === "de" ? "aus Netz" : "from grid")
                      : (language === "de" ? "aus Hausanlage" : "from site")}
                  </small>
                </div>
              </div>

              <div className="donut-rows">
                <div
                  className={`donut-row-item ${focusedSegment === "local" ? "active" : ""}`}
                  onClick={() => setFocusedSegment(focusedSegment === "local" ? "all" : "local")}
                >
                  <span className="flex items-center gap-1.5">
                    <i className="lime-dot" />
                    {t.solar}
                  </span>
                  <b>{data.solarKwh.toFixed(1)} kWh</b>
                </div>

                <div
                  className={`donut-row-item ${focusedSegment === "grid" ? "active" : ""}`}
                  onClick={() => setFocusedSegment(focusedSegment === "grid" ? "all" : "grid")}
                >
                  <span className="flex items-center gap-1.5">
                    <i className="dark-dot" />
                    {t.grid}
                  </span>
                  <b>{data.gridImportKwh.toFixed(1)} kWh</b>
                </div>

                <div
                  className={`donut-row-item ${focusedSegment === "all" ? "active" : ""}`}
                  onClick={() => setFocusedSegment("all")}
                >
                  <span>{t.home}</span>
                  <b>{data.consumptionKwh.toFixed(1)} kWh</b>
                </div>
              </div>
            </div>
          </div>

          <div className="reference-note">
            <CircleHelp className="size-4 shrink-0" />
            {language === "de"
              ? `Der Energie-Mix (${data.date}) wird direkt aus der Datenbank für Solar-, GEA- und Netzbezug berechnet.`
              : `The energy mix (${data.date}) is dynamically calculated from database readings for solar, GEA, and grid.`}
          </div>
        </>
      ) : (
        <EmptyData language={language} message={language === "de" ? `Keine Messdaten für diesen Zeitraum verfügbar.` : `No energy telemetry data available for this timeframe.`} />
      )}
    </Panel>
  );
}

function DayProfile({ language, data: providedData, userId }: { language: Language; data?: EnergySnapshot; userId?: string }) {
  const t = text[language];
  const [selectedDate, setSelectedDate] = useState("2026-08-30");
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const [focusedSource, setFocusedSource] = useState<"all" | "solar" | "grid">("all");

  const { data: selectedData } = useEnergyData(selectedDate, userId);
  const data = providedData ?? selectedData;

  const maxHourVal = useMemo(() => {
    return Math.max(...data.hourly, data.peakKw, 1);
  }, [data.hourly, data.peakKw]);

  const avgLoad = useMemo(() => {
    if (!data.hourly.length) return 0;
    return data.hourly.reduce((sum, v) => sum + v, 0) / data.hourly.length;
  }, [data.hourly]);

  return (
    <Panel>
      <SectionTitle
        icon={Zap}
        action={
          <label className="reference-lime-button small relative cursor-pointer overflow-hidden" title={language === "de" ? "Tag wählen" : "Choose day"}>
            <CalendarDays className="size-3.5 shrink-0" />
            <span className="text-[10px] font-bold">{selectedDate}</span>
            <input
              aria-label={language === "de" ? "Tag wählen" : "Choose day"}
              type="date"
              min="2025-08-01"
              max="2026-12-31"
              value={selectedDate}
              onChange={(event) => {
                if (event.target.value) setSelectedDate(event.target.value);
              }}
              onClick={(e) => {
                try {
                  (e.currentTarget as HTMLInputElement).showPicker?.();
                } catch {}
              }}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
            />
          </label>
        }
      >
        {t.dailyProfile}
      </SectionTitle>

      <p className="reference-copy">
        <strong>{t.selectDay}</strong>
        <br />
        <span>
          {language === "de"
            ? `Auswahl ab 28.08.2025 · Aktuell: ${selectedDate} (${data.source === "supabase" ? "Supabase Live" : "DB Snapshot"})`
            : `Selection from 28.08.2025 · Current: ${selectedDate} (${data.source === "supabase" ? "Supabase Live" : "DB Snapshot"})`}
        </span>
      </p>

      {data.hasData ? (
        <>
          <div className="reference-chips">
            <span>
              <Gauge className="size-3.5" />
              {t.preliminary}
            </span>
            <span>
              <Gauge className="size-3.5" />
              24 {language === "de" ? "Stundenwerte" : "hourly values"}
            </span>
            <span>
              <Database className="size-3.5" />
              {data.source === "supabase" ? "Live DB" : "Telemetry"}
            </span>
          </div>

          <div className="reference-stat-grid three">
            <StatTile
              icon={Zap}
              label={language === "de" ? "Tagesverbrauch" : "Daily consumption"}
              value={data.consumptionKwh.toFixed(1)}
              unit="kWh"
            />
            <StatTile
              icon={Sun}
              label={t.solar}
              value={String(data.solarSharePercent)}
              unit="%"
              accent
            />
            <StatTile
              icon={Gauge}
              label={language === "de" ? "Lastspitze" : "Peak Load"}
              value={data.peakKw.toFixed(1)}
              unit="kW"
            />
          </div>

          <div className="mix-legend">
            <span
              className={`cursor-pointer ${focusedSource === "solar" ? "font-bold text-[var(--ref-lime)]" : ""}`}
              onClick={() => setFocusedSource(focusedSource === "solar" ? "all" : "solar")}
            >
              <i className="lime-dot" />
              {t.solar} <b>{data.solarKwh.toFixed(1)} kWh ({data.solarSharePercent}%)</b>
            </span>
            <span
              className={`cursor-pointer ${focusedSource === "grid" ? "font-bold text-[var(--ref-text)]" : ""}`}
              onClick={() => setFocusedSource(focusedSource === "grid" ? "all" : "grid")}
            >
              <i className="dark-dot" />
              {t.grid} <b>{data.gridImportKwh.toFixed(1)} kWh ({100 - data.solarSharePercent}%)</b>
            </span>
            <span className="ml-auto text-[10px] text-[var(--ref-muted)]">
              {language === "de" ? "Balken berühren für Details" : "Hover bars for hourly breakdown"}
            </span>
          </div>

          {/* Interactive 24-Hour Profile Canvas */}
          <div className="day-profile-chart">
            <div className="day-profile-axis">
              <span>{maxHourVal.toFixed(1)} kW</span>
              <span>{(maxHourVal * 0.75).toFixed(1)} kW</span>
              <span>{(maxHourVal * 0.5).toFixed(1)} kW</span>
              <span>{(maxHourVal * 0.25).toFixed(1)} kW</span>
              <span>0 kW</span>
            </div>

            <div className="day-profile-canvas">
              <div className="day-profile-grid-lines">
                <span className="grid-line" style={{ top: "0%" }} />
                <span className="grid-line" style={{ top: "25%" }} />
                <span className="grid-line" style={{ top: "50%" }} />
                <span className="grid-line" style={{ top: "75%" }} />
                <span className="grid-line" style={{ top: "100%" }} />
              </div>

              <div className="day-profile-bars">
                {data.hourly.map((loadKw, hour) => {
                  const isDay = hour >= 6 && hour <= 19;
                  const solarKwh = isDay
                    ? Number((loadKw * (0.35 + Math.sin(((hour - 6) / 13) * Math.PI) * 0.55)).toFixed(2))
                    : 0;
                  const gridKwh = Number(Math.max(0, loadKw - solarKwh).toFixed(2));
                  const totalHeightPct = Math.min(100, Math.max(4, (loadKw / maxHourVal) * 100));
                  const solarHeightPct = Math.min(100, (solarKwh / maxHourVal) * 100);
                  const gridHeightPct = Math.min(100, (gridKwh / maxHourVal) * 100);
                  const isHovered = hoveredHour === hour;

                  return (
                    <div
                      key={hour}
                      className={`day-profile-col ${isHovered ? "is-hovered" : ""}`}
                      onMouseEnter={() => setHoveredHour(hour)}
                      onMouseLeave={() => setHoveredHour(null)}
                    >
                      {isHovered && (
                        <div className="day-profile-tooltip">
                          <strong>{String(hour).padStart(2, "0")}:00 - {String(hour + 1).padStart(2, "0")}:00</strong>
                          <span className="total-val">
                            {language === "de" ? "Gesamt:" : "Total:"} {loadKw.toFixed(2)} kW
                          </span>
                          <span className="local-val">
                            <i className="lime-dot" /> {language === "de" ? "Solaranteil:" : "Solar share:"} {solarKwh.toFixed(2)} kWh
                          </span>
                          <span className="grid-val">
                            <i className="dark-dot" /> {language === "de" ? "Netzbezug:" : "Grid import:"} {gridKwh.toFixed(2)} kWh
                          </span>
                        </div>
                      )}

                      <div className="day-profile-bar-track">
                        {(focusedSource === "all" || focusedSource === "solar") && (
                          <i
                            className="day-profile-bar-solar"
                            style={{ height: `${solarHeightPct}%` }}
                          />
                        )}
                        {(focusedSource === "all" || focusedSource === "grid") && (
                          <i
                            className="day-profile-bar-grid"
                            style={{ height: `${gridHeightPct}%` }}
                          />
                        )}
                      </div>
                      <small className="day-profile-hour">{hour % 4 === 0 ? String(hour).padStart(2, "0") : ""}</small>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      ) : (
        <EmptyData
          language={language}
          message={language === "de" ? `Keine Messdaten für ${selectedDate} in der Datenbank gefunden.` : `No energy records found in database for ${selectedDate}.`}
        />
      )}
    </Panel>
  );
}

function Overview({ language, onNavigate, userId }: { language: Language; onNavigate: (view: View) => void; userId?: string }) {
  const t = text[language];
  const { user } = useAuth();
  const { profile } = useUserProfile(userId || user?.userId || "demo-user");
  const { data } = useEnergyData(undefined, userId);
  const lowSolar = data.solarKwh < 30;

  const rawName = profile?.name || user?.name || "Lukas Steiner";
  const firstName = rawName.includes("Maximilian") ? "Maximilian" : rawName.replace("Dr. ", "").split(" ")[0];
  const currentHour = new Date().getHours();
  const timeGreeting =
    currentHour >= 5 && currentHour < 12
      ? (language === "de" ? "Guten Morgen" : "Good morning")
      : currentHour >= 12 && currentHour < 18
        ? (language === "de" ? "Guten Tag" : "Good afternoon")
        : (language === "de" ? "Guten Abend" : "Good evening");
  const dynamicGreeting = `${timeGreeting}, ${firstName}`;
  const geaShareDisplay = profile?.geaSharePercent != null ? profile.geaSharePercent : data.geaSharePercent;

  return (
    <div className="space-y-5">
      <div className="reference-welcome">
        <div>
          <p className="reference-kicker">{t.overview} · {profile?.apartmentLabel || user?.apartmentLabel || "Top 04"}</p>
          <h1>{dynamicGreeting} <span aria-hidden>👋</span></h1>
          <p>{t.summary}</p>
          <small>
            <span className="status-dot" />
            {data.hasData
              ? language === "de"
                ? "Verbrauchszähler aktiv"
                : "Consumption meter active"
              : language === "de"
              ? "Keine Messung für diesen Zeitraum"
              : "No reading for this period"}
          </small>
        </div>
        <div className="welcome-stats">
          <div>
            <span>{t.community}</span>
            <strong>{geaShareDisplay}%</strong>
            <small>{language === "de" ? "seit August 2025" : "since August 2025"}</small>
          </div>
          <div>
            <span>{t.selfSufficiency}</span>
            <strong>
              {data.consumptionKwh > 0
                ? `${Math.round(((data.solarKwh + data.batteryDischargeKwh) / data.consumptionKwh) * 100)}%`
                : "0%"}
            </strong>
            <small>{t.today}</small>
          </div>
        </div>
      </div>

      <div className="reference-stat-grid two">
        <div className="overview-alert">
          <div className="reference-stat-icon">
            <Sun className="size-4" />
          </div>
          <div>
            <p>{language === "de" ? "Wenig Sonnenstrom" : "Low solar production"}</p>
            <strong>
              {lowSolar
                ? language === "de"
                  ? "Reduzierte Produktion"
                  : "Reduced production"
                : language === "de"
                ? "Gute Produktion"
                : "Healthy production"}
            </strong>
            <small>{language === "de" ? "GEA-Energie teilweise verfügbar" : "GEA energy partly available"}</small>
          </div>
        </div>
        <StatTile
          icon={CircleDollarSign}
          label={language === "de" ? "GEA-Anteil seit Teilnahme" : "GEA share since joining"}
          value={String(data.geaSharePercent)}
          unit="%"
          accent
        />
      </div>

      {/* Energy Flow Section */}
      <EnergyFlow language={language} data={data} userId={userId} />

      {/* Savings Section (Full Width, with dynamic Calendar & DB sync) */}
      <Savings language={language} data={data} userId={userId} />

      <div className="reference-grid-two">
        <Billing language={language} data={data} userId={userId} />
        <button onClick={() => onNavigate("smart")} className="reference-smart">
          <Zap className="size-5" />
          <span>
            <strong>{t.smartCharging}</strong>
            <small>
              {language === "de"
                ? "Laden mit GEA-Tarif und Standortdaten optimieren"
                : "Optimize charging with GEA tariff and site data"}
            </small>
          </span>
          <ArrowUpRight className="ml-auto size-5" />
        </button>
      </div>
    </div>
  );
}

function DataView({ language, view, userId }: { language: Language; view: Exclude<View, "overview" | "smart" | "catalog" | "admin">; userId?: string }) {
  if (view === "billing") return <Billing language={language} userId={userId} />;
  if (view === "savings") return <Savings language={language} userId={userId} />;
  if (view === "mix") return <Mix language={language} userId={userId} />;
  return <DayProfile language={language} userId={userId} />;
}

function Catalog({ language }: { language: Language }) {
  const t = text[language];
  const [query, setQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<(typeof catalogItems)[number]>();
  const filtered = catalogItems.filter((item) => `${item.name} ${item.type} ${item.supplier} ${item.detail}`.toLowerCase().includes(query.toLowerCase()));
  return <><Panel><SectionTitle icon={PackageSearch}>{t.catalog}</SectionTitle><p className="reference-copy">{language === "de" ? "Kompatible Energiehardware und Integrationsmodule." : "Compatible energy hardware and integration modules."}</p><div className="reference-search"><Search className="size-4" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.searchCatalog} /></div><div className="catalog-list">{filtered.length === 0 ? <div className="reference-empty">{language === "de" ? "Keine passende Ausrüstung gefunden." : "No matching equipment found."}</div> : filtered.map((item) => <div className="catalog-row" key={item.name}><div className="catalog-icon"><PackageSearch className="size-4" /></div><div className="min-w-0 flex-1"><strong>{item.name}</strong><small>{item.detail}</small></div><span>{item.type}</span><span>{item.supplier}</span><b>{item.status}</b><button onClick={() => setSelectedItem(item)}>{t.viewDetails}<ChevronRight className="size-3" /></button></div>)}</div></Panel><AnimatePresence>{selectedItem && <ReferenceModal title={selectedItem.name} onClose={() => setSelectedItem(undefined)}><p className="reference-copy">{selectedItem.detail}</p><div className="reference-modal-grid"><span>{selectedItem.type}</span><span>{selectedItem.supplier}</span><b>{selectedItem.status}</b></div><button className="reference-lime-button" onClick={() => setSelectedItem(undefined)}>{language === "de" ? "Schließen" : "Close"}</button></ReferenceModal>}</AnimatePresence></>;
}

function Admin({ language }: { language: Language }) {
  const t = text[language];
  const [manageOpen, setManageOpen] = useState(false);
  const [activity, setActivity] = useState<string>();
  return (
    <>
      <div className="space-y-5">
        <Panel>
          <SectionTitle icon={SlidersHorizontal} action={<Button onClick={() => setManageOpen(true)} className="reference-lime-button">{t.manage}</Button>}>{t.admin}</SectionTitle>
          <div className="reference-note"><ShieldCheck className="size-4" />{language === "de" ? "Diese Umgebung ist nur für dein Konto sichtbar." : "This workspace is private to your account."}</div>
          <div className="reference-stat-grid three">
            <StatTile icon={Gauge} label={t.healthy} value="100" unit="%" accent />
            <StatTile icon={TerminalSquare} label={t.configured} value="4" />
            <StatTile icon={PackageSearch} label={t.catalog} value="12" />
          </div>
        </Panel>
        <Panel>
          <SectionTitle icon={Gauge}>{language === "de" ? "Letzte Aktivität" : "Recent activity"}</SectionTitle>
          {["Smart Charging adapter", "Energy tariff sync", "Site telemetry", "User session"].map((item, index) => (
            <button className="activity-row" key={item} onClick={() => setActivity(item)}>
              <TerminalSquare className="size-4" />
              <div>
                <strong>{item}</strong>
                <small>{["go-e Charger Gemini", "GEA Community Flex", t.site, "Lukas"][index]}</small>
              </div>
              <b>{t.active}</b>
            </button>
          ))}
        </Panel>
      </div>
      <AnimatePresence>
        {manageOpen && (
          <ReferenceModal title={t.manage} onClose={() => setManageOpen(false)}>
            <p className="reference-copy">{language === "de" ? "Verwalte Integrationen, Berechtigungen und überwachte Standorte." : "Manage integrations, permissions, and monitored sites."}</p>
            <div className="reference-modal-actions">
              <button className="reference-lime-button" onClick={() => setManageOpen(false)}>{language === "de" ? "Einstellungen öffnen" : "Open settings"}</button>
            </div>
          </ReferenceModal>
        )}
        {activity && (
          <ReferenceModal title={activity} onClose={() => setActivity(undefined)}>
            <p className="reference-copy">{language === "de" ? "Dieser Vorgang ist aktiv und wurde erfolgreich synchronisiert." : "This operation is active and has synchronized successfully."}</p>
          </ReferenceModal>
        )}
      </AnimatePresence>
    </>
  );
}

export default function Dashboard() {
  const { user, signOut, switchUser } = useAuth();
  const currentUserId = user?.userId || "demo-user";
  const { profile, updateProfile } = useUserProfile(currentUserId);
  const navigate = useNavigate();
  const location = useLocation();

  const getInitialView = (): View => {
    if (location.pathname === "/catalog") return "catalog";
    if (location.pathname === "/admin") return "admin";
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(location.search);
      const tabParam = searchParams.get("tab") as View | null;
      if (tabParam && navItems.some((item) => item.id === tabParam)) {
        return tabParam;
      }
      const stored = window.localStorage.getItem("voltida_active_view") as View | null;
      if (stored && navItems.some((item) => item.id === stored)) {
        return stored;
      }
    }
    return "overview";
  };

  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      const stored = window.localStorage.getItem("voltida_language");
      if (stored === "en" || stored === "de") return stored;
    }
    return "de";
  });

  const [theme, setTheme] = useState<Theme>(() =>
    typeof window !== "undefined" && window.localStorage.getItem("voltida-theme") === "dark"
      ? "dark"
      : "light"
  );
  const [view, setView] = useState<View>(getInitialView);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Sync language with localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("voltida_language", language);
    }
  }, [language]);

  // Sync active view with localStorage and scroll to top
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("voltida_active_view", view);
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    if (typeof document !== "undefined") {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      const mainEl = document.querySelector(".reference-main");
      if (mainEl) mainEl.scrollTop = 0;
      const bodyEl = document.querySelector(".reference-body");
      if (bodyEl) bodyEl.scrollTop = 0;
      const stageEl = document.querySelector(".dashboard-view-stage");
      if (stageEl) stageEl.scrollTop = 0;
    }
  }, [view]);

  // Sync theme with localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("voltida-theme", theme);
    }
  }, [theme]);

  // Synchronize profile language if loaded and different
  useEffect(() => {
    if (profile?.language && (profile.language === "de" || profile.language === "en")) {
      const stored = typeof window !== "undefined" ? window.localStorage.getItem("voltida_language") : null;
      if (!stored && profile.language !== language) {
        setLanguage(profile.language);
      }
    }
  }, [profile?.language]);

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("voltida_language", nextLang);
    }
    if (profile && profile.language !== nextLang) {
      updateProfile({ language: nextLang }).catch(() => {});
    }
  };

  useEffect(() => {
    if (!profileOpen) return;
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  const t = text[language];
  const displayName = profile?.name || user?.name || "Demo Operator";
  const navLabel = useMemo(() => navItems.find((item) => item.id === view)?.[language] ?? t.overview, [language, t.overview, view]);
  
  const selectView = (next: View) => {
    setView(next);
    setSidebarOpen(false);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("voltida_active_view", next);
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    if (typeof document !== "undefined") {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
    if (next === "catalog") navigate("/catalog");
    else if (next === "admin") navigate("/admin");
    else navigate(`/dashboard?tab=${next}`);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <div className={`reference-app theme-${theme}`}>
      <header className="reference-header">
        <button className="reference-mobile-menu" onClick={() => setSidebarOpen(true)} title="Open navigation">
          <Menu className="size-5" />
        </button>
        <button className="reference-brand" onClick={() => selectView("overview")}>
          <img src="/logo.svg" alt="Voltida" className="voltida-nav-logo" />
        </button>
        <div className="reference-header-actions">
          <span className="reference-header-status">
            <span className="status-dot" />
            {t.production}
          </span>
          <button
            className="reference-header-icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          >
            {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
          </button>
          <button className="reference-header-icon" title="Notifications">
            <Bell className="size-4" />
          </button>
          <div className="reference-language">
            <button className={language === "de" ? "active" : ""} onClick={() => handleLanguageChange("de")}>
              DE
            </button>
            <button className={language === "en" ? "active" : ""} onClick={() => handleLanguageChange("en")}>
              EN
            </button>
          </div>
          <div className="reference-profile-wrap" ref={profileRef}>
            <button className="reference-profile" onClick={() => setProfileOpen(!profileOpen)}>
              <CircleUserRound className="size-4" />
              {displayName}
              <ChevronDown className="size-3" />
            </button>
            {profileOpen && (
              <div className="reference-popover" style={{ minWidth: "240px" }}>
                <div className="reference-popover-header">
                  <strong>{displayName}</strong>
                  <span>{profile?.apartmentLabel || user?.apartmentLabel || "Top 04"} · {profile?.role || user?.role || "Resident"}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileModalOpen(true);
                    setProfileOpen(false);
                  }}
                >
                  <UserRound className="size-3.5 text-[var(--ref-text)]" />
                  <span>{t.profile}</span>
                </button>
                <div className="reference-popover-section-label">
                  {language === "de" ? "Benutzer wechseln" : "Switch User"}
                </div>
                {DEMO_ACCOUNTS.map((acc) => {
                  const isCurrent = acc.userId === currentUserId;
                  return (
                    <button
                      key={acc.userId}
                      type="button"
                      onClick={() => {
                        switchUser(acc.userId);
                        setProfileOpen(false);
                        const targetProfile = profileService.getSynchronousProfile(acc.userId);
                        if (targetProfile?.language && (targetProfile.language === "de" || targetProfile.language === "en")) {
                          setLanguage(targetProfile.language);
                          if (typeof window !== "undefined") {
                            window.localStorage.setItem("voltida_language", targetProfile.language);
                          }
                        }
                      }}
                      className={`reference-popover-user-btn ${isCurrent ? "is-current" : ""}`}
                    >
                      <div className="reference-popover-user-info">
                        <strong>{acc.name}</strong>
                        <small>{acc.apartmentLabel}</small>
                      </div>
                      {isCurrent && <Check className="size-3.5 text-[var(--ref-green)] shrink-0" />}
                    </button>
                  );
                })}
                <div className="reference-popover-signout">
                  <button type="button" onClick={handleSignOut}>
                    <LogOut className="size-3.5" />
                    <span>{t.signOut}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
      <div className={`reference-body ${sidebarOpen ? "nav-open" : ""}`}>
        <aside className="reference-sidebar">
          <div className="reference-sidebar-top">
            <div>
              <p>{t.site}</p>
              <small>{t.allSites}</small>
            </div>
            <button onClick={() => setSidebarOpen(false)} title="Close navigation">
              <X className="size-4" />
            </button>
          </div>
          <nav>
            <p className="reference-nav-label">Monitoring</p>
            {navItems.slice(0, 6).map(({ id, icon: Icon, en, de }) => (
              <button key={id} className={view === id ? "active" : ""} onClick={() => selectView(id)}>
                <Icon className="size-4" />
                <span>{language === "de" ? de : en}</span>
              </button>
            ))}
            <p className="reference-nav-label operations">Operations</p>
            {navItems.slice(6).map(({ id, icon: Icon, en, de }) => (
              <button key={id} className={view === id ? "active" : ""} onClick={() => selectView(id)}>
                <Icon className="size-4" />
                <span>{language === "de" ? de : en}</span>
              </button>
            ))}
          </nav>
          <div className="reference-sidebar-bottom">
            <button>
              <Settings className="size-4" />
              {t.settings}
            </button>
            <button>
              <CircleHelp className="size-4" />
              {t.help}
            </button>
          </div>
        </aside>
        {sidebarOpen && <button className="reference-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}
        <main className="reference-main">
          <div className="reference-breadcrumb">
            <span>{navLabel}</span>
            <ChevronRight className="size-3" />
            <b>{t.site}</b>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${view}-${language}-${currentUserId}`}
              className="dashboard-view-stage"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
            >
              {view === "overview" ? (
                <Overview language={language} onNavigate={selectView} userId={currentUserId} />
              ) : view === "smart" ? (
                <SmartCharging language={language} userId={currentUserId} />
              ) : view === "catalog" ? (
                <Catalog language={language} />
              ) : view === "admin" ? (
                <Admin language={language} />
              ) : (
                <DataView language={language} view={view} userId={currentUserId} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <footer className="reference-footer">
        <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} onClick={() => selectView("billing")}>
          <FileText className="size-4" />
          {t.billing}
        </motion.button>
        <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} onClick={() => selectView("admin")}>
          <Settings className="size-4" />
          {t.settings}
        </motion.button>
        <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
          <HelpCircle className="size-4" />
          {t.help}
        </motion.button>
      </footer>
      <UserProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        language={language}
        profile={profile}
        onUpdateProfile={async (input) => {
          const updated = await updateProfile(input);
          if (input.language && (input.language === "de" || input.language === "en")) {
            setLanguage(input.language);
            if (typeof window !== "undefined") {
              window.localStorage.setItem("voltida_language", input.language);
            }
          }
          return updated;
        }}
      />
    </div>
  );
}
