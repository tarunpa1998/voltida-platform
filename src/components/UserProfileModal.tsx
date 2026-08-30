import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Building2,
  CarFront,
  Check,
  CircleUserRound,
  Copy,
  Edit3,
  Globe2,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  PlugZap,
  Save,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCheck,
  UserRound,
  X,
  Zap,
} from "lucide-react";
import type { UpdateUserProfileInput, UserProfile } from "@/types/user-profile";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: "de" | "en";
  profile: UserProfile | null;
  onUpdateProfile: (input: UpdateUserProfileInput) => Promise<UserProfile>;
}

const copy = {
  de: {
    modalTitle: "Benutzerprofil & Mitgliedschaft",
    editTitle: "Profil bearbeiten",
    subtitle: "Persönliche Daten, Wohnungszuordnung und GEA-Energiegemeinschaft.",
    personalDetails: "Persönliche Daten",
    fullName: "Vollständiger Name",
    email: "E-Mail-Adresse",
    phone: "Telefonnummer",
    role: "Rolle / Status",
    languageLabel: "Bevorzugte Sprache",
    langDe: "Deutsch (Österreich)",
    langEn: "Englisch (International)",
    residence: "Wohnung & Liegenschaft",
    site: "Liegenschaft",
    apartment: "Wohnung / Einheit",
    address: "Adresse",
    geaCommunity: "GEA Energiegemeinschaft",
    geaMemberId: "Mitglieds-ID",
    geaShare: "PV-Zuteilungsanteil",
    geaCommunityStatus: "Status Energiegemeinschaft",
    activeMember: "Aktives Erzeugungs- & Verbrauchsmitglied",
    gridSavings: "Netzentgelt-Vorteil",
    gridSavingsDetail: "-7,1 ct/kWh Ersparnis (Österreichische Netzebene 6/7)",
    hardwareCredentials: "Lade- & Fahrzeugzuordnung",
    primaryVehicle: "Zugewiesenes Elektrofahrzeug",
    assignedWallbox: "Zugewiesene Ladestation",
    rfidToken: "Physischer RFID-Schlüssel",
    copyToken: "Kopieren",
    copied: "Kopiert!",
    notifications: "Benachrichtigungen & Präferenzen",
    notifCharging: "Ladevorgang abgeschlossen (Push)",
    notifLowPrice: "Günstige Strompreis-Täler (< 8 ct/kWh)",
    notifSolar: "Solarüberschuss-Signal aktiv (> 4,1 kW)",
    notifLedger: "Monatlicher GEA-Abrechnungsbericht bereit",
    editButton: "Profil bearbeiten",
    saveButton: "Änderungen speichern",
    cancelButton: "Abbrechen",
    closeButton: "Schließen",
    savedSuccess: "Profil erfolgreich aktualisiert!",
    verifiedResident: "Verifizierter Bewohner",
    geaActivePill: "GEA Klagenfurt Aktiv",
  },
  en: {
    modalTitle: "User Profile & Membership",
    editTitle: "Edit Profile",
    subtitle: "Personal information, residence assignment, and GEA energy community.",
    personalDetails: "Personal Details",
    fullName: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    role: "Role / Status",
    languageLabel: "Preferred Language",
    langDe: "German (Austria)",
    langEn: "English (International)",
    residence: "Residence & Property",
    site: "Property Site",
    apartment: "Apartment / Unit",
    address: "Address",
    geaCommunity: "GEA Energy Community",
    geaMemberId: "Member ID",
    geaShare: "PV Solar Allocation",
    geaCommunityStatus: "Energy Community Status",
    activeMember: "Active Generation & Consumption Member",
    gridSavings: "Grid Fee Savings Tier",
    gridSavingsDetail: "-7.1 ct/kWh saved (Austrian Grid Level 6/7)",
    hardwareCredentials: "EV & Charging Credentials",
    primaryVehicle: "Primary Electric Vehicle",
    assignedWallbox: "Assigned Wallbox Station",
    rfidToken: "Physical RFID Key Token",
    copyToken: "Copy",
    copied: "Copied!",
    notifications: "Notifications & Preferences",
    notifCharging: "Charging session completed (Push)",
    notifLowPrice: "Low spot-price valleys alert (< 8 ct/kWh)",
    notifSolar: "Solar surplus ready alert (> 4.1 kW)",
    notifLedger: "Monthly GEA ledger statement ready",
    editButton: "Edit Profile",
    saveButton: "Save Changes",
    cancelButton: "Cancel",
    closeButton: "Close",
    savedSuccess: "Profile updated successfully!",
    verifiedResident: "Verified Resident",
    geaActivePill: "GEA Klagenfurt Active",
  },
};

export function UserProfileModal({
  isOpen,
  onClose,
  language,
  profile,
  onUpdateProfile,
}: UserProfileModalProps) {
  const t = copy[language];
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form state for editing
  const [formData, setFormData] = useState({
    name: profile?.name ?? "",
    email: profile?.email ?? "",
    phone: profile?.phone ?? "",
    apartmentLabel: profile?.apartmentLabel ?? "",
    address: profile?.address ?? "",
    role: profile?.role ?? "Resident / Tenant",
    language: (profile?.language ?? language) as "de" | "en",
    notifications: {
      chargingFinished: profile?.notifications?.chargingFinished ?? true,
      lowSpotPriceAlert: profile?.notifications?.lowSpotPriceAlert ?? true,
      solarSurplusReady: profile?.notifications?.solarSurplusReady ?? true,
      monthlyLedgerReady: profile?.notifications?.monthlyLedgerReady ?? true,
    },
  });

  const handleStartEdit = () => {
    if (!profile) return;
    setFormData({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      apartmentLabel: profile.apartmentLabel,
      address: profile.address,
      role: profile.role,
      language: profile.language ?? language,
      notifications: { ...profile.notifications },
    });
    setIsEditing(true);
  };

  const handleCopy = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onUpdateProfile({
        name: formData.name.trim() || (profile?.name ?? "Demo Operator"),
        email: formData.email.trim() || (profile?.email ?? "operator@voltida.internal"),
        phone: formData.phone.trim() || (profile?.phone ?? "+43 664 7821940"),
        apartmentLabel: formData.apartmentLabel.trim() || (profile?.apartmentLabel ?? "Top 04"),
        address: formData.address.trim() || (profile?.address ?? "Bahnhofstraße 12, 9020 Klagenfurt, Austria"),
        role: formData.role as UserProfile["role"],
        language: formData.language,
        notifications: formData.notifications,
      });
      setIsEditing(false);
      setToastMessage(t.savedSuccess);
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen || !profile) return null;

  const initials = profile.name
    ? profile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "DO";

  return (
    <AnimatePresence>
      <div className="reference-modal-backdrop" onClick={onClose} role="presentation">
        <motion.div
          className="reference-modal profile-modal-container"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          {/* Header */}
          <div className="reference-modal-header profile-modal-header">
            <div className="flex items-center gap-3">
              <div className="profile-avatar-badge">
                <span>{initials}</span>
                <span className="profile-avatar-status-ring" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-[var(--ref-text)]">{profile.name}</h2>
                  <span className="profile-badge-pill">{profile.role}</span>
                </div>
                <p className="text-xs text-[var(--ref-muted)] flex items-center gap-1.5 mt-0.5">
                  <MapPin className="size-3 text-[var(--ref-muted)]" />
                  {profile.siteName} · {profile.apartmentLabel}
                </p>
              </div>
            </div>
            <button className="reference-icon-button" onClick={onClose} title="Close">
              <X className="size-4" />
            </button>
          </div>

          {/* Toast Notification */}
          {toastMessage && (
            <motion.div
              className="profile-toast-banner"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Check className="size-3.5 text-[var(--ref-text)]" />
              <span>{toastMessage}</span>
            </motion.div>
          )}

          {/* Body */}
          <div className="profile-modal-body">
            {isEditing ? (
              /* ── EDIT MODE FORM ── */
              <form onSubmit={handleSave} className="space-y-4">
                <div className="profile-section-card">
                  <h3 className="profile-section-title">
                    <UserRound className="size-4 text-[var(--ref-text)]" />
                    {t.personalDetails}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    <div>
                      <label className="profile-input-label">{t.fullName}</label>
                      <input
                        type="text"
                        required
                        className="profile-input-field"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Lukas Steiner"
                      />
                    </div>
                    <div>
                      <label className="profile-input-label">{t.email}</label>
                      <input
                        type="email"
                        required
                        className="profile-input-field"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="e.g. lukas.steiner@voltida.internal"
                      />
                    </div>
                    <div>
                      <label className="profile-input-label">{t.phone}</label>
                      <input
                        type="tel"
                        className="profile-input-field"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="e.g. +43 664 1234567"
                      />
                    </div>
                    <div>
                      <label className="profile-input-label">{t.role}</label>
                      <select
                        className="profile-input-field"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value as UserProfile["role"] })}
                      >
                        <option value="Community Operator">Community Operator</option>
                        <option value="Resident / Tenant">Resident / Tenant</option>
                        <option value="Property Manager">Property Manager</option>
                        <option value="Administrator">Administrator</option>
                      </select>
                    </div>
                    <div>
                      <label className="profile-input-label">{t.languageLabel}</label>
                      <select
                        className="profile-input-field"
                        value={formData.language}
                        onChange={(e) => setFormData({ ...formData, language: e.target.value as "de" | "en" })}
                      >
                        <option value="de">{t.langDe}</option>
                        <option value="en">{t.langEn}</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="profile-section-card">
                  <h3 className="profile-section-title">
                    <Building2 className="size-4 text-[var(--ref-text)]" />
                    {t.residence}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    <div>
                      <label className="profile-input-label">{t.apartment}</label>
                      <input
                        type="text"
                        required
                        className="profile-input-field"
                        value={formData.apartmentLabel}
                        onChange={(e) => setFormData({ ...formData, apartmentLabel: e.target.value })}
                        placeholder="e.g. Top 04"
                      />
                    </div>
                    <div>
                      <label className="profile-input-label">{t.address}</label>
                      <input
                        type="text"
                        className="profile-input-field"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="e.g. Bahnhofstraße 12, 9020 Klagenfurt"
                      />
                    </div>
                  </div>
                </div>

                <div className="profile-section-card">
                  <h3 className="profile-section-title">
                    <Bell className="size-4 text-[var(--ref-text)]" />
                    {t.notifications}
                  </h3>
                  <div className="space-y-2 mt-3 text-xs">
                    <label className="profile-checkbox-row">
                      <input
                        type="checkbox"
                        checked={formData.notifications.chargingFinished}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            notifications: { ...formData.notifications, chargingFinished: e.target.checked },
                          })
                        }
                      />
                      <span>{t.notifCharging}</span>
                    </label>
                    <label className="profile-checkbox-row">
                      <input
                        type="checkbox"
                        checked={formData.notifications.lowSpotPriceAlert}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            notifications: { ...formData.notifications, lowSpotPriceAlert: e.target.checked },
                          })
                        }
                      />
                      <span>{t.notifLowPrice}</span>
                    </label>
                    <label className="profile-checkbox-row">
                      <input
                        type="checkbox"
                        checked={formData.notifications.solarSurplusReady}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            notifications: { ...formData.notifications, solarSurplusReady: e.target.checked },
                          })
                        }
                      />
                      <span>{t.notifSolar}</span>
                    </label>
                    <label className="profile-checkbox-row">
                      <input
                        type="checkbox"
                        checked={formData.notifications.monthlyLedgerReady}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            notifications: { ...formData.notifications, monthlyLedgerReady: e.target.checked },
                          })
                        }
                      />
                      <span>{t.notifLedger}</span>
                    </label>
                  </div>
                </div>

                <div className="profile-modal-actions">
                  <button
                    type="button"
                    className="reference-outline-button"
                    onClick={() => setIsEditing(false)}
                    disabled={isSaving}
                  >
                    {t.cancelButton}
                  </button>
                  <button
                    type="submit"
                    className="reference-lime-button flex items-center gap-1.5"
                    disabled={isSaving}
                  >
                    <Save className="size-3.5" />
                    {isSaving ? "..." : t.saveButton}
                  </button>
                </div>
              </form>
            ) : (
              /* ── VIEW MODE DETAILS ── */
              <div className="space-y-4">
                {/* Personal Information */}
                <div className="profile-section-card">
                  <div className="flex items-center justify-between">
                    <h3 className="profile-section-title">
                      <UserRound className="size-4 text-[var(--ref-text)]" />
                      {t.personalDetails}
                    </h3>
                    <button
                      type="button"
                      className="profile-edit-link"
                      onClick={handleStartEdit}
                    >
                      <Edit3 className="size-3 text-[var(--ref-muted)]" />
                      <span>{t.editButton}</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 mt-3">
                    <div className="profile-data-chip">
                      <p>{t.fullName}</p>
                      <strong title={profile.name}>{profile.name}</strong>
                    </div>
                    <div className="profile-data-chip">
                      <p>{t.email}</p>
                      <strong title={profile.email}>{profile.email}</strong>
                    </div>
                    <div className="profile-data-chip">
                      <p>{t.phone}</p>
                      <strong title={profile.phone}>{profile.phone}</strong>
                    </div>
                    <div className="profile-data-chip">
                      <p>{t.languageLabel}</p>
                      <strong>{profile.language === "en" ? t.langEn : t.langDe}</strong>
                    </div>
                  </div>
                </div>

                {/* Residence & Site */}
                <div className="profile-section-card">
                  <h3 className="profile-section-title">
                    <Building2 className="size-4 text-[var(--ref-text)]" />
                    {t.residence}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 mt-3">
                    <div className="profile-data-chip">
                      <p>{t.site}</p>
                      <strong>{profile.siteName}</strong>
                    </div>
                    <div className="profile-data-chip">
                      <p>{t.apartment}</p>
                      <strong>{profile.apartmentLabel}</strong>
                    </div>
                    <div className="profile-data-chip">
                      <p>{t.address}</p>
                      <strong className="truncate" title={profile.address}>
                        {profile.address}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Energy Community GEA */}
                <div className="profile-section-card gea-highlight">
                  <div className="flex items-center justify-between">
                    <h3 className="profile-section-title">
                      <Sun className="size-4 text-[var(--ref-text)]" />
                      {t.geaCommunity}
                    </h3>
                    <span className="profile-status-tag">
                      <ShieldCheck className="size-3.5 text-[var(--ref-text)]" />
                      {t.geaActivePill}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mt-3">
                    <div className="profile-data-chip flex items-center justify-between">
                      <div>
                        <p>{t.geaMemberId}</p>
                        <strong>{profile.geaMemberId}</strong>
                      </div>
                      <button
                        type="button"
                        className="profile-copy-btn"
                        onClick={() => handleCopy(profile.geaMemberId, "geaId")}
                        title="Copy GEA ID"
                      >
                        {copiedField === "geaId" ? (
                          <Check className="size-3.5 text-[var(--ref-text)]" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                    </div>
                    <div className="profile-data-chip">
                      <p>{t.geaShare}</p>
                      <strong>{profile.geaSharePercent}% <small className="text-[var(--ref-muted)]">of 45 kWp PV</small></strong>
                    </div>
                  </div>
                  <div className="profile-note-box mt-2.5">
                    <Sparkles className="size-3.5 text-[var(--ref-muted)] flex-shrink-0" />
                    <span>{t.gridSavingsDetail}</span>
                  </div>
                </div>

                {/* Hardware & RFID Assignment */}
                <div className="profile-section-card">
                  <h3 className="profile-section-title">
                    <PlugZap className="size-4 text-[var(--ref-text)]" />
                    {t.hardwareCredentials}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 mt-3">
                    <div className="profile-data-chip">
                      <p>{t.primaryVehicle}</p>
                      <strong>{profile.primaryVehicle ?? "Tesla Model Y"}</strong>
                    </div>
                    <div className="profile-data-chip">
                      <p>{t.assignedWallbox}</p>
                      <strong>{profile.assignedWallbox ?? "go-e Charger Gemini"}</strong>
                    </div>
                    <div className="profile-data-chip flex items-center justify-between">
                      <div>
                        <p>{t.rfidToken}</p>
                        <strong>{profile.rfidToken ?? "LK-2048"}</strong>
                      </div>
                      {profile.rfidToken && (
                        <button
                          type="button"
                          className="profile-copy-btn"
                          onClick={() => handleCopy(profile.rfidToken!, "rfid")}
                          title="Copy RFID"
                        >
                          {copiedField === "rfid" ? (
                            <Check className="size-3.5 text-[var(--ref-text)]" />
                          ) : (
                            <Copy className="size-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="profile-modal-actions">
                  <button
                    type="button"
                    className="reference-outline-button"
                    onClick={handleStartEdit}
                  >
                    <Edit3 className="size-3.5 text-[var(--ref-muted)]" />
                    <span>{t.editButton}</span>
                  </button>
                  <button
                    type="button"
                    className="reference-lime-button"
                    onClick={onClose}
                  >
                    {t.closeButton}
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
