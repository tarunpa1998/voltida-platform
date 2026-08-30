import {
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  Activity,
  BatteryCharging,
  CalendarDays,
  CarFront,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  CircleStop,
  Clock,
  Download,
  Gauge,
  Grid3X3,
  KeyRound,
  Link2,
  Loader2,
  LockKeyhole,
  PlugZap,
  Plus,
  Power,
  PowerOff,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Sun,
  TimerReset,
  Trash2,
  TrendingDown,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { smartChargingAdapter } from "./adapter";
import type {
  ChargingMode,
  ChargingSession,
  ChargingSettings,
  ChargingStationType,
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

export interface SmartChargingProps {
  language: "en" | "de";
  userId?: string;
  siteId?: string;
  adapter?: SmartChargingAdapter;
  className?: string;
  onSessionChange?: (session: ChargingSession | undefined) => void;
}

type StatusKind = "charging" | "waiting" | "optimizing" | "offline";
type LedgerFilter = "all" | "solar" | "overnight" | "afternoon";

const copy = {
  en: {
    title: "Smart Charging",
    subtitle:
      "The charger is live, balanced, and ready for the next departure.",
    live: "Live telemetry",
    data: "Adapter data",
    connected: "Connected",
    charge: "Charge now",
    stop: "Stop charging",
    starting: "Starting…",
    stopping: "Stopping…",
    switching: "Switching…",
    switchOn: "ON",
    switchOff: "OFF",
    pause: "Pause",
    resume: "Resume",
    plugged: "Vehicle plugged in",
    unplugged: "Vehicle unplugged",
    pluggedWarning: "Please plug in vehicle to charge",
    waiting: "Connected & waiting",
    charging: "Charging active",
    optimizing: "Optimizing · paused for low prices",
    offline: "Offline",
    source: "Source",
    roof: "Rooftop / PV",
    grid: "Grid",
    draw: "Power draw",
    connectedVehicle: "Connected vehicle",
    sourceMix: "Energy Source Split",
    cleanSolar: "Clean solar",
    utilityGrid: "Utility grid",
    liveBilling: "Live consumption & billing",
    estBilling: "Estimated if charging now",
    sessionEnergy: "Session energy",
    estNeeded: "Energy to target",
    estCostToTarget: "Est. cost to target",
    geaTariff: "GEA solar tariff",
    estSaving: "Est. savings",
    savingVsGrid: "vs. full grid",
    vehicle: "Active vehicle",
    current: "Current SoC",
    target: "Target SoC",
    identity: "Session identity",
    mode: "Optimization strategy",
    fast: "Fast mode",
    fastDetail: "11 kW immediately",
    solar: "Pure Solar",
    solarDetail: "Zero grid · starts above 1.4 / 4.1 kW",
    smart: "Smart Eco",
    smartDetail: "Cheapest Austrian tariff windows",
    buffer: "Buffer charge",
    bufferCopy: "Always charge immediately to at least",
    bufferDetail: "Then optimize the remaining energy",
    billingIdentity: "Billing identity",
    driverProfile: "Tenant profile",
    rfidKey: "Physical RFID key",
    assign: "Assign key",
    assigned: "Assignment saved",
    unassigned: "Select a profile and key",
    planner: "Price & schedule planner",
    tomorrow: "Tomorrow's Austrian day-ahead price",
    priceFeed: "EPEX Spot / aWATTar · updated 14:00 CET",
    departure: "Ready by",
    plannerTarget: "Charge to",
    schedule: "Charging window locked",
    required: "Estimated energy",
    hardware: "Hardware & connectivity",
    controller: "go-e Controller",
    charger: "go-e Charger Gemini",
    local: "Local HTTP API",
    cloud: "Cloud MQTT link",
    guardian: "Hausanschluss guardian",
    limit: "Property limit",
    protected: "Dynamic load shedding active",
    ledger: "Consumption & GEA billing",
    quarter: "15-minute load profile",
    community: "GEA shared PV",
    export: "Export PDF / CSV",
    cost: "Cost",
    total: "Total consumed",
    average: "Average price",
    saving: "Network fee saved",
    allWindows: "All (24h)",
    solarWindow: "Solar Surplus (12-15h)",
    overnightWindow: "Night Smart Eco",
    afternoonWindow: "Afternoon",
    page: "Page",
    of: "of",
    swipeHint: "Swipe horizontally or use arrows to navigate intervals",
    configure: "Configure",
    save: "Save changes",
    noData: "No live data yet",
    demo: "Demo telemetry",
    site: "Wohnhaus Klagenfurt",
    noVehicleConnected: "No vehicle connected",
    stationManager: "Charging Stations",
    linkStation: "Link new station",
    unlinkStation: "Unlink station",
    manageStations: "Manage stations",
    setActive: "Set active",
    activeStation: "Active station",
    confirmUnlink: "Unlink this station?",
    serialNumber: "Serial number",
    stationType: "Station type",
    connectorType: "Connector",
    noStations: "No stations linked",
    addFirst: "Link your first station",
    linkSuccess: "Station linked",
    unlinkSuccess: "Station unlinked",
    cannotUnlinkActive: "Stop session before unlinking",
    wallboxType: "Wallbox",
    publicAcType: "Public AC Station",
    maxPowerLabel: "Max power (kW)",
    phasesLabel: "Phases",
    locationLabel: "Location",
    modelLabel: "Model name",
    cancel: "Cancel",
    hideManager: "Hide",
    linkedTo: "Linked to",
    assignedStation: "Assigned Station",
  },
  de: {
    title: "Smart Charging",
    subtitle:
      "Die Ladestation ist live, ausbalanciert und bereit für die nächste Abfahrt.",
    live: "Live-Telemetrie",
    data: "Adapterdaten",
    connected: "Verbunden",
    charge: "Jetzt laden",
    stop: "Laden stoppen",
    starting: "Startet…",
    stopping: "Beendet…",
    switching: "Wechselt…",
    switchOn: "EIN",
    switchOff: "AUS",
    pause: "Pausieren",
    resume: "Fortsetzen",
    plugged: "Auto angesteckt",
    unplugged: "Auto abgesteckt",
    pluggedWarning: "Bitte Fahrzeug anstecken zum Laden",
    waiting: "Verbunden & wartet",
    charging: "Ladevorgang aktiv",
    optimizing: "Optimierung · pausiert wegen niedriger Preise",
    offline: "Offline",
    source: "Quelle",
    roof: "Dach- / PV-Strom",
    grid: "Netzstrom",
    draw: "Ladeleistung",
    connectedVehicle: "Angestecktes Fahrzeug",
    sourceMix: "Energie-Mix Aufteilung",
    cleanSolar: "Sauberer Solarstrom",
    utilityGrid: "Öffentliches Netz",
    liveBilling: "Live-Verbrauch & Abrechnung",
    estBilling: "Schätzung bei Sofortladung",
    sessionEnergy: "Session-Verbrauch",
    estNeeded: "Benötigte Energie",
    estCostToTarget: "Geschätzte Kosten bis Ziel",
    geaTariff: "GEA-Solartarif",
    estSaving: "Geschätzte Ersparnis",
    savingVsGrid: "vs. Volktarif",
    vehicle: "Aktives Fahrzeug",
    current: "Aktueller SoC",
    target: "Ziel-SoC",
    identity: "Session-Identität",
    mode: "Optimierungsstrategie",
    fast: "Schnellmodus",
    fastDetail: "11 kW sofort",
    solar: "Pure Solar",
    solarDetail: "Kein Netz · ab 1,4 / 4,1 kW",
    smart: "Smart Eco",
    smartDetail: "Günstigste österreichische Tarifzeiten",
    buffer: "Pufferladung",
    bufferCopy: "Sofort auf mindestens",
    bufferDetail: "Danach den Rest optimieren",
    billingIdentity: "Abrechnungsidentität",
    driverProfile: "Mieterprofil",
    rfidKey: "Physische RFID-Karte",
    assign: "Karte zuweisen",
    assigned: "Zuweisung gespeichert",
    unassigned: "Profil und Karte auswählen",
    planner: "Preis- & Zeitplaner",
    tomorrow: "Österreichischer Day-Ahead-Preis",
    priceFeed: "EPEX Spot / aWATTar · aktualisiert 14:00 CET",
    departure: "Bereit um",
    plannerTarget: "Laden bis",
    schedule: "Ladefenster gesichert",
    required: "Geschätzte Energie",
    hardware: "Hardware & Verbindung",
    controller: "go-e Controller",
    charger: "go-e Charger Gemini",
    local: "Lokale HTTP-API",
    cloud: "Cloud-MQTT-Link",
    guardian: "Hausanschluss-Wächter",
    limit: "Objektlimit",
    protected: "Dynamische Lastabregelung aktiv",
    ledger: "Verbrauch & GEA-Abrechnung",
    quarter: "15-Minuten-Lastprofil",
    community: "GEA-Gemeinschafts-PV",
    export: "PDF / CSV exportieren",
    cost: "Kosten",
    total: "Gesamtverbrauch",
    average: "Durchschnittspreis",
    saving: "Netzentgelt gespart",
    allWindows: "Alle (24h)",
    solarWindow: "Solarüberschuss (12-15h)",
    overnightWindow: "Nacht-Smart-Eco",
    afternoonWindow: "Nachmittag",
    page: "Seite",
    of: "von",
    swipeHint: "Horizontal wischen oder Pfeile nutzen für alle Intervalle",
    configure: "Konfigurieren",
    save: "Änderungen speichern",
    noData: "Noch keine Live-Daten",
    demo: "Demo-Telemetrie",
    site: "Wohnhaus Klagenfurt",
    noVehicleConnected: "Kein Auto angesteckt",
    stationManager: "Ladestationen",
    linkStation: "Neue Station verknüpfen",
    unlinkStation: "Station entfernen",
    manageStations: "Stationen verwalten",
    setActive: "Als aktiv setzen",
    activeStation: "Aktive Station",
    confirmUnlink: "Station entfernen?",
    serialNumber: "Seriennummer",
    stationType: "Stationstyp",
    connectorType: "Anschluss",
    noStations: "Keine Stationen verknüpft",
    addFirst: "Erste Station verknüpfen",
    linkSuccess: "Station verknüpft",
    unlinkSuccess: "Station entfernt",
    cannotUnlinkActive: "Session beenden vor dem Entfernen",
    wallboxType: "Wallbox",
    publicAcType: "Öffentliche AC-Station",
    maxPowerLabel: "Max. Leistung (kW)",
    phasesLabel: "Phasen",
    locationLabel: "Standort",
    modelLabel: "Modellname",
    cancel: "Abbrechen",
    hideManager: "Ausblenden",
    linkedTo: "Verknüpft mit",
    assignedStation: "Zugewiesene Ladestation",
  },
} as const;

const modeLabels: Record<ChargingMode, keyof typeof copy.en> = {
  FAST_GRID: "fast",
  PURE_SOLAR: "solar",
  SMART_ECO: "smart",
};
const formatHour = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

const STATION_TYPE_CONFIG: Record<
  string,
  {
    label: keyof typeof copy.en;
    icon: LucideIcon;
    defaultPower: number;
    defaultConnector: string;
    defaultPhases: number;
  }
> = {
  wallbox: {
    label: "wallboxType",
    icon: PlugZap,
    defaultPower: 11,
    defaultConnector: "Type 2 AC",
    defaultPhases: 3,
  },
  public_ac: {
    label: "publicAcType",
    icon: Zap,
    defaultPower: 22,
    defaultConnector: "Type 2 AC",
    defaultPhases: 3,
  },
};

function formatDepartureDisplay(isoString: string): string {
  if (!isoString) return "2026-08-29 07:00";
  const clean = isoString
    .replace("T", " ")
    .replace(/\+.*$/, "")
    .replace(/Z$/, "")
    .trim();
  const parts = clean.split(" ");
  if (parts.length >= 2) {
    const date = parts[0];
    const time = parts[1].slice(0, 5);
    return `${date} ${time}`;
  }
  return clean.slice(0, 16);
}

function formatIntervalDisplay(
  isoString: string,
  defaultDate = "2026-08-30",
): string {
  if (!isoString) return `${defaultDate} 00:00 – 00:15`;
  try {
    const clean = isoString
      .replace("T", " ")
      .replace(/\+.*$/, "")
      .replace(/Z$/, "")
      .trim();
    const parts = clean.split(" ");
    const datePart =
      parts.length > 1 && parts[0].includes("-") ? parts[0] : defaultDate;
    const timePart = (parts.length > 1 ? parts[1] : parts[0] || "00:00").slice(
      0,
      5,
    );

    const [hStr, mStr] = timePart.split(":");
    const h = parseInt(hStr || "0", 10);
    const m = parseInt(mStr || "0", 10);

    let nextM = m + 15;
    let nextH = h;
    if (nextM >= 60) {
      nextM = 0;
      nextH = (nextH + 1) % 24;
    }
    const nextTimeStr = `${String(nextH).padStart(2, "0")}:${String(nextM).padStart(2, "0")}`;

    return `${datePart} ${timePart} – ${nextTimeStr}`;
  } catch {
    return isoString.slice(0, 16);
  }
}

function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`reference-panel smart-card ${className}`}>
      {children}
    </section>
  );
}
function Heading({
  icon: Icon,
  eyebrow,
  title,
  action,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="smart-heading">
      <div className="smart-heading-title">
        <span className="smart-heading-icon">
          <Icon className="size-4" />
        </span>
        <div>
          <p>{eyebrow}</p>
          <h2>{title}</h2>
        </div>
      </div>
      {action}
    </div>
  );
}
function StatusBadge({ kind, label }: { kind: StatusKind; label: string }) {
  return (
    <span className={`smart-status-badge ${kind}`}>
      <span className="status-dot" />
      {label}
    </span>
  );
}
function MiniStat({
  icon: Icon,
  label,
  value,
  unit,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    <div className="smart-mini-stat">
      <Icon className="size-3.5" />
      <div>
        <p>{label}</p>
        <strong>
          {value}
          <small>{unit}</small>
        </strong>
      </div>
    </div>
  );
}

function downloadReport(
  loadProfile: LoadProfilePoint[],
  session: ChargingSession | undefined,
  format: "csv" | "pdf",
) {
  const date = new Date().toISOString().slice(0, 10);
  const filename = `voltida-smart-charging-${date}.${format}`;
  const totalKwh = loadProfile.reduce((sum, item) => sum + item.energyKwh, 0);
  const geaKwh = loadProfile.reduce((sum, item) => sum + item.geaKwh, 0);
  const totalCost = loadProfile.reduce((sum, item) => sum + item.costEur, 0);
  const content =
    format === "csv"
      ? [
          "Interval,Total_kWh,GEA_kWh,Grid_kWh,Cost_EUR",
          ...loadProfile.map(
            (point) =>
              `${point.intervalStart},${point.energyKwh.toFixed(2)},${point.geaKwh.toFixed(2)},${point.gridKwh.toFixed(2)},${point.costEur.toFixed(2)}`,
          ),
        ].join("\n")
      : `VOLTIDA SMART CHARGING REPORT\nGenerated: ${new Date().toISOString()}\nSite: Wohnhaus Klagenfurt\nSession ID: ${session?.id ?? "Historic Ledger"}\n\nSummary:\nTotal Energy: ${totalKwh.toFixed(2)} kWh\nGEA Share: ${geaKwh.toFixed(2)} kWh (${Math.round((geaKwh / (totalKwh || 1)) * 100)}%)\nTotal Cost: EUR ${totalCost.toFixed(2)}\n\n15-Minute Load Profile Intervals:\n${loadProfile.map((point) => `${point.intervalStart} -> ${point.energyKwh.toFixed(2)} kWh (GEA: ${point.geaKwh.toFixed(2)} kWh, Grid: ${point.gridKwh.toFixed(2)} kWh, EUR ${point.costEur.toFixed(2)})`).join("\n")}`;
  const blob = new Blob([content], {
    type:
      format === "csv"
        ? "text/csv;charset=utf-8;"
        : "text/plain;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function PlannerDateTimePicker({
  value,
  onChange,
  onClose,
  language,
}: {
  value: string;
  onChange: (nextValue: string) => void;
  onClose: () => void;
  language: "en" | "de";
}) {
  const [selectedDate, setSelectedDate] = useState(() => {
    return value && value.includes("T")
      ? value.slice(0, 10)
      : new Date().toISOString().slice(0, 10);
  });
  const [selectedTime, setSelectedTime] = useState(() => {
    return value && value.includes("T") ? value.slice(11, 16) : "07:00";
  });

  const handleApply = () => {
    const combined = `${selectedDate}T${selectedTime}`;
    onChange(combined);
    onClose();
  };

  const handlePreset = (daysOffset: number, time: string) => {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    const dateStr = d.toISOString().slice(0, 10);
    setSelectedDate(dateStr);
    setSelectedTime(time);
  };

  return (
    <div
      className="planner-picker-popover"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="planner-picker-header">
        <div>
          <span className="planner-picker-kicker">
            {language === "de"
              ? "Abfahrtszeitpunkt wählen"
              : "Select Departure Time"}
          </span>
          <strong className="planner-picker-title">
            {selectedDate} · {selectedTime}
          </strong>
        </div>
        <button
          type="button"
          className="planner-picker-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="planner-picker-body">
        <div className="planner-picker-row">
          <label>
            <span>{language === "de" ? "Datum" : "Date"}</span>
            <input
              type="date"
              className="planner-picker-input"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </label>

          <label>
            <span>{language === "de" ? "Uhrzeit" : "Time"}</span>
            <input
              type="time"
              className="planner-picker-input"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
            />
          </label>
        </div>

        <div className="planner-picker-presets">
          <button
            type="button"
            className="planner-preset-chip"
            onClick={() => handlePreset(1, "07:00")}
          >
            {language === "de" ? "Morgen 07:00" : "Tomorrow 07:00"}
          </button>
          <button
            type="button"
            className="planner-preset-chip"
            onClick={() => handlePreset(1, "08:00")}
          >
            {language === "de" ? "Morgen 08:00" : "Tomorrow 08:00"}
          </button>
          <button
            type="button"
            className="planner-preset-chip"
            onClick={() => handlePreset(0, "18:00")}
          >
            {language === "de" ? "Heute 18:00" : "Today 18:00"}
          </button>
        </div>
      </div>

      <div className="planner-picker-footer">
        <button
          type="button"
          className="reference-outline-button small"
          onClick={onClose}
        >
          {language === "de" ? "Abbrechen" : "Cancel"}
        </button>
        <button
          type="button"
          className="reference-lime-button small planner-picker-ok"
          onClick={handleApply}
        >
          <Check className="size-3.5" />
          <b>OK</b>
        </button>
      </div>
    </div>
  );
}

export function SmartCharging({
  language,
  userId = "demo-user",
  siteId = "demo-site-klagenfurt",
  adapter = smartChargingAdapter,
  className = "",
  onSessionChange,
}: SmartChargingProps) {
  const t = copy[language];
  const [wallbox, setWallbox] = useState<Wallbox>();
  const [wallboxes, setWallboxes] = useState<Wallbox[]>([]);
  const [tariff, setTariff] = useState<Tariff>();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleId, setVehicleId] = useState("vehicle-tesla-y");
  const [telemetry, setTelemetry] = useState<ChargingTelemetry>();
  const [prices, setPrices] = useState<PricePoint[]>([]);
  const [loadProfile, setLoadProfile] = useState<LoadProfilePoint[]>([]);
  const [session, setSession] = useState<ChargingSession>();
  const [mode, setMode] = useState<ChargingMode>("SMART_ECO");
  const [target, setTarget] = useState(80);
  const [bufferCharge, setBufferCharge] = useState(30);
  const [departure, setDeparture] = useState("2026-08-29T07:00");
  const [chargingSettings, setChargingSettings] = useState<ChargingSettings>();
  const [elapsed, setElapsed] = useState(0);
  const [availability, setAvailability] = useState<WallboxAvailability>();
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilter>("all");
  const [ledgerPage, setLedgerPage] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isSessionLoading, setIsSessionLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState<
    "start" | "stop" | "switch" | null
  >(null);
  const [lastReceipt, setLastReceipt] = useState<{
    energyKwh: number;
    costEur: number;
    geaKwh: number;
    gridKwh: number;
    geaPercent: number;
    gridPercent: number;
    savingsEur: number;
    durationSeconds: number;
    completedAt: string;
  } | null>(null);
  const todayStr = useMemo(() => {
    const d = new Date();
    const realToday = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return realToday > "2026-08-30" ? realToday : "2026-08-30";
  }, []);

  const [billingViewTab, setBillingViewTab] = useState<"last" | "estimate">("last");
  const [ledgerDate, setLedgerDate] = useState(todayStr);

  const handleLedgerDateChange = (newDate: string) => {
    // Prevent selecting future dates beyond today
    const validDate = newDate > todayStr ? todayStr : newDate;
    setLedgerDate(validDate);
    setLedgerPage(0);
    adapter
      .getLoadProfile(siteId, userId, validDate)
      .then(setLoadProfile)
      .catch(() => {});
  };

  const LEDGER_PAGE_SIZE = 6;

  // Station manager state
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [linkFormType, setLinkFormType] =
    useState<ChargingStationType>("wallbox");
  const [linkFormSerial, setLinkFormSerial] = useState("");
  const [linkFormModel, setLinkFormModel] = useState("");
  const [linkFormLocation, setLinkFormLocation] = useState("");
  const [linkFormPower, setLinkFormPower] = useState(11);
  const [linkFormConnector, setLinkFormConnector] = useState("Type 2 AC");
  const [linkFormPhases, setLinkFormPhases] = useState(3);
  const [linkInProgress, setLinkInProgress] = useState(false);
  const [unlinkConfirmId, setUnlinkConfirmId] = useState<string | null>(null);
  const [stationToast, setStationToast] = useState<string | null>(null);

  // Derive maxPower from active wallbox
  const maxPower = String(wallbox?.maxPowerKw ?? 11);

  const vehicle = vehicles.find((item) => item.id === vehicleId) ?? vehicles[0];
  const isActive = Boolean(session) && session?.status === "Active";
  const isBufferCharging =
    isActive &&
    (mode === "SMART_ECO" || mode === "PURE_SOLAR") &&
    (vehicle?.batteryPercent ?? 0) < bufferCharge;
  const isBlockedByTenant = availability?.status === "occupied_by_tenant";

  useEffect(() => {
    let mounted = true;
    Promise.all([
      adapter.getWallboxes(userId),
      adapter.getTariff(),
      adapter.getVehicles(userId),
      adapter.getPricePlan(siteId),
      adapter.getLoadProfile(siteId, userId, ledgerDate),
      adapter.getChargingSettings(siteId, userId),
      adapter.getActiveSession(userId).catch(() => null),
    ])
      .then(
        ([
          loadedWallboxes,
          loadedTariff,
          loadedVehicles,
          loadedPrices,
          loadedLoadProfile,
          loadedSettings,
          loadedSession,
        ]) => {
          if (!mounted) return;
          const firstVehicle = loadedVehicles[0];
          const activeWb = loadedWallboxes[0];
          setWallboxes(loadedWallboxes);
          setWallbox(activeWb);
          setTariff(loadedTariff);
          setVehicles(loadedVehicles);
          setVehicleId(firstVehicle?.id ?? "");
          setPrices(loadedPrices);
          setLoadProfile(loadedLoadProfile);
          setChargingSettings(loadedSettings);
          setMode(loadedSettings.mode);
          setBufferCharge(loadedSettings.bufferChargePercent);
          setTarget(loadedSettings.targetPercent);
          if (loadedSession) {
            setSession(loadedSession);
          }
          if (activeWb) {
            void adapter
              .getTelemetry(activeWb.id)
              .then((t) => mounted && t && setTelemetry(t));
            void adapter
              .getWallboxAvailability(activeWb.id, userId)
              .then((a) => mounted && a && setAvailability(a));
          }
        },
      )
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, [userId, siteId, adapter]);

  useEffect(() => {
    if (!wallbox) return;
    const refresh = () => {
      adapter
        .getTelemetry(wallbox.id)
        .then(setTelemetry)
        .catch(() => undefined);
    };
    refresh();
    const timer = window.setInterval(refresh, 5000);
    return () => window.clearInterval(timer);
  }, [wallbox, isActive, adapter]);
  useEffect(() => {
    if (!isActive) return;
    const timer = window.setInterval(
      () => setElapsed((value) => value + 5),
      5000,
    );
    return () => window.clearInterval(timer);
  }, [isActive]);
  useEffect(() => {
    if (!wallbox) return;
    const poll = () =>
      adapter
        .getWallboxAvailability(wallbox.id, userId)
        .then(setAvailability)
        .catch(() => undefined);
    poll();
    const timer = window.setInterval(poll, 10_000);
    return () => window.clearInterval(timer);
  }, [wallbox, isActive, userId, adapter]);

  const live = useMemo(() => {
    const basePower = isBufferCharging
      ? Number(maxPower)
      : mode === "FAST_GRID"
        ? Number(maxPower)
        : mode === "PURE_SOLAR"
          ? 4.1
          : 7.4;
    const power = isActive ? Math.min(basePower, 11) : 0;
    const energy = isActive ? Number(((elapsed * power) / 3600).toFixed(2)) : 0;
    const pvPercent =
      mode === "FAST_GRID"
        ? 0
        : mode === "PURE_SOLAR"
          ? 100
          : Math.max(62, 74 - Math.floor(elapsed / 30));
    return {
      power,
      energy,
      pvPercent,
      gridPercent: 100 - pvPercent,
      cost: Number(
        (
          energy *
          (mode === "FAST_GRID"
            ? (tariff?.gridRateEurKwh ?? 0.319)
            : (tariff?.geaRateEurKwh ?? 0.163))
        ).toFixed(2),
      ),
    };
  }, [elapsed, isActive, isBufferCharging, maxPower, mode, tariff]);

  const currentTelemetry = telemetry ?? {
    recordedAt: new Date().toISOString(),
    currentPowerKw: live.power,
    l1Amp: isActive ? 10.8 : 0,
    l2Amp: isActive ? 10.6 : 0,
    l3Amp: isActive ? 10.7 : 0,
    pvPercent: live.pvPercent || 74,
    gridKw: isActive ? 2.4 : 0.8,
    pvKw: isActive ? 5 : 2.3,
  };
  const livePower = isActive ? live.power : currentTelemetry.currentPowerKw;
  // Check which vehicle is actively charging
  const chargingVehicle = useMemo(() => {
    if (!session || session.status !== "Active") return null;
    if (session.rfidToken) {
      const found = vehicles.find((v) => v.rfidToken === session.rfidToken);
      if (found) return found;
    }
    return vehicles[0] ?? null;
  }, [session, vehicles]);

  const isCurrentVehicleCharging = Boolean(
    session &&
    session.status === "Active" &&
    chargingVehicle &&
    vehicle &&
    chargingVehicle.id === vehicle.id,
  );

  const isOtherVehicleCharging = Boolean(
    session &&
    session.status === "Active" &&
    chargingVehicle &&
    vehicle &&
    chargingVehicle.id !== vehicle.id,
  );

  const statusKind: StatusKind =
    wallbox?.status === "Disconnected"
      ? "offline"
      : isCurrentVehicleCharging
        ? mode === "SMART_ECO" && !session?.currentPowerKw
          ? "optimizing"
          : "charging"
        : isOtherVehicleCharging
          ? "optimizing"
          : vehicle?.pluggedIn
            ? "waiting"
            : "offline";

  const statusText = isCurrentVehicleCharging
    ? `${vehicle?.name} ${t.charging} (${livePower.toFixed(1)} kW)`
    : isOtherVehicleCharging
      ? `${chargingVehicle?.name} ${t.charging} · Standby: ${vehicle?.name}`
      : statusKind === "charging"
        ? t.charging
        : statusKind === "optimizing"
          ? t.optimizing
          : statusKind === "offline"
            ? t.offline
            : t.waiting;

  const requiredEnergy = Math.max(
    0,
    ((target - (vehicle?.batteryPercent ?? 0)) / 100) * 75,
  );
  const requiredHours =
    requiredEnergy > 0
      ? Math.ceil(requiredEnergy / Math.max(1, Number(maxPower)))
      : 0;

  // Estimated cost & savings if starting charge now
  const effectiveRate =
    mode === "FAST_GRID"
      ? (tariff?.gridRateEurKwh ?? 0.319)
      : mode === "PURE_SOLAR"
        ? 0
        : (tariff?.geaRateEurKwh ?? 0.163);
  const estimatedCost = Number((requiredEnergy * effectiveRate).toFixed(2));
  const fullGridCost = Number(
    (requiredEnergy * (tariff?.gridRateEurKwh ?? 0.319)).toFixed(2),
  );
  const estimatedSavings = Math.max(
    0,
    Number((fullGridCost - estimatedCost).toFixed(2)),
  );

  const selectedHours = useMemo(() => {
    const departureHour = Number(departure.slice(11, 13)) || 7;
    const candidates = prices.filter(
      (point) =>
        point.hour >= 1 &&
        point.hour < departureHour &&
        (point.cheapest || point.priceCtKwh <= 12),
    );
    return candidates
      .sort((left, right) => left.priceCtKwh - right.priceCtKwh)
      .slice(0, requiredHours || 1)
      .map((point) => point.hour)
      .sort((left, right) => left - right);
  }, [departure, prices, requiredHours]);
  const selectedStart = selectedHours.length ? Math.min(...selectedHours) : 1;
  const selectedEnd = requiredHours
    ? selectedStart + requiredHours
    : selectedStart;

  const displayPrices = useMemo(() => {
    const seen = new Set<number>();
    const list: PricePoint[] = [];
    for (const p of prices) {
      if (!seen.has(p.hour)) {
        seen.add(p.hour);
        list.push(p);
      }
    }
    return list.sort((a, b) => a.hour - b.hour).slice(0, 24);
  }, [prices]);

  const avgSpotPrice = useMemo(() => {
    if (!displayPrices.length) return 13.4;
    return (
      displayPrices.reduce((sum, p) => sum + p.priceCtKwh, 0) /
      displayPrices.length
    );
  }, [displayPrices]);

  const handleStart = async () => {
    if (
      !wallbox ||
      !vehicle?.pluggedIn ||
      isBlockedByTenant ||
      isSessionLoading
    )
      return;
    setIsSessionLoading(true);
    setLoadingAction("start");
    try {
      const next = await adapter.startSession({
        wallboxId: wallbox.id,
        userId,
        mode,
        rfidToken: vehicle.rfidToken,
      });
      setSession(next);
      onSessionChange?.(next);
      setElapsed(0);
      setWallbox({ ...wallbox, status: "Charging" });
      setAvailability({
        wallboxId: wallbox.id,
        status: "occupied_by_you",
        ownedByCurrentUser: true,
        occupantRfidToken: vehicle.rfidToken,
      });
    } catch (err) {
      console.error("Failed to start session:", err);
    } finally {
      setIsSessionLoading(false);
      setLoadingAction(null);
    }
  };

  const handleSwitchAndCharge = async () => {
    if (
      !wallbox ||
      !vehicle?.pluggedIn ||
      isBlockedByTenant ||
      isSessionLoading
    )
      return;
    setIsSessionLoading(true);
    setLoadingAction("switch");
    try {
      if (session) {
        await adapter.completeSession(session.id, {
          energyKwh: live.energy,
          currentPowerKw: 0,
          geaSharePercent: live.pvPercent,
          totalCostEur: live.cost,
        });
      }
      const next = await adapter.startSession({
        wallboxId: wallbox.id,
        userId,
        mode,
        rfidToken: vehicle.rfidToken,
      });
      setSession(next);
      onSessionChange?.(next);
      setElapsed(0);
      setWallbox({ ...wallbox, status: "Charging" });
      setAvailability({
        wallboxId: wallbox.id,
        status: "occupied_by_you",
        ownedByCurrentUser: true,
        occupantRfidToken: vehicle.rfidToken,
      });
    } catch (err) {
      console.error("Failed to switch session:", err);
    } finally {
      setIsSessionLoading(false);
      setLoadingAction(null);
    }
  };

  const handleStop = async () => {
    if (!session || !wallbox || isSessionLoading) return;
    setIsSessionLoading(true);
    setLoadingAction("stop");
    try {
      const finalEnergy = Math.max(0.01, Number(live.energy.toFixed(2)));
      const finalCost = Math.max(0.01, Number(live.cost.toFixed(2)));
      const finalPv = live.pvPercent;
      const finalGrid = 100 - finalPv;
      const geaKwh = Number(((finalEnergy * finalPv) / 100).toFixed(2));
      const gridKwh = Number((finalEnergy - geaKwh).toFixed(2));
      const gridRate = tariff?.gridRateEurKwh ?? 0.319;
      const stdCost = finalEnergy * gridRate;
      const savings = Math.max(0, Number((stdCost - finalCost).toFixed(2)));

      const complete = await adapter.completeSession(session.id, {
        energyKwh: finalEnergy,
        currentPowerKw: 0,
        geaSharePercent: finalPv,
        totalCostEur: finalCost,
      });

      setLastReceipt({
        energyKwh: finalEnergy,
        costEur: finalCost,
        geaKwh,
        gridKwh,
        geaPercent: finalPv,
        gridPercent: finalGrid,
        savingsEur: savings,
        durationSeconds: Math.max(1, elapsed),
        completedAt: new Date().toLocaleTimeString(language === "de" ? "de-AT" : "en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
      setBillingViewTab("last");

      toast.success(
        language === "de"
          ? `Ladevorgang beendet: ${finalEnergy.toFixed(2)} kWh · €${finalCost.toFixed(2)} abgerechnet`
          : `Charging session ended: ${finalEnergy.toFixed(2)} kWh · €${finalCost.toFixed(2)} billed`,
        {
          description: language === "de"
            ? `${finalPv}% GEA-Solar (${geaKwh.toFixed(2)} kWh) · €${savings.toFixed(2)} Ersparnis vs. Netz`
            : `${finalPv}% GEA Solar (${geaKwh.toFixed(2)} kWh) · €${savings.toFixed(2)} saved vs. grid`,
        }
      );

      setSession(undefined);
      onSessionChange?.(undefined);
      setElapsed(0);
      setWallbox({ ...wallbox, status: "Ready" });
      adapter
        .getWallboxAvailability(wallbox.id, userId)
        .then(setAvailability)
        .catch(() =>
          setAvailability({
            wallboxId: wallbox.id,
            status: "available",
            ownedByCurrentUser: false,
          }),
        );
      
      // Refresh load profile ledger table immediately
      adapter
        .getLoadProfile(siteId, userId, ledgerDate)
        .then(setLoadProfile)
        .catch(() => {});
      void complete;
    } catch (err) {
      console.error("Failed to stop session:", err);
    } finally {
      setIsSessionLoading(false);
      setLoadingAction(null);
    }
  };

  // ── Station management handlers ──
  const showToast = useCallback((msg: string) => {
    setStationToast(msg);
    setTimeout(() => setStationToast(null), 3000);
  }, []);

  const handleSwitchStation = useCallback(
    (nextWallbox: Wallbox) => {
      if (isActive) return; // Don't switch while charging
      setWallbox(nextWallbox);
      setTelemetry(undefined);
      setAvailability(undefined);
      // Auto-select vehicle associated with this wallbox if available
      const matchingVehicle = vehicles.find(
        (v) =>
          v.assignedWallboxId === nextWallbox.id ||
          v.assignedWallboxName === nextWallbox.modelName,
      );
      if (matchingVehicle) {
        setVehicleId(matchingVehicle.id);
        setTarget(matchingVehicle.targetPercent);
      }
    },
    [isActive, vehicles],
  );

  const resetLinkForm = useCallback(() => {
    setLinkFormType("wallbox");
    setLinkFormSerial("");
    setLinkFormModel("");
    setLinkFormLocation("");
    setLinkFormPower(STATION_TYPE_CONFIG.wallbox.defaultPower);
    setLinkFormConnector(STATION_TYPE_CONFIG.wallbox.defaultConnector);
    setLinkFormPhases(STATION_TYPE_CONFIG.wallbox.defaultPhases);
    setIsAddFormOpen(false);
  }, []);

  const handleLinkFormTypeChange = useCallback(
    (nextType: ChargingStationType) => {
      setLinkFormType(nextType);
      const cfg = STATION_TYPE_CONFIG[nextType];
      if (cfg) {
        setLinkFormPower(cfg.defaultPower);
        setLinkFormConnector(cfg.defaultConnector);
        setLinkFormPhases(cfg.defaultPhases);
      }
    },
    [],
  );

  const handleLinkStation = async () => {
    if (!linkFormSerial.trim() || !linkFormModel.trim() || linkInProgress)
      return;
    setLinkInProgress(true);
    try {
      const newStation = await adapter.saveWallbox({
        id: crypto.randomUUID(),
        userId,
        serialNumber: linkFormSerial.trim(),
        modelName: linkFormModel.trim(),
        maxPowerKw: linkFormPower,
        status: "Ready",
        location: linkFormLocation.trim() || undefined,
        stationType: linkFormType,
        connectorType: linkFormConnector,
        phases: linkFormPhases,
      });
      setWallboxes((prev) => [...prev, newStation]);
      if (!wallbox) setWallbox(newStation);
      resetLinkForm();
      showToast(t.linkSuccess);
    } catch {
      // Adapter already has fallback
    } finally {
      setLinkInProgress(false);
    }
  };

  const handleUnlinkStation = async (stationId: string) => {
    if (isActive && wallbox?.id === stationId) {
      showToast(t.cannotUnlinkActive);
      setUnlinkConfirmId(null);
      return;
    }
    try {
      await adapter.deleteWallbox(stationId);
      setWallboxes((prev) => {
        const next = prev.filter((w) => w.id !== stationId);
        if (wallbox?.id === stationId) {
          setWallbox(next[0]);
        }
        return next;
      });
      setUnlinkConfirmId(null);
      showToast(t.unlinkSuccess);
    } catch {
      // Adapter already has fallback
    }
  };

  const handleSaveChargingSettings = async (
    patch: Partial<ChargingSettings>,
  ) => {
    const next: ChargingSettings = {
      id: chargingSettings?.id ?? crypto.randomUUID(),
      siteId,
      userId,
      ...chargingSettings,
      mode,
      bufferChargePercent: bufferCharge,
      departureAt: departure,
      targetPercent: target,
      ...patch,
    };
    const savedSettings = await adapter.saveChargingSettings(next);
    setChargingSettings(savedSettings);
    setMode(savedSettings.mode);
    setBufferCharge(savedSettings.bufferChargePercent);
    setDeparture(savedSettings.departureAt);
    setTarget(savedSettings.targetPercent);
  };
  const handleVehicleChange = (nextVehicleId: string) => {
    const nextVehicle = vehicles.find((item) => item.id === nextVehicleId);
    setVehicleId(nextVehicleId);
    setTarget(nextVehicle?.targetPercent ?? target);
    if (nextVehicle?.assignedWallboxId && !isActive) {
      const matchingWb = wallboxes.find(
        (w) =>
          w.id === nextVehicle.assignedWallboxId ||
          w.modelName === nextVehicle.assignedWallboxName,
      );
      if (matchingWb && matchingWb.id !== wallbox?.id) {
        setWallbox(matchingWb);
        setTelemetry(undefined);
        setAvailability(undefined);
      }
    }
  };
  const updateVehicle = (
    field: "batteryPercent" | "targetPercent",
    value: number,
  ) => {
    if (!vehicle) return;
    setVehicles((items) =>
      items.map((item) =>
        item.id === vehicle.id ? { ...item, [field]: value } : item,
      ),
    );
    void adapter.updateVehicle(vehicle.id, {
      batteryPercent:
        field === "batteryPercent" ? value : vehicle.batteryPercent,
      targetPercent: field === "targetPercent" ? value : vehicle.targetPercent,
    });
  };

  const filteredLoadProfile = useMemo(() => {
    const getTime = (str: string) => {
      const clean = str.replace("T", " ").trim();
      const parts = clean.split(" ");
      return (parts.length > 1 ? parts[1] : parts[0] || "00:00").slice(0, 5);
    };

    if (ledgerFilter === "solar") {
      return loadProfile.filter((row) => {
        const time = getTime(row.intervalStart);
        return time >= "09:30" && time <= "15:30";
      });
    }
    if (ledgerFilter === "overnight") {
      return loadProfile.filter((row) => {
        const time = getTime(row.intervalStart);
        return (
          (time >= "00:00" && time <= "06:00") ||
          (time >= "22:00" && time <= "23:59")
        );
      });
    }
    if (ledgerFilter === "afternoon") {
      return loadProfile.filter((row) => {
        const time = getTime(row.intervalStart);
        return time >= "15:30" && time <= "20:00";
      });
    }
    return loadProfile;
  }, [ledgerFilter, loadProfile]);

  const totalLedgerPages = Math.max(
    1,
    Math.ceil(filteredLoadProfile.length / LEDGER_PAGE_SIZE),
  );
  const currentLedgerPage = Math.min(ledgerPage, totalLedgerPages - 1);
  const pagedLoadProfile = useMemo(() => {
    const start = currentLedgerPage * LEDGER_PAGE_SIZE;
    return filteredLoadProfile.slice(start, start + LEDGER_PAGE_SIZE);
  }, [currentLedgerPage, filteredLoadProfile]);

  // Dynamically compute ledger stats for the currently selected filter view
  const ledgerStats = useMemo(() => {
    const totalKwh = filteredLoadProfile.reduce(
      (sum, r) => sum + r.energyKwh,
      0,
    );
    const geaKwh = filteredLoadProfile.reduce((sum, r) => sum + r.geaKwh, 0);
    const gridKwh = filteredLoadProfile.reduce((sum, r) => sum + r.gridKwh, 0);
    const totalCostEur = filteredLoadProfile.reduce(
      (sum, r) => sum + r.costEur,
      0,
    );
    const geaPercent = totalKwh > 0 ? Math.round((geaKwh / totalKwh) * 100) : 0;
    const gridPercent = 100 - geaPercent;
    // Savings compared to full grid tariff
    const fullGridCost = totalKwh * (tariff?.gridRateEurKwh ?? 0.319);
    const savedEur = Math.max(0, fullGridCost - totalCostEur);
    const avgRateCt =
      totalKwh > 0 ? ((totalCostEur / totalKwh) * 100).toFixed(1) : "16.3";
    return {
      totalKwh,
      geaKwh,
      gridKwh,
      totalCostEur,
      geaPercent,
      gridPercent,
      savedEur,
      avgRateCt,
    };
  }, [filteredLoadProfile, tariff]);

  const handleFilterChange = (nextFilter: LedgerFilter) => {
    setLedgerFilter(nextFilter);
    setLedgerPage(0);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    // Swiped left → next page
    if (diff > 50 && currentLedgerPage < totalLedgerPages - 1) {
      setLedgerPage((p) => p + 1);
    }
    // Swiped right → prev page
    else if (diff < -50 && currentLedgerPage > 0) {
      setLedgerPage((p) => p - 1);
    }
    setTouchStart(null);
  };

  const estimatedFreeIn = useMemo(() => {
    if (!availability?.estimatedFreeAt) return null;
    const diffMs =
      new Date(availability.estimatedFreeAt).getTime() - Date.now();
    const diffMin = Math.max(1, Math.round(diffMs / 60_000));
    return diffMin < 60 ? `~${diffMin} min` : `~${Math.round(diffMin / 60)} h`;
  }, [availability?.estimatedFreeAt]);

  return (
    <div className={`smart-page ${className}`.trim()} id="smart-charging">
      {/* ── Standard Voltida Section Header Card ── */}
      <section className="reference-panel smart-header-card">
        <div className="reference-section-title">
          <div className="flex items-center gap-2">
            <Zap className="size-4 text-[var(--ref-text)]" />
            <span>{t.title}</span>
          </div>
          <div className="smart-header-actions-group">
            <span
              className={`reference-lime-button small smart-status-pill ${statusKind}`}
            >
              <span className="status-dot" />
              {statusText}
            </span>
          </div>
        </div>
        <div className="smart-header-body">
          <div
            className={`smart-availability-banner ${
              availability?.status === "occupied_by_you"
                ? "avail-yours"
                : availability?.status === "occupied_by_tenant"
                  ? "avail-blocked"
                  : "avail-free"
            }`}
          >
            <span className="avail-icon">
              {availability?.status === "occupied_by_you" ? (
                <Power className="size-4" />
              ) : availability?.status === "occupied_by_tenant" ? (
                <CircleStop className="size-4" />
              ) : (
                <PlugZap className="size-4" />
              )}
            </span>
            <div className="avail-body">
              {availability?.status === "occupied_by_you" ? (
                <>
                  <strong>
                    {wallbox
                      ? `${wallbox.modelName}: `
                      : "go-e Charger Gemini: "}
                    {language === "de"
                      ? "Ladevorgang aktiv"
                      : "Your session is active"}
                  </strong>
                  <span>
                    {wallbox?.location
                      ? `${wallbox.location} · `
                      : "Wohnhaus Klagenfurt · "}
                    {language === "de"
                      ? "Ladestation wird von Ihnen genutzt"
                      : "Wallbox in use by you"}
                    {availability.occupantRfidToken
                      ? ` · RFID ${availability.occupantRfidToken}`
                      : ""}
                    {availability.sessionEnergyKwh != null
                      ? ` · ${availability.sessionEnergyKwh.toFixed(2)} kWh`
                      : ""}
                  </span>
                </>
              ) : availability?.status === "occupied_by_tenant" ? (
                <>
                  <strong>
                    {wallbox
                      ? `${wallbox.modelName}: `
                      : "go-e Charger Gemini: "}
                    {language === "de"
                      ? "Ladestation belegt"
                      : "Wallbox Occupied"}
                  </strong>
                  <span>
                    {wallbox?.location
                      ? `${wallbox.location} · `
                      : "Wohnhaus Klagenfurt · "}
                    {availability.occupantLabel ??
                      (language === "de"
                        ? "Anderer Bewohner"
                        : "Another tenant")}{" "}
                    {language === "de"
                      ? "lädt derzeit"
                      : "is currently charging"}
                    {estimatedFreeIn ? ` · frei in ${estimatedFreeIn}` : ""}
                  </span>
                </>
              ) : (
                <>
                  <strong>
                    {wallbox
                      ? `${wallbox.modelName}: `
                      : "go-e Charger Gemini: "}
                    {language === "de"
                      ? "Ladestation betriebsbereit"
                      : "Wallbox Available"}
                  </strong>
                  <span>
                    {wallbox?.location
                      ? `${wallbox.location} · `
                      : "Wohnhaus Klagenfurt - Stellplatz Top 04 · "}
                    {wallbox
                      ? `${wallbox.maxPowerKw} kW (${wallbox.connectorType ?? "Type 2 AC"}) · `
                      : "11 kW (Type 2 AC) · "}
                    {language === "de"
                      ? "Keine aktive Sitzung · bereit zum Laden"
                      : "No active session · ready for charging"}
                  </span>
                </>
              )}
            </div>
            <span
              className={`avail-dot ${
                availability?.status === "occupied_by_you"
                  ? "dot-lime"
                  : availability?.status === "occupied_by_tenant"
                    ? "dot-red"
                    : "dot-green"
              }`}
            />
          </div>
        </div>
      </section>

      <Panel
        className={`smart-telemetry-panel ${statusKind === "charging" ? "is-live" : ""}`}
      >
        <div className="smart-telemetry-top">
          <div className="smart-telemetry-status-block">
            <p className="smart-overline">
              <Activity className="size-3.5" />
              {t.live} ·{" "}
              {new Date(currentTelemetry.recordedAt).toLocaleTimeString(
                language === "de" ? "de-AT" : "en-GB",
                { hour: "2-digit", minute: "2-digit" },
              )}
            </p>
            <h2>{statusText}</h2>

            <div className="smart-connected-chips-row">
              <div className="smart-entity-chip">
                <Zap className="size-3.5 text-[var(--ref-text)] shrink-0" />
                <span className="smart-chip-label">
                  {language === "de" ? "Wallbox:" : "Wallbox:"}
                </span>
                <strong className="smart-chip-value">
                  {wallbox?.modelName ?? "go-e Charger Gemini"} (
                  {wallbox?.maxPowerKw ?? 11} kW)
                </strong>
              </div>

              <div className="smart-entity-chip">
                <CarFront className="size-3.5 text-[var(--ref-text)] shrink-0" />
                <span className="smart-chip-label">
                  {language === "de" ? "Fahrzeug:" : "Vehicle:"}
                </span>
                <strong className="smart-chip-value">
                  {vehicle
                    ? `${vehicle.name} (${vehicle.model})`
                    : t.noVehicleConnected}
                </strong>
              </div>

              {vehicle && (
                <span
                  className={`smart-plug-pill ${vehicle.pluggedIn ? "plugged" : "unplugged"}`}
                >
                  <span className="status-dot" />
                  {vehicle.pluggedIn
                    ? `${t.plugged} · ${vehicle.batteryPercent}% SoC`
                    : t.unplugged}
                </span>
              )}
            </div>
          </div>

          <div className="smart-switch-wrapper">
            <button
              type="button"
              role="switch"
              aria-checked={isCurrentVehicleCharging}
              className={`smart-toggle-switch ${isCurrentVehicleCharging ? "is-active" : isOtherVehicleCharging ? "is-other-charging" : "is-inactive"} ${isBlockedByTenant ? "is-blocked" : ""} ${isSessionLoading ? "is-loading" : ""}`}
              onClick={
                isCurrentVehicleCharging
                  ? handleStop
                  : isOtherVehicleCharging
                    ? handleSwitchAndCharge
                    : handleStart
              }
              disabled={
                isSessionLoading ||
                !wallbox ||
                !vehicle?.pluggedIn ||
                isBlockedByTenant
              }
              title={
                isSessionLoading
                  ? language === "de"
                    ? "Wird synchronisiert…"
                    : "Connecting wallbox…"
                  : isBlockedByTenant
                    ? `Wallbox occupied by ${availability?.occupantLabel ?? "another tenant"}${estimatedFreeIn ? ` · free in ${estimatedFreeIn}` : ""}`
                    : isOtherVehicleCharging
                      ? `Wallbox charging ${chargingVehicle?.name} · Click to switch and charge ${vehicle?.name}`
                      : !vehicle?.pluggedIn
                        ? t.pluggedWarning
                        : isCurrentVehicleCharging
                          ? t.stop
                          : t.charge
              }
            >
              <div className="smart-switch-labels">
                <span className="smart-switch-state">
                  {isSessionLoading
                    ? loadingAction === "stop"
                      ? language === "de"
                        ? "STOPPT…"
                        : "STOPPING…"
                      : language === "de"
                        ? "STARTET…"
                        : "STARTING…"
                    : isBlockedByTenant
                      ? "BUSY"
                      : isCurrentVehicleCharging
                        ? t.switchOn
                        : isOtherVehicleCharging
                          ? "SWITCH"
                          : t.switchOff}
                </span>
                <span className="smart-switch-action">
                  {isSessionLoading
                    ? loadingAction === "stop"
                      ? t.stopping
                      : loadingAction === "switch"
                        ? t.switching
                        : t.starting
                    : isBlockedByTenant
                      ? `Free in ${estimatedFreeIn ?? "…"}`
                      : isCurrentVehicleCharging
                        ? t.stop
                        : isOtherVehicleCharging
                          ? `Charge ${vehicle?.name?.split(" ")[0] ?? "vehicle"}`
                          : t.charge}
                </span>
              </div>
              <div className="smart-switch-track">
                <span className="smart-switch-thumb">
                  {isSessionLoading ? (
                    <Loader2 className="size-4 animate-spin text-[var(--ref-lime)]" />
                  ) : isBlockedByTenant ? (
                    <CircleStop className="size-4" />
                  ) : isCurrentVehicleCharging ? (
                    <Power className="size-4" />
                  ) : isOtherVehicleCharging ? (
                    <Zap className="size-4 text-[var(--ref-lime)]" />
                  ) : (
                    <PowerOff className="size-4" />
                  )}
                </span>
              </div>
            </button>
          </div>
        </div>

        <div className="smart-telemetry-grid">
          {/* Power Draw Readout */}
          <div className="smart-power-readout">
            <div className="smart-readout-header">
              <span>{t.draw}</span>
              <span
                className={`smart-readout-tag ${isActive ? "active" : "standby"}`}
              >
                {isActive ? "LIVE" : "STANDBY"}
              </span>
            </div>
            <strong>
              {livePower.toFixed(1)}
              <small>kW</small>
            </strong>
            <div className="smart-power-line">
              <span
                style={{
                  width: `${Math.min(100, (livePower / Math.max(1, Number(maxPower))) * 100)}%`,
                }}
              />
            </div>
            <div className="smart-power-meta">
              <p>
                {t.data} ·{" "}
                {currentTelemetry.recordedAt ? "5 sec refresh" : t.noData}
              </p>
              <span>Max {maxPower} kW</span>
            </div>
          </div>

          {/* Simplified & Clean Roof / PV vs Grid breakdown */}
          <div className="smart-source-card">
            <div className="smart-source-card-head">
              <p className="smart-section-label">
                <Sun className="size-3.5" />
                {t.sourceMix}
              </p>
              <span className="smart-pv-pct-pill">
                {currentTelemetry.pvPercent}% {t.roof}
              </span>
            </div>

            <div className="smart-source-split-bar">
              <div
                className="smart-split-pv"
                style={{ width: `${currentTelemetry.pvPercent}%` }}
                title={`Solar: ${currentTelemetry.pvPercent}%`}
              />
              <div
                className="smart-split-grid"
                style={{ width: `${100 - currentTelemetry.pvPercent}%` }}
                title={`Grid: ${100 - currentTelemetry.pvPercent}%`}
              />
            </div>

            <div className="smart-source-details-grid">
              <div className="smart-source-item pv">
                <div className="smart-source-item-top">
                  <span className="smart-source-dot pv-dot" />
                  <span>{t.roof}</span>
                </div>
                <strong>
                  {currentTelemetry.pvKw.toFixed(1)} <small>kW</small>
                </strong>
                <small>
                  {currentTelemetry.pvPercent}% {t.cleanSolar}
                </small>
              </div>

              <div className="smart-source-item grid">
                <div className="smart-source-item-top">
                  <span className="smart-source-dot grid-dot" />
                  <span>{t.grid}</span>
                </div>
                <strong>
                  {currentTelemetry.gridKw.toFixed(1)} <small>kW</small>
                </strong>
                <small>
                  {100 - currentTelemetry.pvPercent}% {t.utilityGrid}
                </small>
              </div>
            </div>
          </div>

          {/* Live Grid & GEA Consumption & Billing or Estimated if Not Charging */}
          <div className="smart-billing-card">
            <div className="smart-billing-card-head">
              <p className="smart-section-label">
                <ReceiptText className="size-3.5" />
                {isActive
                  ? t.liveBilling
                  : lastReceipt && billingViewTab === "last"
                    ? (language === "de" ? "Letzte Abrechnung" : "Last Session Bill")
                    : t.estBilling}
              </p>
              {isActive ? (
                <span className="smart-billing-mode-badge active">
                  {`${modeLabels[mode]} active`}
                </span>
              ) : lastReceipt ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className={`px-1.5 py-0.5 text-[9px] font-bold uppercase transition-all rounded-none cursor-pointer ${billingViewTab === "last" ? "bg-[var(--ref-lime)] text-[var(--ref-text)] font-extrabold" : "text-[var(--ref-muted)] hover:text-[var(--ref-text)]"}`}
                    onClick={() => setBillingViewTab("last")}
                  >
                    {language === "de" ? "Letzte Sitzung" : "Last Session"}
                  </button>
                  <button
                    type="button"
                    className={`px-1.5 py-0.5 text-[9px] font-bold uppercase transition-all rounded-none cursor-pointer ${billingViewTab === "estimate" ? "bg-[var(--ref-lime)] text-[var(--ref-text)] font-extrabold" : "text-[var(--ref-muted)] hover:text-[var(--ref-text)]"}`}
                    onClick={() => setBillingViewTab("estimate")}
                  >
                    {language === "de" ? "Nächste Ladung" : "Next Est."}
                  </button>
                </div>
              ) : (
                <span className="smart-billing-mode-badge">
                  If charge now
                </span>
              )}
            </div>

            {isActive ? (
              <div className="smart-billing-content">
                <div className="smart-billing-primary">
                  <div>
                    <span className="smart-billing-sub">{t.sessionEnergy}</span>
                    <strong>
                      {live.energy.toFixed(2)} <small>kWh</small>
                    </strong>
                  </div>
                  <div className="smart-billing-cost">
                    <span className="smart-billing-sub">{t.cost}</span>
                    <strong className="cost-val">
                      €{live.cost.toFixed(2)}
                    </strong>
                  </div>
                </div>
                <div className="smart-billing-stats-row">
                  <div>
                    <span>GEA (Solar):</span>
                    <b>
                      {(live.energy * (live.pvPercent / 100)).toFixed(2)} kWh ·
                      €{((tariff?.geaRateEurKwh ?? 0.163) * 100).toFixed(1)}ct
                    </b>
                  </div>
                  <div>
                    <span>Grid:</span>
                    <b>
                      {(live.energy * (live.gridPercent / 100)).toFixed(2)} kWh
                      · €{((tariff?.gridRateEurKwh ?? 0.319) * 100).toFixed(1)}
                      ct
                    </b>
                  </div>
                </div>
              </div>
            ) : lastReceipt && billingViewTab === "last" ? (
              <div className="smart-billing-content">
                <div className="smart-billing-primary">
                  <div>
                    <span className="smart-billing-sub">
                      {language === "de" ? `Abgerechnet (${lastReceipt.completedAt})` : `Billed (${lastReceipt.completedAt})`}
                    </span>
                    <strong>
                      {lastReceipt.energyKwh.toFixed(2)} <small>kWh</small>
                    </strong>
                  </div>
                  <div className="smart-billing-cost">
                    <span className="smart-billing-sub">
                      {language === "de" ? "Sitzungskosten" : "Session Cost"}
                    </span>
                    <strong className="cost-val">
                      €{lastReceipt.costEur.toFixed(2)}
                    </strong>
                  </div>
                </div>
                <div className="smart-billing-stats-row">
                  <div>
                    <span>{language === "de" ? "GEA-Solar:" : "GEA Solar:"}</span>
                    <b>
                      {lastReceipt.geaKwh.toFixed(2)} kWh ({lastReceipt.geaPercent}%)
                    </b>
                  </div>
                  <div>
                    <span>{language === "de" ? "Ersparnis:" : "Saved vs Grid:"}</span>
                    <b className="save-accent">
                      €{lastReceipt.savingsEur.toFixed(2)} {language === "de" ? "gespart" : "saved"}
                    </b>
                  </div>
                </div>
              </div>
            ) : (
              <div className="smart-billing-content">
                <div className="smart-billing-primary">
                  <div>
                    <span className="smart-billing-sub">{t.estNeeded}</span>
                    <strong>
                      {requiredEnergy.toFixed(1)} <small>kWh</small>
                    </strong>
                  </div>
                  <div className="smart-billing-cost">
                    <span className="smart-billing-sub">
                      {t.estCostToTarget}
                    </span>
                    <strong className="cost-val">
                      €{estimatedCost.toFixed(2)}
                    </strong>
                  </div>
                </div>
                <div className="smart-billing-stats-row">
                  <div>
                    <span>{t.geaTariff}:</span>
                    <b>
                      €{((tariff?.geaRateEurKwh ?? 0.163) * 100).toFixed(1)}
                      ct/kWh
                    </b>
                  </div>
                  <div>
                    <span>{t.estSaving}:</span>
                    <b className="save-accent">
                      €{estimatedSavings.toFixed(2)} {t.savingVsGrid}
                    </b>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Panel>

      <div className="smart-dashboard-grid">
        <Panel>
          <Heading
            icon={CarFront}
            eyebrow={t.vehicle}
            title={vehicle?.name ?? t.noData}
            action={
              <select
                className="smart-select"
                value={vehicle?.id ?? ""}
                onChange={(event) => handleVehicleChange(event.target.value)}
              >
                {vehicles.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            }
          />
          <div className="smart-vehicle-summary">
            <div className="smart-vehicle-mark">
              <CarFront className="size-7" />
            </div>
            <div className="smart-vehicle-info">
              <strong>{vehicle?.model ?? "Awaiting vehicle profile"}</strong>
              <span
                className={
                  isCurrentVehicleCharging
                    ? "good"
                    : vehicle?.pluggedIn
                      ? "good"
                      : "muted"
                }
              >
                <span
                  className={`status-dot ${isCurrentVehicleCharging ? "charging-pulse" : ""}`}
                />
                {isCurrentVehicleCharging
                  ? `${t.charging} (${livePower.toFixed(1)} kW)`
                  : isOtherVehicleCharging
                    ? `${t.plugged} · Standby`
                    : vehicle?.pluggedIn
                      ? t.plugged
                      : t.unplugged}
              </span>
            </div>
            <div className="smart-vehicle-specs-tag">
              <span>
                75 kWh · {wallbox?.connectorType ?? "Type 2 AC"} ·{" "}
                {wallbox?.maxPowerKw ?? 11} kW ({wallbox?.phases ?? 3}P)
              </span>
            </div>
            <div className="smart-vehicle-station-link-badge">
              <PlugZap className="size-3" />
              <span>
                {vehicle?.assignedWallboxName || wallbox?.modelName
                  ? `${t.linkedTo}: ${vehicle?.assignedWallboxName || wallbox?.modelName}`
                  : t.wallboxType}
              </span>
            </div>
            <div
              className={`smart-vehicle-rfid-tag ${vehicle?.rfidToken ? "rfid-registered" : "rfid-missing"}`}
            >
              <KeyRound className="size-3" />
              <span>{vehicle?.rfidToken ?? "No RFID registered"}</span>
            </div>
          </div>

          <div className="smart-soc-grid">
            <label>
              <span>
                {t.current}
                <b>{vehicle?.batteryPercent ?? 0}%</b>
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={vehicle?.batteryPercent ?? 0}
                onChange={(event) =>
                  updateVehicle("batteryPercent", Number(event.target.value))
                }
              />
            </label>
            <label>
              <span>
                {t.target}
                <b>{vehicle?.targetPercent ?? target}%</b>
              </span>
              <input
                type="range"
                min="50"
                max="100"
                step="5"
                value={vehicle?.targetPercent ?? target}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  setTarget(value);
                  updateVehicle("targetPercent", value);
                  void handleSaveChargingSettings({ targetPercent: value });
                }}
              />
            </label>
          </div>

          <div className="smart-vehicle-quick-metrics">
            <div className="smart-quick-metric-card">
              <span>{t.required}</span>
              <strong>
                {requiredEnergy.toFixed(1)} <small>kWh</small>
              </strong>
              <small>to reach {target}% SoC</small>
            </div>
            <div className="smart-quick-metric-card">
              <span>Est. Charge Time</span>
              <strong>
                ~{requiredHours} <small>hours</small>
              </strong>
              <small>at max {maxPower} kW</small>
            </div>
          </div>

          <div className="smart-vehicle-foot">
            <span>Battery Status</span>
            <b>
              {isActive
                ? "Actively charging"
                : vehicle?.pluggedIn
                  ? "Connected & ready for next session"
                  : "Unplugged · connect cable to charge"}
            </b>
          </div>
        </Panel>

        <Panel>
          <Heading icon={Sparkles} eyebrow={t.mode} title={t.mode} />
          <div className="smart-mode-list">
            {(["FAST_GRID", "PURE_SOLAR", "SMART_ECO"] as ChargingMode[]).map(
              (item) => (
                <button
                  type="button"
                  key={item}
                  className={`smart-mode-option ${mode === item ? "selected" : ""}`}
                  onClick={() => {
                    setMode(item);
                    void handleSaveChargingSettings({ mode: item });
                  }}
                >
                  <span className="smart-mode-icon">
                    {item === "FAST_GRID" ? (
                      <Zap className="size-4" />
                    ) : item === "PURE_SOLAR" ? (
                      <Sun className="size-4" />
                    ) : (
                      <Sparkles className="size-4" />
                    )}
                  </span>
                  <span>
                    <strong>{t[modeLabels[item]]}</strong>
                    <small>
                      {item === "FAST_GRID"
                        ? t.fastDetail
                        : item === "PURE_SOLAR"
                          ? t.solarDetail
                          : t.smartDetail}
                    </small>
                  </span>
                  <b>
                    {item === "FAST_GRID"
                      ? `${Math.floor((tariff?.gridRateEurKwh ?? 0.319) * 100)}.9 ct`
                      : item === "PURE_SOLAR"
                        ? "0 ct"
                        : `${Math.floor((tariff?.geaRateEurKwh ?? 0.163) * 100)}.3 ct`}
                  </b>
                </button>
              ),
            )}
          </div>

          <div
            className={`smart-buffer-control ${mode === "FAST_GRID" ? "disabled" : ""}`}
          >
            <div>
              <strong>{t.buffer}</strong>
              <small>
                {t.bufferCopy} <b>{bufferCharge}%</b> SoC. {t.bufferDetail}
              </small>
            </div>
            <div className="smart-buffer-input">
              <input
                type="number"
                min="0"
                max="100"
                step="5"
                value={bufferCharge}
                disabled={mode === "FAST_GRID"}
                onChange={(event) => {
                  const value = Math.max(
                    0,
                    Math.min(100, Number(event.target.value) || 0),
                  );
                  setBufferCharge(value);
                  void handleSaveChargingSettings({
                    bufferChargePercent: value,
                  });
                }}
              />
              <span>% SoC</span>
            </div>
          </div>

          <p className="smart-footnote">
            <CircleHelp className="size-3.5" />
            {isBufferCharging
              ? `${t.buffer} active · immediate grid charge until ${bufferCharge}%`
              : mode === "PURE_SOLAR"
                ? "3-phase threshold: 4.1 kW PV surplus"
                : mode === "FAST_GRID"
                  ? "Grid price bypassed for immediate charging"
                  : "EPEX Spot schedule is recalculated each afternoon"}
          </p>
        </Panel>
      </div>

      {/* ── Station Manager Panel (Positioned below Optimization Strategy & Active Vehicle) ── */}
      <Panel className="smart-station-panel">
        <div
          className="smart-heading"
          style={{ marginBottom: isManagerOpen ? 18 : 0 }}
        >
          <div className="smart-heading-title">
            <span className="smart-heading-icon">
              {wallbox?.stationType === "public_ac" ? (
                <Zap className="size-4" />
              ) : (
                <PlugZap className="size-4" />
              )}
            </span>
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  marginBottom: 3,
                }}
              >
                <p style={{ margin: 0 }}>{t.activeStation}</p>
                <span
                  className={`smart-station-type-tag ${wallbox?.stationType ?? "wallbox"}`}
                >
                  {
                    t[
                      STATION_TYPE_CONFIG[wallbox?.stationType ?? "wallbox"]
                        ?.label ?? "wallboxType"
                    ]
                  }
                </span>
              </div>
              <h2>{wallbox?.modelName ?? t.noStations}</h2>
              {wallbox && (
                <span className="smart-station-meta-line">
                  {wallbox.serialNumber} · {wallbox.location ?? "—"} ·{" "}
                  {wallbox.maxPowerKw} kW ·{" "}
                  {wallbox.connectorType ?? "Type 2 AC"} · {wallbox.phases ?? 3}
                  P
                </span>
              )}
            </div>
          </div>
          <div className="smart-station-bar-actions">
            {wallboxes.length > 1 && (
              <div className="smart-station-select-wrapper">
                <select
                  className="smart-station-select-overlay"
                  value={wallbox?.id ?? ""}
                  onChange={(e) => {
                    const wb = wallboxes.find((w) => w.id === e.target.value);
                    if (wb) handleSwitchStation(wb);
                  }}
                  disabled={isActive}
                  title={isActive ? t.cannotUnlinkActive : undefined}
                >
                  {wallboxes.map((wb) => (
                    <option key={wb.id} value={wb.id}>
                      {wb.modelName} (
                      {
                        t[
                          STATION_TYPE_CONFIG[wb.stationType ?? "wallbox"]
                            ?.label ?? "wallboxType"
                        ]
                      }
                      )
                    </option>
                  ))}
                </select>
                <div
                  className="reference-outline-button small smart-station-select-btn"
                  title={isActive ? t.cannotUnlinkActive : undefined}
                >
                  <span>
                    {wallbox?.modelName ?? t.noStations} (
                    {
                      t[
                        STATION_TYPE_CONFIG[wallbox?.stationType ?? "wallbox"]
                          ?.label ?? "wallboxType"
                      ]
                    }
                    )
                  </span>
                  <ChevronDown className="size-3.5 smart-chevron-right" />
                </div>
              </div>
            )}
            <button
              type="button"
              className={`reference-outline-button small ${isManagerOpen ? "active" : ""}`}
              onClick={() => setIsManagerOpen((v) => !v)}
            >
              <span>{isManagerOpen ? t.hideManager : t.manageStations}</span>
              <ChevronDown
                className={`size-3.5 smart-chevron ${isManagerOpen ? "rotated" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Toast notification */}
        {stationToast && (
          <div className="smart-station-toast">
            <span className="status-dot" />
            {stationToast}
          </div>
        )}

        {/* Expanded station management tray */}
        {isManagerOpen && (
          <div className="smart-station-tray">
            {wallboxes.length === 0 ? (
              <div className="smart-station-empty">
                <PlugZap className="size-6" />
                <p>{t.noStations}</p>
                <button
                  type="button"
                  className="reference-lime-button"
                  onClick={() => setIsAddFormOpen(true)}
                >
                  <Plus className="size-3.5" />
                  {t.addFirst}
                </button>
              </div>
            ) : (
              <>
                <div className="smart-station-grid">
                  {wallboxes.map((wb) => {
                    const cfg =
                      STATION_TYPE_CONFIG[wb.stationType ?? "wallbox"] ??
                      STATION_TYPE_CONFIG.wallbox;
                    const TypeIcon = cfg.icon;
                    const isCurrentActive = wallbox?.id === wb.id;
                    const isConfirmingUnlink = unlinkConfirmId === wb.id;
                    return (
                      <div
                        key={wb.id}
                        className={`smart-station-card ${isCurrentActive ? "is-active" : ""}`}
                      >
                        <div className="smart-station-card-head">
                          <span
                            className={`smart-station-type-tag ${wb.stationType ?? "wallbox"}`}
                          >
                            <TypeIcon className="size-3" />
                            {t[cfg.label]}
                          </span>
                          <span
                            className={`smart-station-status-dot ${wb.status === "Charging" ? "charging" : wb.status === "Disconnected" ? "offline" : "ready"}`}
                          />
                        </div>
                        <strong className="smart-station-card-model">
                          {wb.modelName}
                        </strong>
                        <div className="smart-station-card-details">
                          <span>{wb.serialNumber}</span>
                          <span>{wb.location ?? "—"}</span>
                          <span>
                            {wb.maxPowerKw} kW · {wb.connectorType} ·{" "}
                            {wb.phases}P
                          </span>
                        </div>
                        <div className="smart-station-card-actions">
                          {isCurrentActive ? (
                            <span className="smart-station-active-badge">
                              <span className="status-dot" />
                              {t.activeStation}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="reference-outline-button small"
                              onClick={() => handleSwitchStation(wb)}
                              disabled={isActive}
                            >
                              <Link2 className="size-3" />
                              {t.setActive}
                            </button>
                          )}
                          {isConfirmingUnlink ? (
                            <div className="smart-station-unlink-confirm">
                              <span>{t.confirmUnlink}</span>
                              <button
                                type="button"
                                className="reference-black-button small"
                                onClick={() => handleUnlinkStation(wb.id)}
                              >
                                {t.unlinkStation}
                              </button>
                              <button
                                type="button"
                                className="reference-outline-button small"
                                onClick={() => setUnlinkConfirmId(null)}
                              >
                                {t.cancel}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="smart-station-unlink-btn"
                              onClick={() => setUnlinkConfirmId(wb.id)}
                              title={t.unlinkStation}
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Link New Station button or form */}
                {!isAddFormOpen ? (
                  <button
                    type="button"
                    className="smart-station-add-btn"
                    onClick={() => setIsAddFormOpen(true)}
                  >
                    <Plus className="size-3.5" />
                    {t.linkStation}
                  </button>
                ) : (
                  <div className="smart-station-link-form">
                    <h3>
                      <Link2 className="size-4" />
                      {t.linkStation}
                    </h3>
                    <div className="smart-station-form-grid">
                      <label>
                        <span>{t.stationType}</span>
                        <select
                          className="smart-select"
                          value={linkFormType}
                          onChange={(e) =>
                            handleLinkFormTypeChange(
                              e.target.value as ChargingStationType,
                            )
                          }
                        >
                          <option value="wallbox">{t.wallboxType}</option>
                          <option value="public_ac">{t.publicAcType}</option>
                        </select>
                      </label>
                      <label>
                        <span>{t.serialNumber}</span>
                        <input
                          type="text"
                          className="smart-input"
                          placeholder="e.g. GOE-AT-240184"
                          value={linkFormSerial}
                          onChange={(e) => setLinkFormSerial(e.target.value)}
                        />
                      </label>
                      <label>
                        <span>{t.modelLabel}</span>
                        <input
                          type="text"
                          className="smart-input"
                          placeholder="e.g. go-e Charger Gemini"
                          value={linkFormModel}
                          onChange={(e) => setLinkFormModel(e.target.value)}
                        />
                      </label>
                      <label>
                        <span>{t.locationLabel}</span>
                        <input
                          type="text"
                          className="smart-input"
                          placeholder="e.g. Garage A"
                          value={linkFormLocation}
                          onChange={(e) => setLinkFormLocation(e.target.value)}
                        />
                      </label>
                      <label>
                        <span>{t.maxPowerLabel}</span>
                        <input
                          type="number"
                          className="smart-input"
                          min="1"
                          max="350"
                          value={linkFormPower}
                          onChange={(e) =>
                            setLinkFormPower(Number(e.target.value) || 11)
                          }
                        />
                      </label>
                      <label>
                        <span>{t.connectorType}</span>
                        <select
                          className="smart-select"
                          value={linkFormConnector}
                          onChange={(e) => setLinkFormConnector(e.target.value)}
                        >
                          <option value="Type 2 AC">Type 2 AC</option>
                          <option value="CCS2">CCS2</option>
                          <option value="CHAdeMO">CHAdeMO</option>
                        </select>
                      </label>
                      <label>
                        <span>{t.phasesLabel}</span>
                        <select
                          className="smart-select"
                          value={linkFormPhases}
                          onChange={(e) =>
                            setLinkFormPhases(Number(e.target.value))
                          }
                        >
                          <option value={1}>1-Phase</option>
                          <option value={3}>3-Phase</option>
                        </select>
                      </label>
                    </div>
                    <div className="smart-station-form-actions">
                      <button
                        type="button"
                        className="reference-lime-button"
                        onClick={handleLinkStation}
                        disabled={
                          linkInProgress ||
                          !linkFormSerial.trim() ||
                          !linkFormModel.trim()
                        }
                      >
                        <Link2 className="size-3.5" />
                        {linkInProgress ? "…" : t.linkStation}
                      </button>
                      <button
                        type="button"
                        className="reference-outline-button"
                        onClick={resetLinkForm}
                      >
                        {t.cancel}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </Panel>

      {/* ── Price & Schedule Planner Panel (Upgraded) ── */}
      <Panel className="smart-planner-panel">
        <Heading
          icon={TrendingDown}
          eyebrow={t.planner}
          title={t.tomorrow}
          action={
            <span className="smart-feed-label">
              <span className="status-dot" />
              {t.priceFeed}
            </span>
          }
        />

        {/* Legend & Summary Meta */}
        <div className="smart-chart-legend-strip">
          <div className="smart-chart-legend-items">
            <span className="smart-legend-item">
              <i className="legend-chip cheap" />
              <small>
                {language === "de"
                  ? "Günstigste Zeiten (< 6 ct)"
                  : "Cheapest Windows (< 6 ct)"}
              </small>
            </span>
            <span className="smart-legend-item">
              <i className="legend-chip locked" />
              <small>
                {language === "de" ? "Geplantes Ladefenster" : "Scheduled Slot"}
              </small>
            </span>
            <span className="smart-legend-item">
              <i className="legend-chip peak" />
              <small>
                {language === "de" ? "Netz-Spitzenpreis" : "Grid Peak Tariff"}
              </small>
            </span>
          </div>
          <div className="smart-chart-avg-badge">
            <span>
              {language === "de" ? "Ø Börsenpreis" : "Avg Spot Price"}:
            </span>
            <b>{avgSpotPrice.toFixed(1)} ct/kWh</b>
          </div>
        </div>

        {/* 24-Hour Day-Ahead Price Chart */}
        <div className="smart-price-chart">
          <div className="smart-chart-y">
            <span>25 ct</span>
            <span>15 ct</span>
            <span>5 ct</span>
            <span>0 ct</span>
          </div>

          <div className="smart-chart-canvas">
            <div
              className="smart-chart-avg-line"
              style={{
                bottom: `${Math.min(95, Math.max(5, (avgSpotPrice / 25) * 100))}%`,
              }}
              title={`Average Price: ${avgSpotPrice.toFixed(1)} ct/kWh`}
            >
              <small>Ø {avgSpotPrice.toFixed(1)} ct</small>
            </div>

            <div className="smart-chart-bars">
              {displayPrices.map((point) => {
                const isCheap = point.cheapest || point.priceCtKwh <= 6;
                const isScheduled =
                  point.hour >= selectedStart && point.hour < selectedEnd;
                const isPeak = point.priceCtKwh > 18;
                const heightPct = Math.max(
                  10,
                  Math.min(100, (point.priceCtKwh / 25) * 100),
                );

                return (
                  <div
                    key={point.hour}
                    className={`smart-bar-col ${isCheap ? "cheap" : ""} ${isScheduled ? "locked" : ""} ${isPeak ? "peak" : ""}`}
                    onMouseEnter={() => setHoveredHour(point.hour)}
                    onMouseLeave={() => setHoveredHour(null)}
                  >
                    {hoveredHour === point.hour && (
                      <div className="smart-bar-tooltip">
                        <strong>
                          {formatHour(point.hour)} –{" "}
                          {formatHour((point.hour + 1) % 24)}
                        </strong>
                        <b>{point.priceCtKwh.toFixed(1)} ct/kWh</b>
                        <span>
                          {isScheduled
                            ? language === "de"
                              ? "⚡ Aktiv im Ladeplan"
                              : "⚡ In Charging Window"
                            : isCheap
                              ? language === "de"
                                ? "🟢 Günstigster Solar/Wind"
                                : "🟢 Optimal Green Window"
                              : language === "de"
                                ? "◼ Standardtarif"
                                : "◼ Standard Tariff"}
                        </span>
                      </div>
                    )}

                    <div className="smart-bar-track">
                      <i
                        className="smart-bar-fill"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>

                    <small className="smart-bar-hour">
                      {point.hour % 3 === 0
                        ? String(point.hour).padStart(2, "0")
                        : ""}
                    </small>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4-Card Industrial Planner Control Console */}
        <div className="smart-planner-console">
          {/* Card 1: Departure Time / Ready By */}
          <div className="planner-console-card">
            <div className="planner-card-head">
              <Clock className="size-3.5 text-[var(--ref-text)] shrink-0" />
              <span>{t.departure}</span>
            </div>
            <div className="planner-datetime-wrapper">
              <button
                type="button"
                className="planner-datetime-btn"
                onClick={() => setIsDatePickerOpen(true)}
                title={
                  language === "de"
                    ? "Datum und Uhrzeit ändern"
                    : "Change departure date & time"
                }
              >
                <span className="planner-box-value">
                  {formatDepartureDisplay(departure)}
                </span>
                <CalendarDays className="size-3.5 text-[var(--ref-muted)] shrink-0" />
              </button>
            </div>
            <small className="planner-card-sub">
              {language === "de"
                ? "Abfahrtszeitpunkt"
                : "Target departure time"}
            </small>

            {isDatePickerOpen && (
              <>
                <div
                  className="planner-picker-backdrop"
                  onClick={() => setIsDatePickerOpen(false)}
                />
                <PlannerDateTimePicker
                  value={departure}
                  language={language}
                  onChange={(next) => {
                    setDeparture(next);
                    void handleSaveChargingSettings({ departureAt: next });
                  }}
                  onClose={() => setIsDatePickerOpen(false)}
                />
              </>
            )}
          </div>

          {/* Card 2: Charge To (SoC Target Stepper) */}
          <div className="planner-console-card">
            <div className="planner-card-head">
              <BatteryCharging className="size-3.5 text-[var(--ref-text)] shrink-0" />
              <span>{t.plannerTarget}</span>
            </div>
            <div className="planner-stepper-container">
              <div className="planner-stepper-wrapper">
                <button
                  type="button"
                  className="planner-stepper-btn"
                  onClick={() => {
                    const next = Math.max(50, target - 5);
                    setTarget(next);
                    updateVehicle("targetPercent", next);
                    void handleSaveChargingSettings({ targetPercent: next });
                  }}
                  disabled={target <= 50}
                  title="Decrease 5%"
                >
                  −
                </button>
                <div className="planner-soc-display">
                  <span className="planner-box-value">{target}% SoC</span>
                </div>
                <button
                  type="button"
                  className="planner-stepper-btn"
                  onClick={() => {
                    const next = Math.min(100, target + 5);
                    setTarget(next);
                    updateVehicle("targetPercent", next);
                    void handleSaveChargingSettings({ targetPercent: next });
                  }}
                  disabled={target >= 100}
                  title="Increase 5%"
                >
                  +
                </button>
              </div>
            </div>
            <small className="planner-card-sub">
              {language === "de"
                ? `Zielakkustand ${target}%`
                : `Target battery state ${target}%`}
            </small>
          </div>

          {/* Card 3: Optimized Charging Window */}
          <div className="planner-console-card">
            <div className="planner-card-head">
              <Zap className="size-3.5 text-[var(--ref-text)] shrink-0" />
              <span>
                {language === "de" ? "Ladefenster" : "Charging Window"}
              </span>
            </div>
            <div className="planner-window-wrapper">
              <span className="planner-box-value">
                {formatHour(selectedStart)} – {formatHour(selectedEnd)}
              </span>
              <span className="planner-duration-tag">
                {Math.max(1, selectedEnd - selectedStart)} h
              </span>
            </div>
            <small className="planner-card-sub">
              {language === "de"
                ? "Günstigste Stunden gesichert"
                : "Cheapest tariff window locked"}
            </small>
          </div>

          {/* Card 4: Strategy Status / Lock Button */}
          <div className="planner-console-card">
            <div className="planner-card-head">
              <ShieldCheck className="size-3.5 text-[var(--ref-text)] shrink-0" />
              <span>{language === "de" ? "Optimierung" : "Optimization"}</span>
            </div>
            <div className="planner-action-box">
              <span className="smart-schedule-tag active">
                <TimerReset className="size-3.5 shrink-0" />
                <b>
                  {mode === "SMART_ECO"
                    ? "Smart Eco"
                    : mode === "PURE_SOLAR"
                      ? "Pure Solar"
                      : "Fast Grid"}
                </b>
              </span>
            </div>
            <small className="planner-card-sub">
              {mode === "SMART_ECO"
                ? language === "de"
                  ? "Autonomer Spot-Tarif"
                  : "Autonomous spot dispatch"
                : language === "de"
                  ? "Manueller Modus"
                  : "Manual override active"}
            </small>
          </div>
        </div>

        {/* Planner Summary & Energy Forecast Strip */}
        <div className="smart-plan-summary-strip">
          <div className="smart-plan-metric">
            <span className="metric-label">{t.required}</span>
            <strong className="metric-val">
              {requiredEnergy.toFixed(1)} <small>kWh</small>
            </strong>
            <small className="metric-sub">
              ({vehicle?.batteryPercent ?? 20}% → {target}%)
            </small>
          </div>

          <div className="smart-plan-metric">
            <span className="metric-label">
              {language === "de" ? "Erwartete Ladedauer" : "Est. Charging Time"}
            </span>
            <strong className="metric-val">
              ~{requiredHours}{" "}
              <small>{language === "de" ? "Stunden" : "hours"}</small>
            </strong>
            <small className="metric-sub">@ {maxPower} kW power</small>
          </div>

          <div className="smart-plan-metric">
            <span className="metric-label">
              {language === "de" ? "Kostenprognose" : "Forecast Cost"}
            </span>
            <strong className="metric-val">€{estimatedCost.toFixed(2)}</strong>
            <small className="metric-sub text-[var(--ref-green)] font-bold">
              ~€{estimatedSavings.toFixed(2)} saved
            </small>
          </div>

          <div className="smart-plan-departure-pill">
            <Clock className="size-3.5 text-[var(--ref-text)] shrink-0" />
            <span className="pill-label">{t.departure}:</span>
            <strong className="pill-val">
              {formatDepartureDisplay(departure)}
            </strong>
          </div>
        </div>
      </Panel>

      {/* ── Consumption & GEA Billing Ledger Panel ── */}
      <Panel className="smart-ledger-panel">
        <Heading
          icon={ReceiptText}
          eyebrow={t.ledger}
          title={t.ledger}
          action={
            <div className="smart-export-actions flex items-center gap-2">
              <label
                className="reference-lime-button small relative cursor-pointer overflow-hidden"
                title={
                  language === "de"
                    ? "Datum für Lastprofil wählen"
                    : "Select date for load profile"
                }
              >
                <CalendarDays className="size-3.5 shrink-0" />
                <span className="text-[10px] font-bold">{ledgerDate}</span>
                <input
                  type="date"
                  min="2025-08-01"
                  max={todayStr}
                  value={ledgerDate}
                  onChange={(e) => {
                    if (e.target.value) handleLedgerDateChange(e.target.value);
                  }}
                  onClick={(e) => {
                    try {
                      (e.currentTarget as HTMLInputElement).showPicker?.();
                    } catch {}
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                  aria-label={
                    language === "de"
                      ? "Datum für Lastprofil wählen"
                      : "Select date for load profile"
                  }
                />
              </label>
              <button
                type="button"
                className="reference-outline-button"
                onClick={() =>
                  downloadReport(filteredLoadProfile, session, "csv")
                }
              >
                <Download className="size-3.5" />
                CSV
              </button>
              <button
                type="button"
                className="reference-black-button"
                onClick={() =>
                  downloadReport(filteredLoadProfile, session, "pdf")
                }
              >
                <Download className="size-3.5" />
                PDF
              </button>
            </div>
          }
        />

        {/* ── Time Window Filter Tabs ── */}
        <div className="smart-ledger-filter-bar">
          {(["all", "solar", "overnight", "afternoon"] as LedgerFilter[]).map(
            (f) => (
              <button
                key={f}
                type="button"
                className={`smart-ledger-filter-pill ${ledgerFilter === f ? "active" : ""}`}
                onClick={() => handleFilterChange(f)}
              >
                {f === "all"
                  ? t.allWindows
                  : f === "solar"
                    ? t.solarWindow
                    : f === "overnight"
                      ? t.overnightWindow
                      : t.afternoonWindow}
              </button>
            ),
          )}
        </div>

        {/* ── Dynamic Aggregate MiniStats ── */}
        <div className="smart-ledger-stats">
          <MiniStat
            icon={Zap}
            label={t.total}
            value={ledgerStats.totalKwh.toFixed(1)}
            unit="kWh"
          />
          <MiniStat
            icon={Sun}
            label={t.community}
            value={ledgerStats.geaKwh.toFixed(1)}
            unit="kWh"
          />
          <MiniStat
            icon={TrendingDown}
            label={t.saving}
            value={`€${ledgerStats.savedEur.toFixed(2)}`}
          />
        </div>

        {/* ── Dynamic Split Bar ── */}
        <div className="smart-split-bar">
          <span style={{ width: `${ledgerStats.geaPercent}%` }} />
          <b>
            {ledgerStats.geaPercent}% GEA (Solar) · {ledgerStats.gridPercent}%
            grid
          </b>
        </div>

        {/* ── Swiper / Pagination Bar ── */}
        <div className="smart-table-nav">
          <button
            type="button"
            className="smart-nav-btn"
            onClick={() => setLedgerPage((p) => Math.max(0, p - 1))}
            disabled={currentLedgerPage === 0}
            title="Previous intervals"
          >
            <ChevronLeft className="size-3.5" /> Prev
          </button>
          <span className="smart-page-indicator">
            {t.page} <b>{currentLedgerPage + 1}</b> {t.of}{" "}
            <b>{totalLedgerPages}</b> · {filteredLoadProfile.length} intervals
          </span>
          <button
            type="button"
            className="smart-nav-btn"
            onClick={() =>
              setLedgerPage((p) => Math.min(totalLedgerPages - 1, p + 1))
            }
            disabled={currentLedgerPage >= totalLedgerPages - 1}
            title="Next intervals"
          >
            Next <ChevronRight className="size-3.5" />
          </button>
        </div>

        {/* ── Swipeable Load Table ── */}
        <div
          className="smart-load-table-wrap"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <table className="smart-load-table">
            <thead>
              <tr>
                <th>{t.quarter}</th>
                <th>kWh</th>
                <th>GEA (Solar)</th>
                <th>{t.grid}</th>
                <th>{t.cost}</th>
              </tr>
            </thead>
            <tbody>
              {pagedLoadProfile.map((row) => {
                const solarShare =
                  row.energyKwh > 0
                    ? Math.round((row.geaKwh / row.energyKwh) * 100)
                    : 0;
                return (
                  <tr
                    key={row.intervalStart}
                    className={solarShare >= 80 ? "solar-highlight" : ""}
                  >
                    <td>
                      <strong className="smart-interval-time">
                        {formatIntervalDisplay(row.intervalStart, ledgerDate)}
                      </strong>
                    </td>
                    <td>{row.energyKwh.toFixed(2)}</td>
                    <td className="good">
                      {row.geaKwh.toFixed(2)}
                      {solarShare >= 80 && (
                        <span className="smart-pv-pill">{solarShare}% PV</span>
                      )}
                    </td>
                    <td>{row.gridKwh.toFixed(2)}</td>
                    <td>€{row.costEur.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="smart-ledger-footer-wrap">
          <p className="smart-footnote">
            <LockKeyhole className="size-3.5" />
            IME-aligned data · WEG / MRG sub-billing ready · Avg:{" "}
            {ledgerStats.avgRateCt} ct/kWh
          </p>
          <span className="smart-swipe-hint">{t.swipeHint}</span>
        </div>
      </Panel>

      <div className="smart-bottom-strip">
        <span>
          <Grid3X3 className="size-4" />
          {t.site}
        </span>
        <span>
          <Gauge className="size-4" />
          Hausanschluss 63 kVA
        </span>
        <span>
          <ShieldCheck className="size-4" />
          {t.protected}
        </span>
        <span>
          <Activity className="size-4" />
          {t.data} · 5 sec
        </span>
      </div>
    </div>
  );
}
