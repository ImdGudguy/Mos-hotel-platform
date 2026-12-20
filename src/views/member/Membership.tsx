"use client";
import { useState } from "react";
import { useRunAct, useStore } from "@/lib/store";
import { addDays, available, diffDays, expiredPoints, expiringSoon, fmtDate, gstOn, heldPoints, inr, pts, purchase, rule, usedPoints } from "@/lib/engine";
import { go, type Route } from "@/lib/router";
import { Badge, Button, Card, cx, Notice, PageTitle, Stat, Table } from "@/components/ui";
import type { LedgerType } from "@/lib/types";

type Product = "membership" | "topup" | "renewal";

export function Plans() {
  const { s, t } = useStore();
  const m = s.member.membership;
  const active = m?.status === "active";
  const daysLeft = m ? diffDays(s.today, m.end) : 0;
  const cards: { p: Product; title: string; price: number; points: number; note: string; enabled: boolean; why?: string }[] = [
    { p: active || m ? "renewal" : "membership", title: active || m ? t("renewal") : t("annual"), price: rule(s, active || m ? "renewal_price" : "membership_price"), points: rule(s, active || m ? "renewal_points" : "membership_points"), note: active || m ? t("renewalValid") : t("validFor"), enabled: true },
    { p: "topup", title: t("topup"), price: rule(s, "topup_price"), points: rule(s, "topup_points"), note: t("topupValid"), enabled: active, why: active ? undefined : t("needMembership") },
  ];
  return (
    <div>
      <PageTitle
        title={t("plansTitle")}
        sub={m ? (
          <span>
            {active ? `${t("activeUntil")} ${fmtDate(m.end, s.lang)}` : `${t("expired")} ${fmtDate(m.end, s.lang)}`} {active && <Badge tone="emerald">{t("member")}</Badge>}
          </span>
        ) : undefined}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((c) => (
          <Card key={c.p} className={cx("flex flex-col p-6", c.p !== "topup" && "border-brand-300 ring-1 ring-brand-200")}>
            <div className="text-sm font-semibold uppercase tracking-wide text-brand-700">{c.title}</div>
            <div className="mt-2 text-3xl font-extrabold">{inr(c.price)} <span className="text-base font-semibold text-stone-500">+ GST</span></div>
            <div className="mt-1 text-lg font-bold text-stone-800">{pts(c.points)} {t("points")}</div>
            <p className="mt-2 flex-1 text-sm text-stone-600">{c.note}</p>
            {c.p === "topup" && active && daysLeft <= rule(s, "topup_cutoff_days") && (
              <div className="mt-3"><Notice>{t("topupWarn")} {fmtDate(m!.end, s.lang)}</Notice></div>
            )}
            {c.why && <p className="mt-3 text-sm text-stone-500">{c.why}</p>}
            <Button className="mt-4" disabled={!c.enabled} onClick={() => go(`/checkout/${c.p}`)}>{t("buy")}</Button>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-xs text-stone-500">
        {pts(rule(s, "single_night_points"))} {t("points")} = 1 {t("night")} · {pts(rule(s, "consecutive_points"))} {t("points")} / {t("night")} (2+ {t("nights")}).
      </p>
    </div>
  );
}

export function Checkout({ route }: { route: Route }) {
  const { s, t } = useStore();
  const run = useRunAct();
  const product = (route.path[1] ?? "membership") as Product;
  const [method, setMethod] = useState<"UPI" | "Card" | "Net banking">("UPI");
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const price = rule(s, `${product}_price`);
  const points = rule(s, `${product}_points`);
  const gst = gstOn(s, price);
  const title = product === "membership" ? t("annual") : product === "topup" ? t("topup") : t("renewal");

  if (done) {
    const pay = s.payments.find((p) => p.id === done);
    return (
      <Card className="mx-auto max-w-md p-6 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-2xl text-emerald-700">✓</div>
        <h1 className="mt-3 text-xl font-bold">{t("paid")}</h1>
        <p className="mt-1 text-stone-600"><b>{pts(points)}</b> {t("pointsCredited")}</p>
        {pay && <p className="mt-2 text-xs text-stone-500">{t("invoice")}: {pay.invoiceNo} · {inr(pay.total)}</p>}
        <div className="mt-5 flex justify-center gap-2">
          <Button variant="secondary" onClick={() => go("/wallet")}>{t("goWallet")}</Button>
          <Button onClick={() => go("/search")}>{t("findHotel")}</Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <PageTitle title={t("checkout")} sub={title} />
      <Card className="p-5">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span>{title} · {pts(points)} {t("points")}</span><span>{inr(price)}</span></div>
          <div className="flex justify-between text-stone-600"><span>{t("gst")} ({rule(s, "gst_pct")}%)</span><span>{inr(gst)}</span></div>
          <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold"><span>{t("total")}</span><span>{inr(price + gst)}</span></div>
        </div>
        <p className="mt-3 text-xs text-stone-500">
          {product === "topup" && s.member.membership ? `${t("expires")}: ${fmtDate(s.member.membership.end, s.lang)}` : `${t("expires")}: ${fmtDate(addDays(s.today, rule(s, "membership_days") - 1), s.lang)}`}
        </p>
        <div className="mt-5">
          <div className="mb-2 text-xs font-semibold text-stone-600">{t("payWith")}</div>
          <div className="grid grid-cols-3 gap-2">
            {(["UPI", "Card", "Net banking"] as const).map((m) => (
              <button key={m} onClick={() => setMethod(m)} className={cx("rounded-lg border px-2 py-2.5 text-sm font-semibold", method === m ? "border-brand-500 bg-brand-50 text-brand-800" : "border-stone-300")}>
                {m}
              </button>
            ))}
          </div>
        </div>
        {err && <div className="mt-3"><Notice tone="rose">{err}</Notice></div>}
        <Button
          className="mt-5 w-full"
          onClick={() => {
            const r = run((d) => purchase(d, product, method));
            if (r.err) setErr(r.err);
            else setDone(r.val as string);
          }}
        >
          {t("payNow")} {inr(price + gst)}
        </Button>
        <p className="mt-3 text-center text-xs text-stone-500">{t("paySim")}</p>
      </Card>
    </div>
  );
}

const LT_TONE: Record<LedgerType, "emerald" | "amber" | "sky" | "stone" | "rose" | "violet"> = {
  credit: "emerald", hold: "amber", release: "sky", debit: "stone", expire: "rose", adjust: "violet",
};

export function Wallet() {
  const { s, t } = useStore();
  const lots = [...s.lots].sort((a, b) => a.expires.localeCompare(b.expires));
  return (
    <div>
      <PageTitle title={t("wallet")} sub={t("spendOrder")} right={<Button onClick={() => go("/plans")}>{s.member.membership ? t("topup") : t("joinNow")}</Button>} />
      {!s.lots.length && <div className="mb-4"><Notice tone="sky">{t("noPoints")}</Notice></div>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label={t("availablePts")} value={pts(available(s))} tone="brand" />
        <Stat label={t("heldPts")} value={pts(heldPoints(s))} tone="amber" />
        <Stat label={t("expiringPts")} value={pts(expiringSoon(s))} tone={expiringSoon(s) > 0 ? "rose" : undefined} />
        <Stat label={t("usedPts")} value={pts(usedPoints(s))} />
        <Stat label={t("expiredPts")} value={pts(expiredPoints(s))} />
      </div>

      <h2 className="mb-2 mt-8 text-lg font-bold">{t("lots")}</h2>
      <Card>
        <Table
          head={[t("source"), t("credited"), t("remaining"), t("expires")]}
          rows={lots.map((l) => [
            t(`src_${l.source}`),
            pts(l.points),
            <b key="r">{pts(l.remaining)}</b>,
            l.expires < s.today ? <Badge key="e" tone="rose">{t("expired")} {fmtDate(l.expires, s.lang)}</Badge> : fmtDate(l.expires, s.lang),
          ])}
          empty="—"
        />
      </Card>

      <h2 className="mb-2 mt-8 text-lg font-bold">{t("history")}</h2>
      <Card>
        <Table
          head={["", t("pointsCap"), "Ref", ""]}
          rows={s.ledger.map((e) => [
            <div key="d"><Badge tone={LT_TONE[e.type]}>{t(`lt_${e.type}`)}</Badge><div className="mt-1 text-xs text-stone-500">{fmtDate(e.ts.slice(0, 10), s.lang)}</div></div>,
            <span key="p" className={cx("font-bold tabular-nums", e.type === "debit" ? "text-stone-500" : e.points > 0 ? "text-emerald-700" : "text-rose-700")}>{e.points > 0 ? "+" : ""}{pts(e.points)}</span>,
            <span key="r" className="font-mono text-xs">{e.ref}</span>,
            <span key="n" className="text-xs text-stone-600">{e.note}</span>,
          ])}
          empty="—"
        />
      </Card>
    </div>
  );
}
