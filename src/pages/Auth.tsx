import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth, DEMO_ACCOUNTS } from "@/hooks/use-auth";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserRound,
  Zap,
} from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

interface AuthProps {
  redirectAfterAuth?: string;
}

function resolveRedirectAfterAuth(returnTo: string | null, fallback = "/dashboard") {
  if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) return returnTo;
  return fallback;
}

const PERSONAS = [
  {
    userId: "demo-user",
    name: "Lukas Steiner",
    email: "lukas.steiner@voltida.internal",
    role: "Resident / Tenant",
    apartment: "Top 04",
    vehicle: "Tesla Model Y (11 kW go-e)",
    strategy: "SMART_ECO · Spot Arbitrage",
    color: "#85eb5c",
  },
  {
    userId: "user-anna-berger",
    name: "Anna Berger",
    email: "anna.berger@voltida.internal",
    role: "Resident / Tenant",
    apartment: "Top 12",
    vehicle: "Fiat 500e (11 kW ABB)",
    strategy: "PURE_SOLAR · 100% Green",
    color: "#4ade80",
  },
  {
    userId: "user-max-wallner",
    name: "Dr. Maximilian Wallner",
    email: "maximilian.wallner@voltida.internal",
    role: "Property Manager",
    apartment: "Top 01 / Gemeinschaft",
    vehicle: "BMW i4 & VW ID.4 (22 kW Hub)",
    strategy: "FAST_GRID · High Power",
    color: "#60a5fa",
  },
];

function Auth({ redirectAfterAuth }: AuthProps = {}) {
  const { isLoading: authLoading, isAuthenticated, signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = resolveRedirectAfterAuth(searchParams.get("returnTo"), redirectAfterAuth);

  const [email, setEmail] = useState("lukas.steiner@voltida.internal");
  const [password, setPassword] = useState("voltida2026");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPersonaId, setSelectedPersonaId] = useState("demo-user");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginMode, setLoginMode] = useState<"form" | "personas">("form");

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirect);
    }
  }, [authLoading, isAuthenticated, navigate, redirect]);

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      if (!email.trim()) {
        throw new Error("Please enter a valid email address.");
      }
      if (!password.trim()) {
        throw new Error("Please enter your password.");
      }
      if (password.trim() !== "voltida2026") {
        throw new Error("Invalid password. For demo access, please use 'voltida2026'.");
      }
      await signIn("password", { email: email.trim(), password: password.trim() });
      navigate(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPersona = async (persona: (typeof PERSONAS)[0]) => {
    setSelectedPersonaId(persona.userId);
    setEmail(persona.email);
    setPassword("voltida2026");
    setIsLoading(true);
    setError(null);
    try {
      await signIn("persona", persona.userId);
      navigate(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Persona login failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.main
      className="flex min-h-screen items-center justify-center bg-[#080b0a] px-4 py-10 text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <motion.div
        className="w-full max-w-xl"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, delay: 0.06, ease: "easeOut" }}
      >
        {/* Brand Header */}
        <button
          onClick={() => navigate("/")}
          className="mb-6 flex items-center gap-3 text-left transition-opacity hover:opacity-85"
        >
          <img src="/logo.svg" alt="Voltida" className="h-9 w-auto invert brightness-125" />
        </button>

        <Card className="border-white/10 bg-[#101512] text-white shadow-2xl shadow-black/40">
          <CardHeader className="border-b border-white/8 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold">Sign In to Voltida</CardTitle>
                <CardDescription className="text-xs text-white/50">
                  Access your smart charging and energy community workspace.
                </CardDescription>
              </div>
              <div className="flex rounded-lg border border-white/10 bg-white/5 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setLoginMode("form")}
                  className={`rounded px-2.5 py-1 font-medium transition-colors ${
                    loginMode === "form" ? "bg-[#85eb5c] text-black font-bold" : "text-white/60 hover:text-white"
                  }`}
                >
                  Email & Password
                </button>
                <button
                  type="button"
                  onClick={() => setLoginMode("personas")}
                  className={`rounded px-2.5 py-1 font-medium transition-colors ${
                    loginMode === "personas" ? "bg-[#85eb5c] text-black font-bold" : "text-white/60 hover:text-white"
                  }`}
                >
                  1-Click Demo Profiles
                </button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-6">
            <AnimatePresence mode="wait">
              {loginMode === "form" ? (
                <motion.form
                  key="form"
                  onSubmit={handlePasswordSubmit}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {/* Email Input */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-white/50 mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 size-4 text-white/35" />
                      <Input
                        name="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="lukas.steiner@voltida.internal"
                        type="email"
                        className="h-10 border-white/10 bg-white/5 pl-10 text-sm text-white placeholder:text-white/25 focus:border-[#85eb5c]/60 focus:ring-[#85eb5c]/20"
                        disabled={isLoading}
                        required
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wide text-white/50">
                        Password
                      </label>
                      <span className="text-[11px] text-[#85eb5c]/80">Demo: voltida2026</span>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3 size-4 text-white/35" />
                      <Input
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••••••"
                        className="h-10 border-white/10 bg-white/5 pl-10 pr-10 text-sm text-white placeholder:text-white/25 focus:border-[#85eb5c]/60 focus:ring-[#85eb5c]/20"
                        disabled={isLoading}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-white/40 hover:text-white"
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                      {error}
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="h-10 w-full rounded-full bg-[#85eb5c] font-bold text-black hover:bg-[#9df57b] transition-transform active:scale-[0.99]"
                  >
                    {isLoading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <>
                        <span>Sign In</span>
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </Button>
                </motion.form>
              ) : (
                <motion.div
                  key="personas"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3"
                >
                  <p className="text-xs text-white/50 mb-2">
                    Click any demo user to instantly authenticate and load their live Supabase dataset:
                  </p>
                  {PERSONAS.map((p) => (
                    <button
                      key={p.userId}
                      type="button"
                      onClick={() => handleSelectPersona(p)}
                      disabled={isLoading}
                      className="group flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-left transition-all hover:border-[#85eb5c]/40 hover:bg-white/[0.06]"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="flex size-9 shrink-0 items-center justify-center rounded-full text-black font-bold text-xs"
                          style={{ backgroundColor: p.color }}
                        >
                          {p.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <strong className="text-sm font-semibold text-white group-hover:text-[#85eb5c]">
                              {p.name}
                            </strong>
                            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/70">
                              {p.apartment}
                            </span>
                          </div>
                          <p className="text-xs text-white/50">{p.email}</p>
                          <small className="block text-[11px] text-white/40 mt-0.5">
                            🚗 {p.vehicle} · ⚡ {p.strategy}
                          </small>
                        </div>
                      </div>
                      <div className="flex items-center text-xs font-semibold text-white/40 group-hover:text-[#85eb5c] transition-colors">
                        <span>Login</span>
                        <ArrowRight className="ml-1 size-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>

          {/* Quick Persona Quick Bar Footer */}
          <CardFooter className="flex-col border-t border-white/8 pt-4 pb-4">
            <div className="w-full">
              <div className="flex items-center justify-between text-xs text-white/40 mb-2.5">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-[#85eb5c]" />
                  <span>3 Pre-configured User Profiles:</span>
                </span>
                <span className="text-[11px] text-white/30">Password: voltida2026</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {PERSONAS.map((p) => (
                  <button
                    key={p.userId}
                    type="button"
                    onClick={() => {
                      setEmail(p.email);
                      setPassword("voltida2026");
                      setLoginMode("form");
                    }}
                    className="flex flex-col items-start rounded-lg border border-white/8 bg-white/[0.02] p-2 text-left hover:border-white/20 hover:bg-white/[0.05] transition-all"
                  >
                    <span className="text-[11px] font-bold text-white/90 truncate w-full">{p.name}</span>
                    <span className="text-[9px] text-white/40 truncate w-full">{p.apartment}</span>
                    <span className="text-[9px] text-[#85eb5c]/70 truncate w-full mt-0.5">Fill credentials</span>
                  </button>
                ))}
              </div>
            </div>
          </CardFooter>
        </Card>

        <div className="mt-5 flex items-center justify-center gap-4 text-xs text-white/30">
          <span className="flex items-center gap-1">
            <ShieldCheck className="size-3.5 text-[#85eb5c]/70" />
            Row-Level Security Active
          </span>
          <span>·</span>
          <span>PostgreSQL Supabase Backend</span>
        </div>
      </motion.div>
    </motion.main>
  );
}

export default function AuthPage(props: AuthProps) {
  return (
    <Suspense>
      <Auth {...props} />
    </Suspense>
  );
}
