import { motion } from "framer-motion";
import {
  ArrowRight,
  BatteryCharging,
  Leaf,
  ShieldCheck,
  TerminalSquare,
  Zap,
} from "lucide-react";
import { useNavigate } from "react-router";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-[#080b0a] text-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <div>
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="Voltida" className="h-7 w-auto invert brightness-125" />
          </div>
        </div>
        <div className="hidden items-center gap-8 text-sm font-semibold text-white/45 md:flex">
          <span>Energy operations</span>
          <span>Equipment catalog</span>
          <span>Private workspace</span>
        </div>
        <button
          onClick={() => navigate("/auth")}
          className="rounded-full bg-[#85eb5c] px-5 py-2.5 text-xs font-bold text-black transition-transform hover:scale-[1.03]"
        >
          Sign in <ArrowRight className="ml-2 inline size-3.5" />
        </button>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:pb-28 lg:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="mb-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/40">
            <span className="size-2 rounded-full bg-[#85eb5c]" />
            Private energy operations console
          </p>
          <h1 className="max-w-3xl text-5xl font-bold leading-[0.98] tracking-[-0.07em] sm:text-7xl">
            Voltida
            <br />
            <span className="text-white/35">Production Build.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-white/50">
            A serious control layer for your energy site: live telemetry, storage,
            charging, compatible equipment, and the systems that keep everything connected.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate("/auth")}
              className="rounded-full bg-[#85eb5c] px-7 py-3.5 text-sm font-bold text-black transition-transform hover:scale-[1.02]"
            >
              Enter your workspace <ArrowRight className="ml-2 inline size-4" />
            </button>
            <span className="text-xs font-semibold text-white/35">Built for one operator.</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative"
        >
          <div className="overflow-hidden rounded-[14px] border border-white/10 bg-[#101512] p-5 shadow-2xl shadow-black/30 sm:p-7">
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
                  Wohnhaus Klagenfurt
                </p>
                <p className="mt-1 text-lg font-bold">Energy overview</p>
              </div>
              <span className="rounded-full bg-[#85eb5c]/10 px-2.5 py-1 text-[10px] font-bold text-[#85eb5c]">
                Production
              </span>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-white/8 bg-white/5 p-4">
                <Leaf className="size-4 text-[#85eb5c]" />
                <p className="mt-7 text-[10px] uppercase tracking-wide text-white/35">Solar today</p>
                <p className="mt-1 text-2xl font-bold">12.4 <span className="text-xs text-white/35">kWh</span></p>
              </div>
              <div className="rounded-lg bg-[#85eb5c] p-4 text-black">
                <BatteryCharging className="size-4" />
                <p className="mt-7 text-[10px] uppercase tracking-wide text-black/55">Self-sufficiency</p>
                <p className="mt-1 text-2xl font-bold">84<span className="text-sm">%</span></p>
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-white/8 bg-white/5 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/65">Today&apos;s energy flow</span>
                <span className="text-[10px] text-[#85eb5c]">+18.2%</span>
              </div>
              <div className="mt-5 flex h-20 items-end gap-1.5">
                {[28, 34, 20, 43, 48, 64, 56, 78, 66, 85, 72, 58, 70, 88, 78, 60].map((height, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-sm bg-[#85eb5c]"
                    style={{ height: `${height}%`, opacity: 0.35 + i / 28 }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-lg border border-white/8 bg-white/5 p-4">
              <TerminalSquare className="size-4 text-[#85eb5c]" />
              <div>
                <p className="text-xs font-bold">4 integrations configured</p>
                <p className="mt-0.5 text-[10px] text-white/35">Telemetry, tariff, charging, authentication</p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-6 -left-6 hidden items-center gap-3 rounded-lg border border-white/10 bg-[#151b17] p-4 shadow-lg sm:flex">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#85eb5c]/10">
              <ShieldCheck className="size-4 text-[#85eb5c]" />
            </span>
            <div>
              <p className="text-xs font-bold">Private production workspace</p>
              <p className="mt-0.5 text-[10px] text-white/40">Access controlled for Lukas</p>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="border-t border-white/8 bg-[#0d110f]">
        <div className="mx-auto grid max-w-7xl gap-0 px-6 py-10 sm:grid-cols-3 lg:px-10">
          <div className="flex gap-4 border-b border-white/8 py-5 sm:border-b-0 sm:border-r">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#85eb5c]/10">
              <Leaf className="size-5 text-[#85eb5c]" />
            </span>
            <div>
              <h2 className="font-bold">Monitor the site</h2>
              <p className="mt-1 text-sm leading-6 text-white/45">See production, consumption, storage, and grid exchange in one place.</p>
            </div>
          </div>
          <div className="flex gap-4 border-b border-white/8 py-5 sm:border-b-0 sm:border-r sm:px-8">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#85eb5c]/10">
              <BatteryCharging className="size-5 text-[#85eb5c]" />
            </span>
            <div>
              <h2 className="font-bold">Control connected systems</h2>
              <p className="mt-1 text-sm leading-6 text-white/45">Operate charging and energy modules from a single private dashboard.</p>
            </div>
          </div>
          <div className="flex gap-4 py-5 sm:pl-8">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#85eb5c]">
              <Zap className="size-5 text-black" />
            </span>
            <div>
              <h2 className="font-bold">Manage the stack</h2>
              <p className="mt-1 text-sm leading-6 text-white/45">Search compatible equipment and inspect integration health from administration.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7 text-xs text-white/30 lg:px-10">
        <span>© 2026 Voltida Production Build</span>
        <span>Private energy management platform</span>
      </footer>
    </main>
  );
}
