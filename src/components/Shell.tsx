"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "./Logo";
import { useStore } from "@/lib/store";
import { addDays, available, fmtDate, pts } from "@/lib/engine";
import { go } from "@/lib/router";
import { PHOTO_CREDITS } from "@/lib/photos";
import { toggleSound, useSound } from "@/lib/sound";
import { NotificationBell } from "./Notifications";
import type { Role } from "@/lib/types";
import { cx, Modal, Button } from "./ui";

const ROLE_HOME: Record<Role, string> = { member: "/", hotel: "/partner", admin: "/admin" };

export function Shell({ children, active }: { children: ReactNode; active: string }) {
  const { s, act, t, reset } = useStore();
  const [demoOpen, setDemoOpen] = useState(false);
  const [policy, setPolicy] = useState<string | null>(null);
  const isMember = s.member.membership?.status === "active";
  const home = s.role === "member" && active === "home";
  const sound = useSound();
  // Over the home photo the header is clear until you scroll.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const memberNav = [
    { to: "/", label: t("home"), key: "home" },
    { to: "/search", label: t("hotels"), key: "search" },
    { to: "/compare", label: `${t("compare")}${s.compare.length ? ` (${s.compare.length})` : ""}`, key: "compare" },
    { to: "/plans", label: t("membership"), key: "plans" },
    { to: "/wallet", label: t("wallet"), key: "wallet" },
    { to: "/bookings", label: t("myBookings"), key: "bookings" },
    { to: "/refer", label: t("referLink"), key: "refer" },
    { to: "/help", label: t("help"), key: "help" },
  ];
  const hotelNav = [
    { to: "/partner", label: t("hp_requests"), key: "partner" },
    { to: "/partner/availability", label: t("hp_availability"), key: "availability" },
    { to: "/partner/settlement", label: t("hp_settlement"), key: "settlement" },
  ];
  const adminNav = [
    { to: "/admin", label: "Dashboard", key: "admin" },
    { to: "/admin/economics", label: "Economics", key: "economics" },
    { to: "/admin/ops", label: "Operations", key: "ops" },
    { to: "/admin/rules", label: "Rules", key: "rules" },
    { to: "/admin/members", label: "Members & points", key: "members" },
    { to: "/admin/hotels", label: "Hotels", key: "hotels" },
    { to: "/admin/payments", label: "Payments", key: "payments" },
    { to: "/admin/settlement", label: "Settlement", key: "asettlement" },
    { to: "/admin/support", label: `Support${s.tickets.filter((k) => k.status !== "resolved").length ? ` (${s.tickets.filter((k) => k.status !== "resolved").length})` : ""}`, key: "support" },
    { to: "/admin/audit", label: "Activity log", key: "audit" },
  ];
  const nav = s.role === "member" ? memberNav : s.role === "hotel" ? hotelNav : adminNav;

  // Phone bottom bar: the five member destinations people use most; Compare
  // stays reachable from search results and carries its own count there.
  const memberTabs = [
    { to: "/", label: t("home"), keys: ["home"], icon: "home" },
    { to: "/search", label: t("hotels"), keys: ["search", "compare"], icon: "search", badge: s.compare.length || 0 },
    { to: "/wallet", label: t("wallet"), keys: ["wallet"], icon: "wallet" },
    { to: "/bookings", label: t("myBookings"), keys: ["bookings"], icon: "bed" },
    { to: "/plans", label: t("membership"), keys: ["plans"], icon: "star" },
  ].map((x) => ({ ...x, key: x.to }));
  const hotelTabs = [
    { to: "/partner", label: t("hp_requests"), keys: ["partner"], icon: "inbox", badge: s.bookings.filter((b) => b.hotelId === s.activeHotelId && b.status === "pending").length },
    { to: "/partner/availability", label: t("hp_availability"), keys: ["availability"], icon: "calendar" },
    { to: "/partner/settlement", label: t("hp_settlement"), keys: ["settlement"], icon: "rupee" },
  ].map((x) => ({ ...x, key: x.to }));

  const switchRole = (r: Role) => {
    act((d) => {
      d.role = r;
      d.staff = null; // the demo switch is not a login
      d.lang = r === "hotel" ? "hi" : "en"; // Hotel portal defaults to Hindi (Section 7)
    });
    go(ROLE_HOME[r]);
  };

  return (
    <div className="min-h-screen">
      <header className={cx("top-0 z-30 text-white transition-colors duration-500", home ? "fixed inset-x-0" : "sticky", home && !scrolled ? "bg-transparent" : "bg-night")}>
        <div className={cx("mx-auto flex items-center gap-3 px-4 py-3 sm:px-8 sm:py-4", s.role === "admin" ? "max-w-7xl" : "max-w-[1500px]")}>
          <button onClick={() => go(ROLE_HOME[s.role])} aria-label="MOS home">
            <Logo light sub={s.role === "member" ? "My Own Space" : s.role === "hotel" ? t("hp_title") : "Admin Panel"} />
          </button>
          <nav className={cx("mx-auto hidden items-center gap-1", s.role !== "admin" && "md:flex")} aria-label="Main">
            {nav.map((n) => (
              <button
                key={n.key}
                onClick={() => go(n.to)}
                className={cx(
                  "relative whitespace-nowrap px-3 py-2 text-sm font-medium transition",
                  n.key === "refer" && "md:hidden xl:block",
                  active === n.key ? "text-gold-200" : "text-white/80 hover:text-white",
                )}
              >
                {n.label}
                {active === n.key && <span className="absolute inset-x-3 -bottom-0.5 h-px bg-gold-400" />}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-3 md:ml-0">
            <button onClick={() => setDemoOpen(true)} className="rounded-[2px] border border-gold-400/60 px-2.5 py-1.5 text-xs font-medium text-gold-200 transition hover:border-gold-300 hover:bg-white/10" aria-label="Demo controls: switch view, date and reset">
              Demo
            </button>
            {s.role === "member" && (
              <button onClick={toggleSound} aria-pressed={sound} aria-label={sound ? "Turn sound off" : "Turn sound on"} title={sound ? "Turn sound off" : "Turn sound on"} className="grid h-9 w-8 place-items-center text-white/85 hover:text-white">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500z" />
                  {sound ? <path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" className="text-gold-300" stroke="currentColor" /> : <path d="M16 9.500l5 5M21 9.500l-5 5" />}
                </svg>
              </button>
            )}
            {s.role === "member" && s.signedIn && (
              <>
                <button onClick={() => go("/wallet")} className="hidden px-2 py-1.5 text-sm font-medium text-gold-200 lg:block">
                  {isMember ? `${pts(available(s))} ${t("points")}` : t("notMember")}
                </button>
                <NotificationBell />
                <button onClick={() => go("/account")} className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 text-xs font-semibold text-gold-200 ring-1 ring-gold-300" aria-label={t("account")}>
                  {s.member.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                </button>
              </>
            )}
            {s.role === "member" && !s.signedIn && (
              <button onClick={() => go("/signin")} className="whitespace-nowrap rounded-[2px] bg-gold-400 px-4 py-2 text-sm font-medium text-brand-900 transition hover:bg-gold-200">
                {t("signIn")}
              </button>
            )}
            {s.role !== "member" && (
              <button onClick={() => { act((d) => void (d.staff = null)); go("/signin"); }} className="whitespace-nowrap px-2 py-2 text-sm font-medium text-white/85 hover:text-white">
                {s.staff ? (s.role === "hotel" ? (s.lang === "hi" ? "साइन आउट" : "Sign out") : "Sign out") : s.lang === "hi" ? "साइन इन" : "Sign in"}
              </button>
            )}
            {s.role !== "admin" && (
              <button
                onClick={() => act((d) => void (d.lang = d.lang === "en" ? "hi" : "en"))}
                className="rounded-[2px] px-2 py-2 text-sm font-medium text-white/85 hover:text-white"
                aria-label="Switch language"
              >
                {s.lang === "en" ? "हिंदी" : "English"}
              </button>
            )}
          </div>
        </div>
        {/* tablet row (member/hotel) and admin's scrolling row */}
        <div className={cx("relative", s.role !== "admin" ? "hidden sm:block md:hidden" : "lg:hidden")}>
          <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 pb-2 [scrollbar-width:none]" aria-label="Sections">
            {nav.map((n) => (
              <button
                key={n.key}
                onClick={() => go(n.to)}
                className={cx("whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium", active === n.key ? "bg-white/10 text-gold-200" : "text-white/75 hover:text-white")}
              >
                {n.label}
              </button>
            ))}
          </nav>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-night sm:hidden" aria-hidden />
        </div>
      </header>

      {s.role === "admin" ? (
        <div className="mx-auto max-w-7xl px-4 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
          <aside className="hidden lg:block">
            <nav className="sticky top-28 space-y-0.5 py-10" aria-label="Admin sections">
              <div className="mb-3 px-3 text-sm font-medium text-gold-500">MOS Admin</div>
              {nav.map((n) => (
                <button
                  key={n.key}
                  onClick={() => go(n.to)}
                  className={cx(
                    "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition",
                    active === n.key ? "bg-brand-800 text-gold-100 shadow-[0_8px_20px_-12px_rgb(20_59_33/0.8)]" : "text-stone-600 hover:bg-white hover:text-brand-800",
                  )}
                >
                  {n.label}
                  {active === n.key && <span className="h-1.5 w-1.5 rotate-45 bg-gold-300" />}
                </button>
              ))}
            </nav>
          </aside>
          <main className="min-w-0 py-6 sm:py-10">{children}</main>
        </div>
      ) : (
        <main className={home ? "" : "mx-auto max-w-6xl px-4 py-6 sm:py-10"}>{children}</main>
      )}

      {s.role !== "admin" && (
        <nav
          className="fixed inset-x-0 bottom-0 z-40 border-t border-gold-200/70 bg-white pb-[env(safe-area-inset-bottom)] sm:hidden"
          aria-label="Main"
        >
          <div className="flex">
            {(s.role === "member" ? memberTabs : hotelTabs).map((n) => {
              const on = n.keys.includes(active);
              return (
                <button
                  key={n.key}
                  onClick={() => go(n.to)}
                  className={cx("relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium", on ? "text-brand-800" : "text-stone-500")}
                >
                  {on && <span className="absolute top-0 h-[2px] w-8 rounded-full bg-gold-400" />}
                  <Icon name={n.icon} />
                  <span className="max-w-full truncate px-1">{n.label}</span>
                  {n.badge ? <span className="absolute right-1/4 top-1 rounded-full bg-brand-700 px-1.5 text-[10px] text-white">{n.badge}</span> : null}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {s.role === "admin" ? (
        <footer className="mx-auto max-w-7xl px-4 pb-10 pt-4 text-xs text-stone-500 lg:pl-[276px]">MOS Admin Panel · Prototype v0.3 · requirement v1.3 with the December 2026 gap review</footer>
      ) : (
        <footer className={cx("bg-night text-brand-100", !home && "mt-16")}>
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 pb-28 sm:grid-cols-2 sm:pb-12 lg:grid-cols-4">
            <div>
              <Logo light />
              <p className="mt-2 text-sm text-brand-100/75">{s.lang === "hi" ? "वाराणसी, अयोध्या, प्रयागराज और लखनऊ में सदस्यता आधारित होटल ठहराव।" : "Membership hotel stays in Varanasi, Ayodhya, Prayagraj and Lucknow."}</p>
            </div>
            <div>
              <div className="eyebrow !text-gold-300">{s.lang === "hi" ? "मदद" : "Help"}</div>
              <ul className="mt-3 space-y-2 text-sm">
                <li>{s.lang === "hi" ? "WhatsApp सहायता (नंबर लॉन्च पर)" : "WhatsApp support (number at launch)"}</li>
                <li>{s.lang === "hi" ? "हिंदी और अंग्रेज़ी में सहायता" : "Support in Hindi and English"}</li>
                <li><button className="underline-offset-4 hover:underline" onClick={() => go("/help")}>{t("faqs")}</button></li>
                <li><button className="underline-offset-4 hover:underline" onClick={() => go("/bookings")}>{t("myBookings")}</button></li>
                <li><button className="underline-offset-4 hover:underline" onClick={() => go("/refer")}>{t("referLink")}</button></li>
              </ul>
            </div>
            <div>
              <div className="eyebrow !text-gold-300">{s.lang === "hi" ? "नीतियां" : "Policies"}</div>
              <ul className="mt-3 space-y-2 text-sm">
                {(s.lang === "hi"
                  ? ["सदस्यता की शर्तें", "कैंसलेशन और रिफंड", "प्राइवेसी नीति", "शिकायत अधिकारी"]
                  : ["Membership terms", "Cancellation and refunds", "Privacy policy", "Grievance officer"]
                ).map((x) => (
                  <li key={x}><button className="underline-offset-4 hover:underline" onClick={() => setPolicy(x)}>{x}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <div className="eyebrow !text-gold-300">{s.lang === "hi" ? "भरोसा" : "Trust"}</div>
              <ul className="mt-3 space-y-2 text-sm">
                <li>{s.lang === "hi" ? "हर भुगतान पर GST इनवॉइस" : "GST invoice on every payment"}</li>
                <li>{s.lang === "hi" ? "सुरक्षित भुगतान: UPI, कार्ड, नेट बैंकिंग" : "Secure payments: UPI, cards, net banking"}</li>
                <li>{s.lang === "hi" ? "MOS टीम द्वारा जांचे गए होटल" : "Hotels checked by the MOS team"}</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10">
            <div className="mx-auto max-w-6xl space-y-1 px-4 py-4 text-xs text-brand-100/60">
              <div>© MOS · Prototype v0.3 for requirement v1.3 · {t("prototype")} {t("illustrative")}</div>
              <div>
                Photos: <a className="underline underline-offset-2" href={PHOTO_CREDITS.unsplash} target="_blank" rel="noreferrer">Unsplash</a> · Ram ki Paidi, Ayodhya by{" "}
                <a className="underline underline-offset-2" href={PHOTO_CREDITS.ayodhya.page} target="_blank" rel="noreferrer">{PHOTO_CREDITS.ayodhya.author}</a>,{" "}
                <a className="underline underline-offset-2" href={PHOTO_CREDITS.ayodhya.licenseUrl} target="_blank" rel="noreferrer">{PHOTO_CREDITS.ayodhya.license}</a>, via Wikimedia Commons
              </div>
            </div>
          </div>
        </footer>
      )}

      <Modal open={!!policy} onClose={() => setPolicy(null)} title={policy ?? ""}>
        <p className="text-sm text-stone-700">
          {s.lang === "hi"
            ? "यह नीति अभी ड्राफ्ट है और लॉन्च से पहले MOS और कानूनी सलाहकार द्वारा मंज़ूर की जाएगी।"
            : "This policy is a draft. MOS and its legal and tax advisers will approve the final text before launch."}
        </p>
      </Modal>

      <Modal open={demoOpen} onClose={() => setDemoOpen(false)} title="Demo controls">
        <p className="mb-4 text-sm text-stone-600">{t("prototype")}</p>
        <div className="mb-2 text-sm font-medium">View the site as</div>
        <div className="mb-6 grid gap-2 sm:grid-cols-3">
          {(["member", "hotel", "admin"] as Role[]).map((r) => (
            <Button key={r} size="sm" variant={s.role === r ? "primary" : "secondary"} onClick={() => { setDemoOpen(false); switchRole(r); }}>
              {r === "member" ? "Member site" : r === "hotel" ? "Hotel portal" : "MOS Admin"}
            </Button>
          ))}
        </div>
        <div className="mb-1 text-sm font-medium">Demo date: {fmtDate(s.today)}</div>
        <p className="mb-3 text-sm text-stone-600">
          Move the simulated date to see points expire, bookings reach their dates, and reminders trigger. These controls exist only in the prototype.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[1, 7, 30, 365].map((n) => (
            <Button key={n} variant="secondary" onClick={() => act((d) => void (d.today = addDays(d.today, n)))}>
              +{n} day{n > 1 ? "s" : ""}
            </Button>
          ))}
        </div>
        <Button
          variant="danger"
          className="mt-4 w-full"
          onClick={() => {
            reset();
            try { localStorage.removeItem("mos-keys"); for (const k of Object.keys(localStorage)) if (k.startsWith("mos-nights")) localStorage.removeItem(k); } catch {}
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

const ICONS: Record<string, string> = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  search: "M11 4a7 7 0 1 0 4.4 12.4L20 21l1-1-4.6-4.6A7 7 0 0 0 11 4zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z",
  wallet: "M4 6h14a2 2 0 0 1 2 2v1h-5a3 3 0 0 0 0 6h5v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm11 5h6v2h-6a1 1 0 0 1 0-2z",
  bed: "M3 6h2v6h6V8h7a3 3 0 0 1 3 3v7h-2v-3H5v3H3zm4 1a2 2 0 1 1 0 4 2 2 0 0 1 0-4z",
  star: "m12 3 2.6 5.6 6.1.6-4.6 4.1 1.3 6L12 16.3 6.6 19.3l1.3-6L3.3 9.2l6.1-.6z",
  inbox: "M4 4h16l2 9v6a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-6zm1.6 2-1.4 7H8l1 2h6l1-2h3.8l-1.4-7z",
  calendar: "M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2zm-2 8v9h14v-9z",
  rupee: "M6 3h12v2h-4.2c.6.6 1 1.3 1.1 2H18v2h-3.1c-.4 2.3-2.4 4-4.9 4h-.6l6 7h-2.7l-6-7V11h3.3c1.3 0 2.4-.8 2.8-2H6V7h6.7c-.4-1.2-1.5-2-2.8-2H6z",
};
function Icon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}
