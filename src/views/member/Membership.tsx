"use client";
import { useState, type ReactNode } from "react";
import { useRunAct, useStore } from "@/lib/store";
import { available, carryPreview, ruleStatus, diffDays, expiredPoints, expiringSoon, fmtDate, gstOn, heldPoints, inr, nightsLeft, productPoints, productPrice, pts, purchase, rule, ruleOn, termAfter, usedPoints, type Product } from "@/lib/engine";
import { go, type Route } from "@/lib/router";
import { Badge, Button, Card, cx, Notice, PageTitle, Stat, Table } from "@/components/ui";
import type { LedgerType } from "@/lib/types";
import { Tilt } from "@/components/motion";
import { MemberCard } from "@/components/MemberCard";
import { FaqList, faqs } from "./Help";
import { Ico } from "@/components/art";

type PlanCard = { p: Product; title: string; note: ReactNode; enabled: boolean; why?: string; tag?: { text: string; tone: "brand" | "amber" }; featured?: boolean; extra?: ReactNode[] };

export function Plans() {
  const { s, t, b } = useStore();
  const m = s.member.membership;
  const active = m?.status === "active";
  const daysLeft = m ? diffDays(s.today, m.end) : 0;
  const nightRate = Math.max(1, rule(s, "single_night_points"));
  const topupClosed = active && daysLeft < rule(s, "topup_cutoff_days");
  const carry = carryPreview(s);
  const cards: PlanCard[] = [];
  if (!m) {
    if (ruleOn(s, "starter_enabled")) cards.push({ p: "starter", title: t("starterTitle"), note: t("starterNote"), enabled: true, tag: ruleStatus(s, "starter_enabled") === "pending" ? { text: t("proposed"), tone: "amber" } : undefined });
    cards.push({ p: "membership", title: t("annual"), note: t("validFor"), enabled: true, featured: true, tag: { text: t("bestValue"), tone: "brand" } });
  } else {
    const renewExtra: ReactNode[] = [];
    if (active && ruleOn(s, "early_renew_from_expiry"))
      renewExtra.push(b({ en: `Your new year runs to ${fmtDate(termAfter(s, "renewal"))}, so renewing early loses no days.`, hi: `आपका नया साल ${fmtDate(termAfter(s, "renewal"), "hi")} तक चलेगा, जल्दी रिन्यू करने पर कोई दिन नहीं घटता।` }));
    if (active && carry.points > 0)
      renewExtra.push(b({ en: `${pts(carry.points)} unused points carry forward, valid to ${fmtDate(carry.until)}.`, hi: `${pts(carry.points)} बचे पॉइंट्स आगे बढ़ेंगे, ${fmtDate(carry.until, "hi")} तक मान्य।` }));
    else if (active && rule(s, "renew_carry_cap") > 0)
      renewExtra.push(b({ en: `Unused points, up to ${pts(rule(s, "renew_carry_cap"))}, carry forward for ${rule(s, "renew_carry_days")} days.`, hi: `बचे पॉइंट्स, ${pts(rule(s, "renew_carry_cap"))} तक, ${rule(s, "renew_carry_days")} दिन के लिए आगे बढ़ते हैं।` }));
    cards.push({ p: "renewal", title: active ? t("renewEarly") : t("renewal"), note: t("renewalValid"), enabled: true, featured: true, extra: renewExtra });
    cards.push({ p: "topup", title: t("topup"), note: t("topupValid"), enabled: active && !topupClosed, why: !active ? t("needMembership") : topupClosed ? t("err_topupClosed") : undefined });
  }
  return (
    <div>
      <PageTitle
        title={t("plansTitle")}
        sub={m ? (
          <span>
            {active ? `${t("activeUntil")} ${fmtDate(m.end, s.lang)}` : `${t("expired")} ${fmtDate(m.end, s.lang)}`} {active && <Badge tone="emerald">{m.plan === "starter" ? t("starterTitle") : t("member")}</Badge>}
          </span>
        ) : undefined}
      />
      <div className={cx("grid gap-5", cards.length > 2 ? "md:grid-cols-3" : "md:grid-cols-2")}>
        {cards.map((c) => {
          const price = productPrice(s, c.p);
          const points = productPoints(s, c.p);
          return (
            <Card key={c.p} className={cx("relative flex flex-col overflow-hidden p-0", c.featured && "ring-1 ring-gold-300 md:-translate-y-2 shadow-[var(--shadow-lift)]")}>
              {c.tag && <span className="absolute right-4 top-4 z-10"><Badge tone={c.tag.tone}>{c.tag.text}</Badge></span>}
              <div className={cx("flex justify-center px-6 pb-2 pt-8", c.featured ? "bg-[radial-gradient(90%_120%_at_50%_0%,#24603a_0%,#0b2012_75%)] pb-8 pt-14" : "bg-brand-100 pb-8 pt-14")}>
                {c.p === "membership" || c.p === "renewal" ? (
                  <Tilt className="w-full max-w-[300px]"><MemberCard sample={!active} /></Tilt>
                ) : (
                  <div className="grid aspect-[1.6/1] w-full max-w-[260px] place-items-center rounded-2xl border border-brand-800/25 bg-white text-center">
                    <div>
                      <div className="font-display text-5xl text-brand-800">{c.p === "topup" ? "+" : ""}{pts(points)}</div>
                      <div className="text-sm font-semibold text-stone-600">{t("points")}</div>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="text-sm font-semibold text-brand-700">{c.title}</div>
                <div className="mt-2 font-display text-4xl text-brand-800">{inr(price)} <span className="text-base font-semibold text-stone-500">+ GST</span></div>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-lg font-bold text-stone-800">
                  {pts(points)} {t("points")}
                  <span className="text-sm font-medium text-gold-500">· {t("aboutNights")} {Math.floor(points / nightRate)} {t("nightsWord")}</span>
                </div>
                <p className="mt-2 text-sm text-stone-600">{c.note}</p>
                {c.extra?.map((x, i) => (
                  <p key={i} className="mt-2 flex gap-2 text-sm text-brand-800"><Ico name="check" className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />{x}</p>
                ))}
                <div className="flex-1" />
                {c.why && <div className="mt-3"><Notice tone={c.p === "topup" && topupClosed ? "amber" : "sky"}>{c.why}</Notice></div>}
                <Button className="mt-5" variant={c.featured ? "primary" : "secondary"} disabled={!c.enabled} onClick={() => go(`/checkout/${c.p}`)}>{t("buy")}</Button>
              </div>
            </Card>
          );
        })}
      </div>
      <p className="mt-6 flex items-start gap-2 text-sm text-stone-600">
        <Ico name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
        {b({ en: `Changed your mind? Cancel within ${rule(s, "cooling_off_days")} days of joining, before using any points, for a full refund.`, hi: `मन बदल गया? सदस्य बनने के ${rule(s, "cooling_off_days")} दिन के भीतर, कोई पॉइंट इस्तेमाल करने से पहले रद्द करें, पूरा रिफंड।` })}{" "}
        <Badge tone="amber">{t("pendingPolicy")}</Badge>
      </p>
      <section className="mt-14">
        <h2 className="mb-4 text-3xl text-brand-800">{t("planFaq")}</h2>
        <FaqList items={faqs(s).slice(0, 5)} />
      </section>
      <p className="mt-6 text-xs text-stone-500">
        {rule(s, "single_night_points") === rule(s, "consecutive_points")
          ? `${pts(rule(s, "single_night_points"))} ${t("points")} / ${t("night")}.`
          : `${pts(rule(s, "single_night_points"))} ${t("points")} = 1 ${t("night")} · ${pts(rule(s, "consecutive_points"))} ${t("points")} / ${t("night")} (2+ ${t("nights")}).`}
        {ruleOn(s, "peak_enabled") && ` ${t("peakDates")}: ${rule(s, "peak_points_pct")}%.`}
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
  const price = productPrice(s, product);
  const points = productPoints(s, product);
  const gst = gstOn(s, price);
  const title = product === "membership" ? t("annual") : product === "starter" ? t("starterTitle") : product === "topup" ? t("topup") : t("renewal");
  const carry = product === "renewal" ? carryPreview(s) : null;

  if (done) {
    const pay = s.payments.find((p) => p.id === done);
    return (
      <Card className="mx-auto max-w-md p-6 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Ico name="check" className="h-7 w-7" /></div>
        <h1 className="mt-3 text-xl font-bold">{t("paid")}</h1>
        <p className="mt-1 text-stone-600"><b>{pts(points)}</b> {t("pointsCredited")}</p>
        {pay && <p className="mt-2 text-xs text-stone-500">{t("invoice")}: {pay.invoiceNo} · {inr(pay.total)}</p>}
        <div className="mt-5 flex justify-center"><MemberCard className="max-w-[280px]" /></div>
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
        <p className="mt-3 text-xs text-stone-500">{t("expires")}: {fmtDate(termAfter(s, product), s.lang)}</p>
        {carry && carry.points > 0 && <p className="mt-1 text-xs font-medium text-brand-700">+ {pts(carry.points)} {t("points")} {t("lt_carry").toLowerCase()} · {fmtDate(carry.until, s.lang)}</p>}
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
        {err && <div className="mt-3"><Notice tone="rose">{err === "topupClosed" ? t("err_topupClosed") : err}</Notice></div>}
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
  credit: "emerald", hold: "amber", release: "sky", debit: "stone", expire: "rose", adjust: "violet", carry: "sky",
};

export function Wallet() {
  const { s, t } = useStore();
  const lots = [...s.lots].sort((a, b) => a.expires.localeCompare(b.expires));
  return (
    <div>
      <PageTitle title={t("wallet")} sub={t("spendOrder")} right={<Button onClick={() => go("/plans")}>{s.member.membership ? t("topup") : t("joinNow")}</Button>} />
      {!s.lots.length && <div className="mb-4"><Notice tone="sky">{t("noPoints")}</Notice></div>}
      <div className="grid items-center gap-5 md:grid-cols-[minmax(0,22rem)_1fr]">
        {s.member.membership ? <MemberCard /> : <MemberCard sample className="opacity-60 grayscale" />}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat label={t("nightsLeft")} value={nightsLeft(s)} sub={`${pts(rule(s, "single_night_points"))} ${t("points")} / ${t("night")}`} tone="brand" />
          <Stat label={t("heldPts")} value={pts(heldPoints(s))} tone="amber" />
          <Stat label={t("expiringPts")} value={pts(expiringSoon(s))} tone={expiringSoon(s) > 0 ? "rose" : undefined} />
          <Stat label={t("usedPts")} value={pts(usedPoints(s))} />
          <Stat label={t("expiredPts")} value={pts(expiredPoints(s))} />
          <Stat label={t("pointsCap")} value={pts(available(s))} />
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-bold">{t("lots")}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {!lots.length && <Card className="p-4 text-sm text-stone-500">—</Card>}
        {lots.map((l) => {
          const dead = l.expires < s.today;
          const pct = Math.round((l.remaining / l.points) * 100);
          return (
            <Card key={l.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className={cx("grid h-9 w-9 place-items-center rounded-lg", dead ? "bg-stone-100 text-stone-400" : "bg-brand-50 text-brand-700")}><Ico name="card" className="h-4 w-4" /></span>
                  <div>
                    <div className="font-semibold">{t(`src_${l.source}`)}</div>
                    <div className="text-xs text-stone-500">{dead ? <span className="font-semibold text-rose-700">{t("expired")} {fmtDate(l.expires, s.lang)}</span> : `${t("expires")}: ${fmtDate(l.expires, s.lang)}`}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold tabular-nums">{pts(l.remaining)}</div>
                  <div className="text-xs text-stone-500">/ {pts(l.points)}</div>
                </div>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-stone-100">
                <div className={cx("h-full rounded-full", dead ? "bg-stone-300" : "bg-gradient-to-r from-brand-700 to-gold-400")} style={{ width: `${pct}%` }} />
              </div>
            </Card>
          );
        })}
      </div>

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
