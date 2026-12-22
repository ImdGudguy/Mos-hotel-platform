"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { auditLog, fmtDate, nextId, nowTs, pts, rule } from "@/lib/engine";
import type { Bi, State, Ticket } from "@/lib/types";
import { Badge, Button, Card, Field, inputCls, Notice, PageTitle, PhotoImg } from "@/components/ui";
import { CityScene, Ico } from "@/components/art";
import { CITY_PHOTOS } from "@/lib/photos";

// FAQ answers follow requirement v1.3. Items marked draft depend on Section 18 decisions.
export const faqs = (s: State): { q: Bi; a: Bi; draft?: boolean }[] => [
  {
    q: { en: "How do points work?", hi: "पॉइंट्स कैसे काम करते हैं?" },
    a: rule(s, "single_night_points") === rule(s, "consecutive_points")
      ? {
          en: `Annual membership gives you ${pts(rule(s, "membership_points"))} points. Every night costs ${pts(rule(s, "single_night_points"))} points, so that is about ${Math.floor(rule(s, "membership_points") / Math.max(1, rule(s, "single_night_points")))} nights a year.`,
          hi: `वार्षिक सदस्यता पर ${pts(rule(s, "membership_points"))} पॉइंट्स मिलते हैं। हर रात ${pts(rule(s, "single_night_points"))} पॉइंट्स की है, यानी साल में लगभग ${Math.floor(rule(s, "membership_points") / Math.max(1, rule(s, "single_night_points")))} रातें।`,
        }
      : {
          en: `Annual membership gives you ${pts(rule(s, "membership_points"))} points. A single night costs ${pts(rule(s, "single_night_points"))} points. Stays of two or more nights cost ${pts(rule(s, "consecutive_points"))} points a night.`,
          hi: `वार्षिक सदस्यता पर ${pts(rule(s, "membership_points"))} पॉइंट्स मिलते हैं। एक रात ${pts(rule(s, "single_night_points"))} पॉइंट्स की है। दो या अधिक रातों का ठहराव ${pts(rule(s, "consecutive_points"))} पॉइंट्स प्रति रात का है।`,
        },
  },
  {
    q: { en: "When are my points deducted?", hi: "मेरे पॉइंट्स कब कटते हैं?" },
    a: {
      en: `At hotels with guaranteed rooms, your booking is confirmed and the points are deducted straight away. At other hotels the points are held until the hotel confirms, within ${rule(s, "confirm_hours")} hours. If the hotel declines or does not reply in time, the points come back and any charge is refunded.`,
      hi: `जिन होटलों में कमरे पक्के हैं, वहां बुकिंग तुरंत कन्फर्म होती है और पॉइंट्स उसी समय कटते हैं। बाकी होटलों में ${rule(s, "confirm_hours")} घंटे में होटल के कन्फर्म करने तक पॉइंट्स होल्ड रहते हैं। होटल मना करे या समय पर जवाब न दे, तो पॉइंट्स वापस और शुल्क रिफंड।`,
    },
  },
  {
    q: { en: "Do points expire, and what happens when I renew?", hi: "क्या पॉइंट्स खत्म होते हैं, और रिन्यू करने पर क्या होता है?" },
    a: {
      en: `Membership points last 365 days from payment. Top-up points end with your membership year. When you renew, up to ${pts(rule(s, "renew_carry_cap"))} unused points carry forward for ${rule(s, "renew_carry_days")} days, and renewing early adds the new year after the current one ends.`,
      hi: `सदस्यता पॉइंट्स भुगतान से 365 दिन चलते हैं। टॉप-अप पॉइंट्स सदस्यता वर्ष के साथ खत्म होते हैं। रिन्यू करने पर ${pts(rule(s, "renew_carry_cap"))} तक बचे पॉइंट्स ${rule(s, "renew_carry_days")} दिन आगे बढ़ते हैं, और जल्दी रिन्यू करने पर नया साल मौजूदा साल खत्म होने के बाद जुड़ता है।`,
    },
    draft: true,
  },
  {
    q: { en: "Can I cancel a booking?", hi: "क्या मैं बुकिंग रद्द कर सकता/सकती हूं?" },
    a: {
      en: `Yes. Cancel at least ${rule(s, "free_cancel_days")} days before check-in and all your points come back. After that, ${rule(s, "late_cancel_forfeit_pct")}% of the points are kept to pay the hotel for holding the room. If you do not arrive, the points are not returned.`,
      hi: `हां। चेक-इन से कम से कम ${rule(s, "free_cancel_days")} दिन पहले रद्द करें तो सारे पॉइंट्स वापस। उसके बाद कमरा रोकने के लिए होटल को देने हेतु ${rule(s, "late_cancel_forfeit_pct")}% पॉइंट्स कटते हैं। न पहुंचने पर पॉइंट्स वापस नहीं होते।`,
    },
    draft: true,
  },
  {
    q: { en: "What if the hotel cannot host me?", hi: "अगर होटल मुझे ठहरा न पाए तो?" },
    a: {
      en: `MOS moves you to an equal or better partner hotel at no extra cost. If no room is free, all your points come back plus ${pts(rule(s, "hotel_failure_bonus"))} apology points.`,
      hi: `MOS आपको बिना अतिरिक्त खर्च बराबर या बेहतर पार्टनर होटल में भेजेगा। कोई कमरा खाली न हो, तो सारे पॉइंट्स वापस और ${pts(rule(s, "hotel_failure_bonus"))} क्षमा पॉइंट्स।`,
    },
    draft: true,
  },
  {
    q: { en: "Why do some dates cost more points?", hi: "कुछ तारीखों पर ज़्यादा पॉइंट्स क्यों लगते हैं?" },
    a: {
      en: `During melas and big festivals, such as Magh Mela or Dev Deepawali, nights cost ${rule(s, "peak_points_pct")}% of the usual points. In return, partner hotels keep rooms open for members on the dates everyone wants.`,
      hi: `मेलों और बड़े त्योहारों, जैसे माघ मेला या देव दीपावली, में रातों पर सामान्य के ${rule(s, "peak_points_pct")}% पॉइंट्स लगते हैं। बदले में पार्टनर होटल उन्हीं तारीखों पर सदस्यों के लिए कमरे खुले रखते हैं।`,
    },
    draft: true,
  },
  {
    q: { en: "Can I get a refund on my membership?", hi: "क्या सदस्यता का रिफंड मिल सकता है?" },
    a: {
      en: `Yes, within ${rule(s, "cooling_off_days")} days of joining, if you have not used any points. Go to Account to cancel. After that the membership fee is not refundable.`,
      hi: `हां, सदस्य बनने के ${rule(s, "cooling_off_days")} दिन के भीतर, अगर कोई पॉइंट इस्तेमाल नहीं हुआ है। रद्द करने के लिए अकाउंट में जाएं। उसके बाद सदस्यता शुल्क वापस नहीं होता।`,
    },
    draft: true,
  },
  {
    q: { en: "How many guests can stay in a room?", hi: "एक कमरे में कितने अतिथि ठहर सकते हैं?" },
    a: {
      en: `Two guests are included. A third guest is allowed for an extra ₹${rule(s, "third_guest_charge").toLocaleString("en-IN")} a night, paid at booking.`,
      hi: `दो अतिथि शामिल हैं। तीसरे अतिथि के लिए ₹${rule(s, "third_guest_charge").toLocaleString("en-IN")} प्रति रात अतिरिक्त, बुकिंग के समय देय।`,
    },
    draft: true,
  },
  {
    q: { en: "What do I need at check-in?", hi: "चेक-इन पर क्या चाहिए?" },
    a: { en: "A valid government photo ID for each adult, and your booking voucher on your phone.", hi: "हर वयस्क का वैध सरकारी फोटो ID, और फोन पर बुकिंग वाउचर।" },
  },
  {
    q: { en: "Will I get a GST invoice?", hi: "क्या GST इनवॉइस मिलेगा?" },
    a: { en: "Yes. Every payment comes with a GST invoice, and refunds come with a credit note.", hi: "हां। हर भुगतान का GST इनवॉइस मिलता है, और रिफंड पर क्रेडिट नोट।" },
  },
];

export function FaqList({ items }: { items: ReturnType<typeof faqs> }) {
  const { b, t } = useStore();
  return (
    <div className="divide-y divide-stone-200/80 overflow-hidden rounded-2xl bg-white ring-1 ring-stone-900/[0.04] shadow-[var(--shadow-card)]">
      {items.map((f) => (
        <details key={f.q.en} className="group px-5 py-4 open:bg-ivory/50">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-xl text-brand-800 [&::-webkit-details-marker]:hidden">
            {b(f.q)}
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full ring-1 ring-gold-300 text-gold-500 transition group-open:rotate-45">+</span>
          </summary>
          <p className="mt-2 text-[15px] leading-relaxed text-stone-700">
            {b(f.a)} {f.draft && <Badge tone="amber">{t("pendingPolicy")}</Badge>}
          </p>
        </details>
      ))}
    </div>
  );
}

const STATUS_TONE: Record<Ticket["status"], "amber" | "sky" | "emerald"> = { open: "amber", in_progress: "sky", resolved: "emerald" };

export function Help() {
  const { s, act, t, b } = useStore();
  const [category, setCategory] = useState<Ticket["category"]>("booking");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [sent, setSent] = useState(false);
  const mine = s.bookings.filter((x) => x.memberId === "me");
  const myTickets = s.tickets.filter((x) => (x.owner ?? s.accountId) === s.accountId);

  return (
    <div className="space-y-12">
      <div className="relative -mx-4 overflow-hidden sm:mx-0 sm:rounded-2xl">
        <div className="absolute inset-0"><PhotoImg photo={CITY_PHOTOS.varanasi.card} w={1600} eager fallback={<CityScene cityId="varanasi" />} /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b2012]/90 via-[#0f2c19]/60 to-transparent" />
        <div className="relative px-6 py-14 text-white sm:px-12 sm:py-20">
          <span className="eyebrow !text-gold-300">{t("help")}</span>
          <h1 className="mt-2 text-5xl text-ivory sm:text-6xl">{t("helpTitle")}</h1>
          <p className="mt-3 max-w-lg font-light text-white/85">{t("helpSub")}</p>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <section>
          <h2 className="mb-4 text-3xl text-brand-800">{t("faqs")}</h2>
          <FaqList items={faqs(s)} />
        </section>

        <section>
          <h2 className="mb-4 text-3xl text-brand-800">{t("raiseTicket")}</h2>
          {!s.signedIn ? (
            <Card className="p-6 text-sm text-stone-600">{t("signInNeeded")}</Card>
          ) : (
            <Card className="p-6">
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  act((d: State) => {
                    d.tickets.unshift({ owner: d.accountId, from: d.member.name,
                      id: nextId(d, "TKT"), ts: nowTs(d), category, subject: subject.trim(), message: message.trim(),
                      bookingId: bookingId || undefined, status: "open", replies: [],
                    });
                    auditLog(d, d.member.name, `Raised support request: ${subject.trim()}`);
                  });
                  setSubject(""); setMessage(""); setBookingId(""); setSent(true);
                }}
              >
                <Field label={t("category2")}>
                  <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value as Ticket["category"])}>
                    {(["booking", "payment", "points", "hotel", "other"] as const).map((c) => <option key={c} value={c}>{t(`c_${c}`)}</option>)}
                  </select>
                </Field>
                {mine.length > 0 && (
                  <Field label={t("relatedBooking")}>
                    <select className={inputCls} value={bookingId} onChange={(e) => setBookingId(e.target.value)}>
                      <option value="">{t("none")}</option>
                      {mine.map((x) => <option key={x.id} value={x.id}>{x.id} · {s.hotels.find((h) => h.id === x.hotelId)?.name[s.lang]}</option>)}
                    </select>
                  </Field>
                )}
                <Field label={t("subject")}><input className={inputCls} value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
                <Field label={t("message")}><textarea rows={4} className={inputCls} value={message} onChange={(e) => setMessage(e.target.value)} /></Field>
                <Button type="submit" className="w-full" disabled={!subject.trim() || !message.trim()}>{t("send")}</Button>
                {sent && <Notice tone="emerald">{t("ticketSent")}</Notice>}
              </form>
            </Card>
          )}

          {myTickets.length > 0 && (
            <div className="mt-8">
              <h3 className="mb-3 font-display text-2xl text-brand-800">{t("myTickets")}</h3>
              <div className="space-y-3">
                {myTickets.map((k) => (
                  <Card key={k.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold">{k.subject}</div>
                        <div className="text-xs text-stone-500">{k.id} · {t(`c_${k.category}`)} · {fmtDate(k.ts.slice(0, 10), s.lang)}</div>
                      </div>
                      <Badge tone={STATUS_TONE[k.status]}>{t(`t_${k.status}`)}</Badge>
                    </div>
                    {k.replies.map((r, i) => (
                      <div key={i} className="mt-3 flex gap-2 rounded-xl bg-gold-100/50 p-3 text-sm">
                        <Ico name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                        <div><b className="text-brand-800">{r.from}</b> · <span className="text-stone-700">{r.text}</span></div>
                      </div>
                    ))}
                  </Card>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
