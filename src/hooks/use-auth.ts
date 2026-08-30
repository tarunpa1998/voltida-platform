import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useQuery } from "convex/react";
import { useCallback, useState } from "react";

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  role: string;
  apartmentLabel: string;
}

export const DEMO_ACCOUNTS: AuthUser[] = [
  {
    userId: "demo-user",
    name: "Lukas Steiner",
    email: "lukas.steiner@voltida.internal",
    role: "Resident / Tenant",
    apartmentLabel: "Top 04",
  },
  {
    userId: "user-anna-berger",
    name: "Anna Berger",
    email: "anna.berger@voltida.internal",
    role: "Resident / Tenant",
    apartmentLabel: "Top 12",
  },
  {
    userId: "user-max-wallner",
    name: "Dr. Maximilian Wallner",
    email: "maximilian.wallner@voltida.internal",
    role: "Property Manager",
    apartmentLabel: "Top 01 / Gemeinschaft",
  },
];

const STORAGE_KEY = "voltida_active_user";

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
    if (localStorage.getItem("voltida_demo_user") === "true") {
      return DEMO_ACCOUNTS[0];
    }
  } catch {
    // fallback
  }
  return null;
}

export function useAuth() {
  const { isLoading: isAuthLoading, isAuthenticated: isConvexAuthenticated } = useConvexAuth();
  const convexUser = useQuery(api.users.currentUser);
  const { signIn: convexSignIn, signOut: convexSignOut } = useAuthActions();

  const [activeUser, setActiveUser] = useState<AuthUser | null>(() => getStoredUser());

  const isAuthenticated = Boolean(isConvexAuthenticated || activeUser);
  const isLoading = !activeUser && (isAuthLoading || (isConvexAuthenticated && convexUser === undefined));

  const user = activeUser || (convexUser ? {
    userId: convexUser._id,
    name: convexUser.name || "Voltida User",
    email: convexUser.email || "user@voltida.internal",
    role: "Resident / Tenant",
    apartmentLabel: "Top 04",
  } : null);

  const signIn = useCallback(async (provider: string, ...args: any[]) => {
    if (provider === "password" || provider === "email-password") {
      const { email, password } = (args[0] as { email: string; password?: string }) || {};
      const normalizedEmail = (email || "").trim().toLowerCase();
      const enteredPassword = (password || "").trim();

      if (!enteredPassword || enteredPassword !== "voltida2026") {
        throw new Error("Invalid password. For demo access, use 'voltida2026'.");
      }
      
      const matched = DEMO_ACCOUNTS.find(
        (acc) => acc.email.toLowerCase() === normalizedEmail || acc.userId === normalizedEmail
      );

      if (!matched && !normalizedEmail.includes("@")) {
        throw new Error("Invalid email format.");
      }

      const targetAccount: AuthUser = matched || {
        userId: "demo-user",
        name: normalizedEmail.split("@")[0].replace(".", " ") || "Voltida Member",
        email: email || "user@voltida.internal",
        role: "Resident / Tenant",
        apartmentLabel: "Top 04",
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(targetAccount));
        localStorage.setItem("voltida_demo_user", "true");
        setActiveUser(targetAccount);
      } catch {}
      return targetAccount;
    }

    if (provider === "persona") {
      const targetUserId = args[0] as string;
      const matched = DEMO_ACCOUNTS.find((acc) => acc.userId === targetUserId) || DEMO_ACCOUNTS[0];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(matched));
        localStorage.setItem("voltida_demo_user", "true");
        setActiveUser(matched);
      } catch {}
      return matched;
    }

    if (provider === "anonymous" || provider === "demo") {
      const defaultAcc = DEMO_ACCOUNTS[0];
      try {
        await convexSignIn(provider, ...args);
      } catch {}
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultAcc));
        localStorage.setItem("voltida_demo_user", "true");
        setActiveUser(defaultAcc);
      } catch {}
      return defaultAcc;
    }

    return convexSignIn(provider, ...args);
  }, [convexSignIn]);

  const signOut = useCallback(async () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("voltida_demo_user");
      setActiveUser(null);
    } catch {}
    try {
      await convexSignOut();
    } catch {}
  }, [convexSignOut]);

  const switchUser = useCallback((userId: string) => {
    const matched = DEMO_ACCOUNTS.find((acc) => acc.userId === userId) || DEMO_ACCOUNTS[0];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(matched));
      setActiveUser(matched);
    } catch {}
    return matched;
  }, []);

  return {
    isLoading,
    isAuthenticated,
    user,
    signIn,
    signOut,
    switchUser,
  };
}
