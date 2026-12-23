"use client";
import { useEffect, useState, type ReactNode } from "react";
import { useRunAct, useStore } from "@/lib/store";
import { addDays, available, carryPreview, launchLeft, ruleStatus, diffDays, expiredPoints, expiringSoon, fmtDate, gstOn, heldPoints, inr, nightsLeft, productPoints, productPrice, pts, purchase, rule, ruleOn, termAfter, usedPoints, type Product } from "@/lib/engine";
import { findReferrer } from "@/lib/accounts";
import { go, type Route } from "@/lib/router";
import { nightsIn } from "@/components/Offers";
import { Badge, Button, Card, cx, Field, inputCls, Notice, PageTitle, Table } from "@/components/ui";
import type { LedgerType } from "@/lib/types";
import { play } from "@/lib/sound";
import { calm, Tilt, useCount, useRest } from "@/components/motion";
import { MemberCard } from "@/components/MemberCard";
import { FaqList, faqs } from "./Help";
import type { TKey } from "@/lib/i18n";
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
  const invited = !m && s.refCode ? findReferrer(s, s.refCode) : null;
  const seats = launchLeft(s);
  if (!m) {
    if (seats > 0) cards.push({ p: "launch", title: t("launchTitle"), enabled: true, tag: { text: b({ en: `${seats} of ${rule(s, "launch_seats")} left`, hi: `${rule(s, "launch_seats")} में से ${seats} बचे` }), tone: "amber" },
      note: b({ en: `Varanasi only, within ${rule(s, "launch_days")} days, outside peak dates.`, hi: `सिर्फ वाराणसी, ${rule(s, "launch_days")} दिन के अंदर, पीक तारीखों को छोड़कर।` }) });
    cards.push({ p: "membership", title: t("annual"), note: t("validFor"), enabled: true, featured: true, tag: { text: t("bestValue"), tone: "brand" } });
    if (ruleOn(s, "starter_enabled")) cards.push({ p: "starter", title: t("starterTitle"), note: t("starterNote"), enabled: true, tag: ruleStatus(s, "starter_enabled") === "pending" ? { text: t("proposed"), tone: "amber" } : undefined });
  } else {
    const renewExtra: ReactNode[] = [];
    if (active && ruleOn(s, "early_renew_from_expiry"))
      renewExtra.push(b({ en: `Your new year runs to ${fmtDate(termAfter(s, "renewal"))}, so renewing early loses no days.`, hi: `आपका नया साल ${fmtDate(termAfter(s, "renewal"), "hi")} तक चलेगा, जल्दी रिन्यू करने पर कोई दिन नहीं घटता।` }));
    else if (active)
      renewExtra.push(b({ en: `Your new year starts the day you pay and runs to ${fmtDate(termAfter(s, "renewal"))}. Nights you already have keep their own dates.`, hi: `नया साल भुगतान के दिन से शुरू होकर ${fmtDate(termAfter(s, "renewal"), "hi")} तक चलेगा। पुरानी रातों की तारीखें वही रहेंगी।` }));
    if (rule(s, "renew_gift_points") > 0)
      renewExtra.push(b({ en: "One free night from MOS as thanks.", hi: "धन्यवाद के रूप में MOS की ओर से एक मुफ्त रात।" }));
    if (active && carry.points > 0)
      renewExtra.push(b({ en: `${pts(carry.points)} unused points carry forward, valid to ${fmtDate(carry.until)}.`, hi: `${pts(carry.points)} बचे पॉइंट्स आगे बढ़ेंगे, ${fmtDate(carry.until, "hi")} तक मान्य।` }));
    else if (active && rule(s, "renew_carry_cap") > 0)
      renewExtra.push(b({ en: `Unused points, up to ${pts(rule(s, "renew_carry_cap"))}, carry forward for ${rule(s, "renew_carry_days")} days.`, hi: `बचे पॉइंट्स, ${pts(rule(s, "renew_carry_cap"))} तक, ${rule(s, "renew_carry_days")} दिन के लिए आगे बढ़ते हैं।` }));
    cards.push({ p: "renewal", title: m.plan === "launch" ? t("moveAnnual") : active ? t("renewEarly") : t("renewal"), note: t("renewalValid"), enabled: true, featured: true, extra: renewExtra });
    if (m.plan !== "launch") cards.push({ p: "topup", title: t("topup"), note: t("topupValid"), enabled: active && !topupClosed, why: !active ? t("needMembership") : topupClosed ? t("err_topupClosed") : undefined });
  }
  return (
    <div>
      <PageTitle
        title={t("plansTitle")}
        sub={m ? (
          <span>
            {active ? `${t("activeUntil")} ${fmtDate(m.end, s.lang)}` : `${t("expired")} ${fmtDate(m.end, s.lang)}`} {active && <Badge tone="emerald">{m.plan === "launch" ? t("launchTitle") : m.plan === "starter" ? t("starterTitle") : t("member")}</Badge>}
          </span>
        ) : undefined}
      />
      {invited && typeof invited !== "string" && (
        <div className="mb-6"><Notice tone="emerald">{b({ en: `${invited.name.split(" ")[0]} invited you. Join the annual plan and you each get a free night.`, hi: `${invited.name.split(" ")[0]} ने आपको बुलाया है। वार्षिक प्लान लें, दोनों को एक-एक रात मुफ्त।` })}</Notice></div>
      )}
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
                      <div className="font-display text-6xl text-brand-800">{c.p === "topup" ? "+" : ""}{c.p === "topup" ? pts(points) : nightsIn(s, c.p)}</div>
                      <div className="mt-1 font-semibold text-stone-600">{c.p === "topup" ? t("points") : t("nightsWord")}</div>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="text-sm font-semibold text-brand-700">{c.title}</div>
                <div className="mt-2 font-display text-4xl text-brand-800">{inr(price)} <span className="text-base font-semibold text-stone-500">+ GST</span></div>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-lg font-bold text-stone-800">
                  {c.p === "topup" ? `${pts(points)} ${t("points")}` : `${nightsIn(s, c.p)} ${t("nightsWord")}`}
                  <span className="text-sm font-medium text-stone-600">{c.p === "topup" ? `${t("aboutNights")} ${Math.floor(points / nightRate)} ${t("nightsWord")}` : b({ en: `kept as ${pts(points)} points`, hi: `${pts(points)} पॉइंट्स के रूप में` })}</span>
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
  const { b } = useStore();
  const [code, setCode] = useState(product === "membership" ? s.refCode : "");
  const friend = code.trim() ? findReferrer(s, code) : null;
  const deal = product === "topup" ? null : [
    b({ en: `${nightsIn(s, product)} nights of stay, sold to you by MOS. One room, up to 2 guests.`, hi: `${nightsIn(s, product)} रातों का ठहराव, जो MOS आपको बेचता है। एक कमरा, 2 मेहमान तक।` }),
    product === "launch"
      ? b({ en: "Varanasi only, and not on peak dates such as New Year week or Mahashivratri.", hi: "सिर्फ वाराणसी, और नव वर्ष सप्ताह या महाशिवरात्रि जैसी पीक तारीखों पर नहीं।" })
      : b({ en: "Any partner hotel in four cities. A peak night counts as one and a half.", hi: "चारों शहरों का कोई भी पार्टनर होटल। पीक रात डेढ़ रात गिनी जाती है।" }),
    b({ en: `Use them by ${fmtDate(termAfter(s, product))}. Unused nights end that day.`, hi: `${fmtDate(termAfter(s, product), "hi")} तक इस्तेमाल करें। बची रातें उस दिन खत्म हो जाती हैं।` }),
    b({ en: "Nights cannot be sold, passed on or turned into cash.", hi: "रातों को बेचा, किसी को दिया या नकद में बदला नहीं जा सकता।" }),
    ...(product === "renewal" ? [] : [b({ en: `Full refund within ${rule(s, "cooling_off_days")} days if you have not used any.`, hi: `कोई रात इस्तेमाल न की हो तो ${rule(s, "cooling_off_days")} दिन में पूरा रिफंड।` })]),
  ];
  const title = product === "launch" ? t("launchTitle") : product === "membership" ? t("annual") : product === "starter" ? t("starterTitle") : product === "topup" ? t("topup") : t("renewal");
  const carry = product === "renewal" ? carryPreview(s) : null;

  if (done) {
    const pay = s.payments.find((p) => p.id === done);
    return <CardMade points={points} total={available(s)} invoice={pay ? `${pay.invoiceNo}, ${inr(pay.total)}` : undefined} />;
  }

  return (
    <div className="mx-auto max-w-md">
      <PageTitle title={t("checkout")} sub={title} />
      <Card className="p-5">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span>{title}, {product === "topup" ? `${pts(points)} ${t("points")}` : `${nightsIn(s, product)} ${t("nightsWord")}`}</span><span>{inr(price)}</span></div>
          <div className="flex justify-between text-stone-600"><span>{t("gst")} ({rule(s, "gst_pct")}%)</span><span>{inr(gst)}</span></div>
          <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold"><span>{t("total")}</span><span>{inr(price + gst)}</span></div>
        </div>
        <p className="mt-3 text-xs text-stone-500">{t("expires")}: {fmtDate(termAfter(s, product), s.lang)}</p>
        {carry && carry.points > 0 && <p className="mt-1 text-xs font-medium text-brand-700">+ {pts(carry.points)} {t("points")} {t("lt_carry").toLowerCase()} · {fmtDate(carry.until, s.lang)}</p>}
        {deal && (
          <div className="mt-5 bg-ivory p-4">
            <div className="font-display text-xl text-brand-800">{b({ en: "What you are buying", hi: "आप क्या खरीद रहे हैं" })}</div>
            <ul className="mt-2 space-y-1.5 text-[15px] leading-snug text-stone-700">{deal.map((x) => <li key={x} className="flex gap-2"><Ico name="check" className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" /><span>{x}</span></li>)}</ul>
          </div>
        )}
        {product === "membership" && ruleOn(s, "ref_enabled") && (
          <div className="mt-5">
            <Field label={b({ en: "Friend's code (optional)", hi: "दोस्त का कोड (वैकल्पिक)" })}>
              <input className={inputCls} value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setErr(null); }} placeholder="ANITA0002" autoCapitalize="characters" autoComplete="off" />
            </Field>
            {friend && <p className={cx("mt-1.5 text-sm", typeof friend === "string" ? "text-rose-700" : "text-emerald-700")}>
              {typeof friend === "string" ? t(`err_${friend}`) : b({ en: `${friend.name.split(" ")[0]}'s code. You each get a free night on ${fmtDate(addDays(s.today, rule(s, "cooling_off_days")))}.`, hi: `${friend.name.split(" ")[0]} का कोड। ${fmtDate(addDays(s.today, rule(s, "cooling_off_days")), "hi")} को दोनों को एक-एक मुफ्त रात।` })}
            </p>}
          </div>
        )}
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
        {err && <div className="mt-3"><Notice tone="rose">{t(`err_${err}` as TKey)}</Notice></div>}
        <Button
          className="mt-5 w-full"
          onClick={() => {
            if (typeof friend === "string") return setErr(friend);
            const r = run((d) => { const id = purchase(d, product, method, friend ?? undefined); d.refCode = ""; return id; });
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

// After payment the card is made in front of you: engraved, stamped with your
// name, then the points pour in.
function CardMade({ points, total, invoice }: { points: number; total: number; invoice?: string }) {
  const { t, b } = useStore();
  const [full, setFull] = useState(() => calm());
  useEffect(() => {
    if (calm()) return;
    const id = setTimeout(() => { setFull(true); play("points"); }, 2700);
    return () => clearTimeout(id);
  }, []);
  const n = useCount(full ? total : total - points, 1900);
  return (
    <section className="full-bleed relative -mb-[88px] -mt-6 overflow-hidden bg-night text-white sm:-mb-[104px] sm:-mt-10">
      <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_42%,rgb(212_172_59/0.22),transparent)]" />
      <div className="relative mx-auto flex min-h-[86svh] max-w-4xl flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="text-[clamp(2.6rem,6vw,5rem)]">{full ? b({ en: "Your card is ready", hi: "आपका कार्ड तैयार है" }) : b({ en: "Making your card", hi: "आपका कार्ड बन रहा है" })}</h1>
        <div className="relative mt-10 w-full max-w-[460px]">
          <Tilt><div className="rise"><MemberCard mint balance={n} className="!max-w-none" /></div></Tilt>
          {!calm() && Array.from({ length: 22 }, (_, i) => <span key={i} className="grain-of-gold" style={{ left: `${14 + ((i * 41) % 70)}%`, animationDelay: `${2.5 + (i % 11) * 0.12}s`, "--dx": `${((i * 53) % 80) - 40}px` } as React.CSSProperties} aria-hidden />)}
        </div>
        <p className="mt-10 text-lg"><b className="font-medium text-gold-200">{t("paid")}.</b> {pts(points)} {t("pointsCredited")}</p>
        {invoice && <p className="mt-1 text-sm text-white/65">{t("invoice")}: {invoice}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="gold" onClick={() => go("/search")}>{t("findHotel")}</Button>
          <Button variant="ghost" className="!text-white hover:!bg-white/10" onClick={() => go("/wallet")}>{t("goWallet")}</Button>
        </div>
      </div>
    </section>
  );
}

const Lamp = ({ lit, held }: { lit: boolean; held?: boolean }) => (
  <svg viewBox="0 0 60 78" className={cx("lamp w-full overflow-visible", !lit && "opacity-45")} aria-hidden>
    {lit && <circle cx="30" cy="34" r="30" fill="url(#lampglow)" className="lamp-glow" opacity={held ? 0.45 : 1} />}
    {lit && <path className="lamp-flame" d="M24 46 Q22 32 30 18 Q38 32 36 46 Q30 51 24 46z" fill={held ? "#d98f3a" : "#ffd36b"} />}
    <ellipse cx="30" cy="48" rx="19" ry="5" fill={lit ? "#c9713a" : "#4d5a4f"} /><path d="M11 48 a19 14 0 0 0 38 0 q-19 8 -38 0z" fill={lit ? "#8a4420" : "#37443a"} />
    {lit && <rect x="26" y="64" width="8" height="14" rx="4" fill="#ffb95a" opacity="0.25" />}
  </svg>
);

// Your remaining nights, as lamps on the river. A used night floats away.
function NightRiver({ nights, held }: { nights: number; held: number }) {
  const { s, b } = useStore();
  const ref = useRest<HTMLDivElement>();
  const [gone, setGone] = useState(0);
  useEffect(() => {
    try {
      const was = Number(localStorage.getItem(`mos-nights-${s.accountId}`) ?? nights);
      if (was > nights && s.member.membership?.status === "active") setGone(Math.min(3, was - nights));
      localStorage.setItem(`mos-nights-${s.accountId}`, String(nights));
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const shown = Math.min(nights, 20);
  return (
    <div ref={ref} className="relative min-h-[250px] flex-1">
      <svg width="0" height="0" className="absolute"><defs><radialGradient id="lampglow"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.8" /><stop offset="0.4" stopColor="#ff9d3c" stopOpacity="0.25" /><stop offset="1" stopColor="#ff9d3c" stopOpacity="0" /></radialGradient></defs></svg>
      <div className="flex items-baseline gap-4">
        <span className="font-display text-[clamp(4.5rem,9vw,8rem)] leading-none text-gold-200 tabular-nums">{nights}</span>
        <span className="max-w-[12ch] text-xl leading-snug text-white/90">{nights === 1 ? b({ en: "night left on your card", hi: "रात आपके कार्ड पर बाकी" }) : b({ en: "nights left on your card", hi: "रातें आपके कार्ड पर बाकी" })}</span>
      </div>
      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(46px,1fr))] gap-x-3 gap-y-2 sm:max-w-[620px]" role="img" aria-label={`${nights}`}>
        {Array.from({ length: shown }, (_, i) => <div key={i} className="drift" style={{ animationDelay: `${-i * 0.7}s` }}><Lamp lit /></div>)}
        {Array.from({ length: Math.min(held, 6) }, (_, i) => <div key={`h${i}`} className="drift"><Lamp lit held /></div>)}
        {!nights && !held && <div><Lamp lit={false} /></div>}
        {Array.from({ length: gone }, (_, i) => <div key={`g${i}`} className="float-away" style={{ animationDelay: `${0.9 + i * 0.6}s` }}><Lamp lit /></div>)}
      </div>
      {nights > shown && <p className="mt-2 text-sm text-white/70">+{nights - shown}</p>}
      {held > 0 && <p className="mt-3 text-sm text-white/75">{b({ en: `${held} dimmed: waiting for a hotel to confirm`, hi: `${held} मंद: होटल की पुष्टि का इंतज़ार` })}</p>}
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
      <section className="full-bleed relative -mt-6 mb-10 overflow-hidden bg-[linear-gradient(180deg,#0b2012_0%,#12382a_60%,#0a2219_100%)] text-white sm:-mt-10">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:pt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="text-[2.6rem] sm:text-6xl">{t("wallet")}</h1>
            <Button variant="gold" onClick={() => go("/plans")}>{s.member.membership ? t("topup") : t("joinNow")}</Button>
          </div>
          <div className="mt-10 flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-16">
            <Tilt className="w-full max-w-[400px] shrink-0">{s.member.membership ? <MemberCard className="!max-w-none" /> : <MemberCard sample className="!max-w-none opacity-60 grayscale" />}</Tilt>
            <NightRiver nights={nightsLeft(s)} held={Math.floor(heldPoints(s) / Math.max(1, rule(s, "single_night_points")))} />
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-white/20 pt-6 sm:grid-cols-4">
            {[[t("heldPts"), heldPoints(s)], [t("expiringPts"), expiringSoon(s)], [t("usedPts"), usedPoints(s)], [t("expiredPts"), expiredPoints(s)]].map(([k, v]) => (
              <div key={k as string}><dt className="text-sm text-white/70">{k}</dt><dd className="mt-1 font-display text-3xl tabular-nums">{pts(v as number)}</dd></div>
            ))}
          </dl>
        </div>
      </section>
      {!s.lots.length && <div className="mb-4"><Notice tone="sky">{t("noPoints")}</Notice></div>}
      <p className="text-stone-600">{t("spendOrder")}</p>

      <h2 className="mb-4 mt-4 text-3xl text-brand-800">{t("lots")}</h2>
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

      <h2 className="mb-4 mt-12 text-3xl text-brand-800">{t("history")}</h2>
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
