"use client";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { expiringSoon, myReferrals, fmtDate, inr, pts } from "@/lib/engine";
import { go } from "@/lib/router";
import type { State } from "@/lib/types";
import type { TKey } from "@/lib/i18n";
import { cx } from "./ui";

type Note = { ts: string; key: TKey; detail: string; link: string };

// What the member would receive on SMS and WhatsApp, also kept in-app.
function notesFor(s: State): Note[] {
  const out: Note[] = [];
  const hotel = (id: string) => s.hotels.find((h) => h.id === id)?.name[s.lang] ?? "";
  for (const p of s.payments.filter((x) => x.memberName === s.member.name && x.type !== "booking_cash")) {
    if (p.type === "refund") continue;
    out.push({ ts: p.ts, key: "n_paid", detail: `${inr(p.total)} · ${p.invoiceNo}`, link: "/wallet" });
  }
  for (const b of s.bookings.filter((x) => x.memberId === "me")) {
    for (const e of b.history) {
      const key = `n_${e.status}` as TKey;
      if (e.status === "cancel_requested" || e.status === "no_show" || e.status === "hotel_failure") continue;
      out.push({ ts: e.ts, key, detail: `${hotel(b.hotelId)} · ${fmtDate(b.checkIn, s.lang)} · ${b.id}`, link: `/booking/${b.id}` });
    }
  }
  for (const e of s.ledger.filter((x) => x.type === "expire")) out.push({ ts: e.ts, key: "n_expired", detail: `${pts(Math.abs(e.points))}`, link: "/wallet" });
  for (const r of myReferrals(s)) {
    if (r.status === "cancelled") continue;
    out.push({ ts: `${r.joined}T10:00:00`, key: "n_refWaiting", detail: r.friendName.split(" ")[0], link: "/refer" });
    if (r.gaveOwner === "given") out.push({ ts: `${r.due}T09:00:00`, key: "n_refDone", detail: r.friendName.split(" ")[0], link: "/wallet" });
  }
  const soon = expiringSoon(s);
  if (soon > 0) out.push({ ts: `${s.today}T08:00:00`, key: "n_expiring", detail: `${pts(soon)}`, link: "/wallet" });
  for (const k of s.tickets.filter((x) => (x.owner ?? s.accountId) === s.accountId)) for (const r of k.replies) out.push({ ts: r.ts, key: "n_ticket", detail: k.subject, link: "/help" });
  return out.sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, 30);
}

export function NotificationBell() {
  const { s, act, t } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const notes = notesFor(s);
  const unread = notes.filter((n) => n.ts > s.notifSeen).length;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => {
          setOpen((o) => !o);
          if (unread) act((d) => void (d.notifSeen = notes[0]?.ts ?? d.notifSeen));
        }}
        className="relative grid h-9 w-9 place-items-center rounded-full text-white/90 hover:text-white"
        aria-label={`${t("notifications")}${unread ? ` (${unread})` : ""}`}
        aria-expanded={open}
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2 2 0 0 0 4 0" />
        </svg>
        {unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-700 px-1 text-xs font-bold text-white ring-2 ring-white">{unread}</span>}
      </button>
      {open && (
        <div className="fixed inset-x-3 top-16 z-50 max-h-[70vh] overflow-y-auto rounded-2xl bg-white shadow-[var(--shadow-lift)] ring-1 ring-gold-200/70 sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 text-stone-900 sm:w-96">
          <div className="sticky top-0 flex items-center justify-between border-b border-stone-100 bg-white px-4 py-3">
            <span className="font-display text-xl text-brand-800">{t("notifications")}</span>
            <span className="text-xs text-stone-500">SMS · WhatsApp · Email</span>
          </div>
          {!notes.length && <p className="p-5 text-sm text-stone-500">{t("noNotifications")}</p>}
          <ul>
            {notes.map((n, i) => (
              <li key={i}>
                <button onClick={() => { setOpen(false); go(n.link); }} className={cx("flex w-full gap-3 px-4 py-3 text-left hover:bg-ivory", i > 0 && "border-t border-stone-100")}>
                  <span className={cx("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.key === "n_confirmed" || n.key === "n_paid" ? "bg-emerald-500" : n.key.includes("cancel") || n.key.includes("rejected") || n.key === "n_expired" ? "bg-rose-500" : "bg-gold-400")} />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-stone-900">{t(n.key)}</span>
                    <span className="block truncate text-xs text-stone-500">{n.detail}</span>
                    <span className="block text-xs text-stone-400">{fmtDate(n.ts.slice(0, 10), s.lang)} {n.ts.slice(11, 16)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
