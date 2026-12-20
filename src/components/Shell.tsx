"use client";
import { useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { addDays, available, fmtDate, pts } from "@/lib/engine";
import { go } from "@/lib/router";
import type { Role } from "@/lib/types";
import { cx, Modal, Button } from "./ui";

const ROLE_HOME: Record<Role, string> = { member: "/", hotel: "/partner", admin: "/admin" };

export function Shell({ children, active }: { children: ReactNode; active: string }) {
  const { s, act, t, reset } = useStore();
  const [demoOpen, setDemoOpen] = useState(false);
  const isMember = s.member.membership?.status === "active";

  const memberNav = [
    { to: "/", label: t("home"), key: "home" },
    { to: "/search", label: t("hotels"), key: "search" },
    { to: "/compare", label: `${t("compare")}${s.compare.length ? ` (${s.compare.length})` : ""}`, key: "compare" },
    { to: "/plans", label: t("membership"), key: "plans" },
    { to: "/wallet", label: t("wallet"), key: "wallet" },
    { to: "/bookings", label: t("myBookings"), key: "bookings" },
  ];
  const hotelNav = [
    { to: "/partner", label: t("hp_requests"), key: "partner" },
    { to: "/partner/availability", label: t("hp_availability"), key: "availability" },
    { to: "/partner/settlement", label: t("hp_settlement"), key: "settlement" },
  ];
  const adminNav = [
    { to: "/admin", label: "Dashboard", key: "admin" },
    { to: "/admin/ops", label: "Operations", key: "ops" },
    { to: "/admin/rules", label: "Rules", key: "rules" },
    { to: "/admin/members", label: "Members & points", key: "members" },
    { to: "/admin/hotels", label: "Hotels", key: "hotels" },
    { to: "/admin/payments", label: "Payments", key: "payments" },
    { to: "/admin/settlement", label: "Settlement", key: "asettlement" },
    { to: "/admin/audit", label: "Activity log", key: "audit" },
  ];
  const nav = s.role === "member" ? memberNav : s.role === "hotel" ? hotelNav : adminNav;

  const switchRole = (r: Role) => {
    act((d) => {
      d.role = r;
      d.lang = r === "hotel" ? "hi" : "en"; // Hotel portal defaults to Hindi (Section 7)
    });
    go(ROLE_HOME[r]);
  };

  return (
    <div className="min-h-screen">
      {/* Demo bar: only exists in the prototype */}
      <div className="bg-stone-900 text-stone-100">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-xs">
          <span className="font-semibold text-amber-300">PROTOTYPE</span>
          <span className="hidden text-stone-300 md:inline">{t("prototype")}</span>
          <div className="ml-auto flex items-center gap-1 rounded-lg bg-stone-800 p-0.5" role="tablist" aria-label="View as">
            {(["member", "hotel", "admin"] as Role[]).map((r) => (
              <button
                key={r}
                onClick={() => switchRole(r)}
                className={cx("rounded-md px-2.5 py-1 font-semibold", s.role === r ? "bg-white text-stone-900" : "text-stone-300 hover:text-white")}
              >
                {r === "member" ? "Member site" : r === "hotel" ? "Hotel portal" : "MOS Admin"}
              </button>
            ))}
          </div>
          <button onClick={() => setDemoOpen(true)} className="rounded-md border border-stone-600 px-2 py-1 font-semibold hover:bg-stone-800">
            Demo date: {fmtDate(s.today)}
          </button>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <button onClick={() => go(ROLE_HOME[s.role])} className="flex items-center gap-2" aria-label="MOS home">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-sm font-black tracking-tight text-white">MOS</span>
            <span className="hidden text-sm font-semibold leading-tight text-stone-700 sm:block">
              {s.role === "member" ? "Hotel Stays" : s.role === "hotel" ? t("hp_title") : "Admin Panel"}
            </span>
          </button>
          <div className="ml-auto flex items-center gap-2">
            {s.role === "member" && (
              <button onClick={() => go("/wallet")} className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800">
                {isMember ? `${pts(available(s))} ${t("points")}` : t("notMember")}
              </button>
            )}
            {s.role !== "admin" && (
              <button
                onClick={() => act((d) => void (d.lang = d.lang === "en" ? "hi" : "en"))}
                className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-bold"
                aria-label="Switch language"
              >
                {s.lang === "en" ? "हिंदी" : "English"}
              </button>
            )}
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 pb-2" aria-label="Main">
          {nav.map((n) => (
            <button
              key={n.key}
              onClick={() => go(n.to)}
              className={cx("whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold", active === n.key ? "bg-brand-50 text-brand-800" : "text-stone-600 hover:bg-stone-100")}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>

      <footer className="mx-auto max-w-6xl px-4 pb-10 pt-4 text-xs text-stone-500">
        MOS · Varanasi · Ayodhya · Prayagraj · Lucknow · Prototype v0.1 for requirement v1.3
      </footer>

      <Modal open={demoOpen} onClose={() => setDemoOpen(false)} title="Demo controls">
        <p className="mb-4 text-sm text-stone-600">
          Move the simulated date to see points expire, bookings reach their dates, and reminders trigger. These controls exist only in the prototype.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[1, 7, 30, 365].map((n) => (
            <Button key={n} variant="secondary" onClick={() => act((d) => void (d.today = addDays(d.today, n)))}>
              +{n} day{n > 1 ? "s" : ""}
            </Button>
          ))}
        </div>
        <div className="mt-4 rounded-lg bg-stone-100 p-3 text-sm">Current demo date: <b>{fmtDate(s.today)}</b></div>
        <Button
          variant="danger"
          className="mt-4 w-full"
          onClick={() => {
            reset();
            setDemoOpen(false);
            go("/");
          }}
        >
          Reset all demo data
        </Button>
      </Modal>
    </div>
  );
}
