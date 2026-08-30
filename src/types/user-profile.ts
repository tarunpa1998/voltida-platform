export interface NotificationPreferences {
  chargingFinished: boolean;
  lowSpotPriceAlert: boolean;
  solarSurplusReady: boolean;
  monthlyLedgerReady: boolean;
}

export interface UserProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: "Resident / Tenant" | "Property Manager" | "Community Operator" | "Administrator";
  siteId: string;
  siteName: string;
  address: string;
  apartmentLabel: string;
  geaMemberId: string;
  geaSharePercent: number;
  rfidToken?: string;
  primaryVehicle?: string;
  assignedWallbox?: string;
  avatarUrl?: string;
  language: "de" | "en";
  notifications: NotificationPreferences;
  createdAt?: string;
  updatedAt?: string;
}

export type UpdateUserProfileInput = Partial<Omit<UserProfile, "id" | "userId" | "createdAt">>;
