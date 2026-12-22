"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { auditLog, cancelMembership, coolingOff, fmtDate, inr, nowTs, rule } from "@/lib/engine";
import { isKnown, prettyPhone, signInMember, TEST_ACCOUNTS, TEST_OTP, testAccount } from "@/lib/accounts";
import { go, type Route } from "@/lib/router";
import { Badge, Button, Card, cx, Field, inputCls, Modal, Notice, PageTitle, PhotoImg } from "@/components/ui";
import { CityScene } from "@/components/art";
import { CITY_PHOTOS } from "@/lib/photos";

// Mock OTP sign-in / sign-up. The live site sends a real OTP by SMS (DLT template).
export function SignIn({ route }: { route: Route }) {
  const { s, act, t } = useStore();
  const next = route.q.get("next") || "/";
  const [step, setStep] = useState<"phone" | "otp" | "details">("phone");
  const [phone, setPhone] = useState(s.member.phone.replace(/\D/g, "").slice(-10));
  const [otp, setOtp] = useState("");
  const [name, setName] = useState(s.member.name);
  const [email, setEmail] = useState(s.member.email);
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [bad, setBad] = useState(false);
  const { b } = useStore();
  const acc = testAccount(phone);
  // Step 1 -> 2: load the name on file for a number that is new to this browser.
  const toOtp = (p = phone) => {
    const a = testAccount(p);
    const same = s.accountId === p;
    setPhone(p); setOtp(""); setBad(false);
    setName(same ? s.member.name : a?.name ?? "");
    setEmail(same ? s.member.email : a?.email ?? "");
    setStep("otp");
  };
  const checkOtp = () => {
    if (otp !== TEST_OTP) return setBad(true);
    if (acc && acc.kind !== "member") {
      act((d) => {
        d.staff = { name: acc.name, phone: acc.phone, hotelId: acc.hotelId };
        if (acc.hotelId) d.activeHotelId = acc.hotelId;
        auditLog(d, acc.name, `Signed in with OTP (${prettyPhone(acc.phone)})`);
      });
      return go(acc.kind === "hotel" ? "/partner" : "/admin");
    }
    if (!isKnown(s, phone)) return setStep("details");
    act((d) => signInMember(d, phone));
    go(next);
  };

  const finish = () => {
    act((d) => signInMember(d, phone, { name, email, marketing }));
    go(next);
  };

  return (
    <div className="mx-auto max-w-5xl">
    <div className="grid overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-lift)] ring-1 ring-gold-200/60 md:grid-cols-2">
      <div className="relative hidden min-h-[520px] md:block">
        <PhotoImg photo={CITY_PHOTOS.ayodhya.card} w={1000} eager fallback={<CityScene cityId="ayodhya" />} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b2012]/85 via-[#0b2012]/20 to-transparent" />
        <div className="absolute bottom-0 p-8 text-white">
          <span className="eyebrow !text-gold-300">MOS · My Own Space</span>
          <p className="mt-2 font-display text-3xl leading-tight">{t("cardTitle")}</p>
        </div>
      </div>
      <div className="p-6 sm:p-10">
        <h1 className="text-4xl text-brand-800">{t("signInTitle")}</h1>
        <p className="mt-2 text-sm text-stone-600">{t("signInSub")}</p>

        {step === "phone" && (
          <form className="mt-8 space-y-5" onSubmit={(e) => { e.preventDefault(); toOtp(); }}>
            <Field label={t("mobile")}>
              <div className="flex">
                <span className="grid place-items-center rounded-l-xl border border-r-0 border-stone-200 bg-stone-100 px-3 text-[15px] text-stone-600">+91</span>
                <input inputMode="numeric" autoComplete="tel-national" className={cx(inputCls, "rounded-l-none")} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} />
              </div>
            </Field>
            <Button type="submit" className="w-full" disabled={phone.length !== 10}>{t("sendOtp")}</Button>
          </form>
        )}

        {step === "otp" && (
          <form className="mt-8 space-y-5" onSubmit={(e) => { e.preventDefault(); checkOtp(); }}>
            <Field label={`${t("enterOtp")} · +91 ${phone}`} hint={t("otpDemo")}>
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                className={cx(inputCls, "text-center text-2xl tracking-[0.6em]")}
                value={otp}
                onChange={(e) => { setBad(false); setOtp(e.target.value.replace(/\D/g, "").slice(0, 6)); }}
                aria-invalid={bad}
                aria-label={t("enterOtp")}
              />
            </Field>
            {bad && <Notice tone="rose">{b({ en: "That code is not right. In this demo the code is always 123456.", hi: "यह कोड सही नहीं है। इस डेमो में कोड हमेशा 123456 है।" })}</Notice>}
            <Button type="submit" className="w-full" disabled={otp.length !== 6}>{t("verify")}</Button>
            <div className="flex justify-between text-sm">
              <button type="button" className="font-semibold text-brand-700" onClick={() => setStep("phone")}>{t("changeNumber")}</button>
              <button type="button" className="font-semibold text-brand-700" onClick={() => setOtp("")}>{t("resend")}</button>
            </div>
          </form>
        )}

        {step === "details" && (
          <form className="mt-8 space-y-4" onSubmit={(e) => { e.preventDefault(); finish(); }}>
            <Field label={t("fullName")}><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></Field>
            <Field label={t("email")}><input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
            <label className="flex items-start gap-2.5 text-sm text-stone-700">
              <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>{t("privacyConsent")}</span>
            </label>
            <label className="flex items-start gap-2.5 text-sm text-stone-700">
              <input type="checkbox" className="mt-1" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
              <span>{t("marketingConsent")}</span>
            </label>
            <Button type="submit" className="w-full" disabled={!consent || !name.trim()}>{t("verify")}</Button>
          </form>
        )}
      </div>
    </div>

    <section className="mt-12">
      <h2 className="text-3xl text-brand-800">{b({ en: "Test accounts", hi: "टेस्ट खाते" })}</h2>
      <p className="mt-2 max-w-2xl text-stone-600">{b({ en: "Demo only. Pick one to fill in its number, then enter the code 123456. No SMS is sent, and each account keeps its own data in this browser.", hi: "केवल डेमो। एक खाता चुनें, फिर कोड 123456 डालें। कोई SMS नहीं जाता, और हर खाते का डेटा इसी ब्राउज़र में रहता है।" })}</p>
      <ul className="mt-6 border-t border-brand-800/15">
        {TEST_ACCOUNTS.map((a) => (
          <li key={a.phone} className="border-b border-brand-800/15">
            <button type="button" onClick={() => { toOtp(a.phone); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={cx("grid w-full gap-x-6 gap-y-1 px-2 py-4 text-left transition hover:bg-white sm:grid-cols-[13rem_9.5rem_1fr_auto] sm:items-center", phone === a.phone && step === "otp" && "bg-white")}>
              <span className="font-display text-xl leading-tight text-brand-800">{a.name}</span>
              <span className="tabular-nums text-stone-700">{a.phone.slice(0, 5)} {a.phone.slice(5)}</span>
              <span className="text-[15px] text-stone-600">{b(a.what)}</span>
              <span className="text-sm font-medium text-gold-500">{a.kind === "member" ? b({ en: "Member", hi: "सदस्य" }) : a.kind === "hotel" ? b({ en: "Hotel", hi: "होटल" }) : "Admin"}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
    </div>
  );
}

export function Account() {
  const { s, act, t } = useStore();
  const [name, setName] = useState(s.member.name);
  const [email, setEmail] = useState(s.member.email);
  const [marketing, setMarketing] = useState(!!s.member.marketingConsent);
  const [saved, setSaved] = useState(false);
  const [dataNote, setDataNote] = useState(false);
  const [askCancel, setAskCancel] = useState(false);
  const [cancelDone, setCancelDone] = useState(false);
  const { b } = useStore();
  const cool = coolingOff(s);
  const initials = s.member.name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  const m = s.member.membership;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-800 font-display text-2xl text-gold-200 ring-2 ring-gold-300 ring-offset-2 ring-offset-ivory">{initials}</span>
        <div>
          <h1 className="text-4xl text-brand-800">{s.member.name}</h1>
          <p className="text-sm text-stone-600">{s.member.phone}{m ? ` · ${t("memberSince")} ${fmtDate(m.start, s.lang)}` : ""}</p>
        </div>
      </div>

      <Card className="p-6">
        <h2 className="mb-4 text-2xl text-brand-800">{t("profile")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("fullName")}><input className={inputCls} value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} /></Field>
          <Field label={t("mobile")}><input className={cx(inputCls, "text-stone-500")} value={s.member.phone} readOnly /></Field>
          <Field label={t("email")}><input type="email" className={inputCls} value={email} onChange={(e) => { setEmail(e.target.value); setSaved(false); }} /></Field>
          <Field label={t("language")}>
            <select className={inputCls} value={s.lang} onChange={(e) => act((d) => void (d.lang = e.target.value as "en" | "hi"))}>
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
            </select>
          </Field>
        </div>
        <label className="mt-4 flex items-start gap-2.5 text-sm text-stone-700">
          <input type="checkbox" className="mt-1" checked={marketing} onChange={(e) => { setMarketing(e.target.checked); setSaved(false); }} />
          <span>{t("marketingConsent")}</span>
        </label>
        <div className="mt-5 flex items-center gap-3">
          <Button onClick={() => { act((d) => { d.member.name = name.trim() || d.member.name; d.member.email = email.trim(); d.member.marketingConsent = marketing; auditLog(d, d.member.name, "Updated profile"); }); setSaved(true); }}>{t("save")}</Button>
          {saved && <span className="text-sm font-semibold text-emerald-700">✓ {t("saved")}</span>}
        </div>
      </Card>

      {(cool.ok || cancelDone) && (
        <Card className="p-6">
          <h2 className="mb-2 text-2xl text-brand-800">{t("coolingTitle")}</h2>
          {cancelDone ? (
            <Notice tone="emerald">{t("cancelled")}</Notice>
          ) : cool.ok && (
            <>
              <p className="text-sm text-stone-700">
                {b({ en: `You can cancel within ${rule(s, "cooling_off_days")} days of joining, before using any points, for a full refund of ${inr(cool.pay.total)}. ${cool.left} day${cool.left === 1 ? "" : "s"} left.`, hi: `सदस्य बनने के ${rule(s, "cooling_off_days")} दिन के भीतर, कोई पॉइंट इस्तेमाल करने से पहले रद्द करने पर ${inr(cool.pay.total)} का पूरा रिफंड। ${cool.left} दिन बाकी।` })}{" "}
                <Badge tone="amber">{t("pendingPolicy")}</Badge>
              </p>
              <Button variant="danger" className="mt-4" onClick={() => setAskCancel(true)}>{t("cancelMembership")}</Button>
            </>
          )}
        </Card>
      )}
      <Modal open={askCancel} onClose={() => setAskCancel(false)} title={t("cancelMembership")}>
        <p className="text-sm text-stone-700">{cool.ok ? b({ en: `Your ${inr(cool.pay.total)} goes back to your ${cool.pay.method} payment and your membership points are removed.`, hi: `आपके ${inr(cool.pay.total)} आपके ${cool.pay.method} भुगतान पर वापस जाएंगे और सदस्यता पॉइंट्स हटा दिए जाएंगे।` }) : null}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setAskCancel(false)}>{t("back")}</Button>
          <Button variant="danger" onClick={() => { act((d) => cancelMembership(d)); setAskCancel(false); setCancelDone(true); }}>{t("cancelMembership")}</Button>
        </div>
      </Modal>

      <Card className="p-6">
        <h2 className="mb-2 text-2xl text-brand-800">{t("privacyData")}</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setDataNote(true)}>{t("downloadData")}</Button>
          {!s.member.deletionRequested && (
            <Button variant="danger" onClick={() => act((d) => { d.member.deletionRequested = d.today; auditLog(d, d.member.name, "Requested account deletion"); })}>{t("deleteAccount")}</Button>
          )}
        </div>
        {dataNote && <p className="mt-3 text-sm text-stone-500">{t("dataNote")}</p>}
        {s.member.deletionRequested && (
          <div className="mt-4"><Notice>{t("deleteRequested")} {fmtDate(s.member.deletionRequested, s.lang)}. {t("deleteNote")}</Notice></div>
        )}
      </Card>

      <Button variant="ghost" onClick={() => { act((d) => { d.signedIn = false; auditLog(d, d.member.name, `Signed out at ${nowTs(d).slice(11, 16)}`); }); go("/"); }}>{t("signOut")}</Button>
    </div>
  );
}

// Shown in place of a members-only page when signed out.
export function SignInGate({ next }: { next: string }) {
  const { t } = useStore();
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <h1 className="text-4xl text-brand-800">{t("signIn")}</h1>
      <p className="mt-2 text-stone-600">{t("signInNeeded")}</p>
      <Button className="mt-6" onClick={() => go(`/signin?next=${encodeURIComponent(next)}`)}>{t("signIn")}</Button>
    </div>
  );
}
