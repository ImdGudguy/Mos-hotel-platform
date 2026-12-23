"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { fmtDate, myReferrals, refCodeFor, rule } from "@/lib/engine";
import { go } from "@/lib/router";
import { Badge, Button, Card, Notice } from "@/components/ui";
import { calm } from "@/components/motion";
import { TwoDoors } from "@/components/Offers";

const SITE = "https://imdgudguy.github.io/Mos-hotel-platform/";

export function Refer() {
  const { s, t, b } = useStore();
  const [open, setOpen] = useState(calm);
  const [copied, setCopied] = useState(false);
  useEffect(() => { const id = setTimeout(() => setOpen(true), 500); return () => clearTimeout(id); }, []);
  const active = s.signedIn && s.member.membership?.status === "active";
  const code = refCodeFor(s.member.name, s.accountId);
  const link = `${SITE}#/plans?ref=${code}`;
  const text = b({
    en: `I stay with MOS in Varanasi, Ayodhya, Prayagraj and Lucknow. Join the annual plan with my code ${code} and we each get a free night: ${link}`,
    hi: `मैं वाराणसी, अयोध्या, प्रयागराज और लखनऊ में MOS के साथ ठहरता/ठहरती हूं। मेरे कोड ${code} से वार्षिक प्लान लें, हम दोनों को एक-एक रात मुफ्त मिलेगी: ${link}`,
  });
  const mine = s.signedIn ? myReferrals(s) : [];
  const earned = mine.filter((r) => r.gaveOwner === "given").length;
  const days = rule(s, "cooling_off_days");
  const steps = [
    b({ en: "Send your code to a friend who is new to MOS.", hi: "अपना कोड ऐसे दोस्त को भेजें जो MOS पर नया हो।" }),
    b({ en: "They join the annual plan and enter it at payment.", hi: "वे वार्षिक प्लान लें और भुगतान पर कोड डालें।" }),
    b({ en: `After their ${days}-day refund window, a free night lands on both cards.`, hi: `उनकी ${days} दिन की रिफंड अवधि के बाद दोनों कार्ड पर एक-एक मुफ्त रात आ जाती है।` }),
  ];
  return (
    <div>
      <section className="full-bleed relative -mt-6 overflow-hidden bg-night text-white sm:-mt-10">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:py-20">
          <div>
            <h1 className="text-[clamp(2.7rem,5vw,4.8rem)]">{t("referTitle")}</h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/85">{t("referSub")}</p>
            {active ? (
              <div className="mt-8 max-w-md">
                <div className="flex items-center justify-between gap-4 border border-gold-400 px-5 py-4">
                  <div>
                    <div className="text-sm text-white/75">{b({ en: "Your code", hi: "आपका कोड" })}</div>
                    <div className="mt-0.5 select-all text-3xl font-semibold tracking-[0.04em] text-gold-200" data-testid="refcode">{code}</div>
                  </div>
                  <button className="min-h-11 px-2 font-medium text-gold-200 underline underline-offset-4" onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setCopied(false); } }}>
                    {copied ? b({ en: "Link copied", hi: "लिंक कॉपी हुआ" }) : b({ en: "Copy link", hi: "लिंक कॉपी करें" })}
                  </button>
                </div>
                <a className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-[2px] bg-gold-400 px-6 font-medium text-brand-900 transition-colors hover:bg-gold-200" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">
                  {b({ en: "Share on WhatsApp", hi: "WhatsApp पर भेजें" })}
                </a>
              </div>
            ) : (
              <div className="mt-8">
                <p className="mb-4 text-gold-200">{s.signedIn ? b({ en: "Your code is ready as soon as you have a membership.", hi: "सदस्यता लेते ही आपका कोड तैयार हो जाएगा।" }) : b({ en: "Sign in to see your code.", hi: "अपना कोड देखने के लिए साइन इन करें।" })}</p>
                <Button variant="gold" onClick={() => go(s.signedIn ? "/plans" : "/signin?next=/refer")}>{s.signedIn ? b({ en: "See plans", hi: "प्लान देखें" }) : t("signIn")}</Button>
              </div>
            )}
          </div>
          <TwoDoors open={open} className="max-w-[620px]" />
        </div>
      </section>

      <ol className="mt-14 grid gap-8 md:grid-cols-3">
        {steps.map((x, i) => (
          <li key={i} className="border-t border-brand-800/25 pt-5"><span className="font-display text-5xl text-gold-400">{i + 1}</span><p className="mt-3 text-lg leading-snug text-brand-800">{x}</p></li>
        ))}
      </ol>

      {active && (
        <section className="mt-14">
          <h2 className="mb-4 text-3xl text-brand-800">{b({ en: "Friends who joined", hi: "जुड़े हुए दोस्त" })}</h2>
          {!mine.length ? <Notice tone="sky">{b({ en: "No one yet. Share your code to start.", hi: "अभी कोई नहीं। शुरू करने के लिए कोड भेजें।" })}</Notice> : (
            <Card className="divide-y divide-stone-200 px-5">
              {mine.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-4 py-4">
                  <span className="font-medium">{r.friendName.split(" ")[0]}</span>
                  <Badge tone={r.gaveOwner === "given" ? "emerald" : r.status === "waiting" ? "amber" : "stone"}>
                    {r.gaveOwner === "given" ? b({ en: "Free night added", hi: "मुफ्त रात जुड़ी" }) : r.gaveOwner === "capped" ? b({ en: "Yearly limit reached", hi: "साल की सीमा पूरी" }) : r.status === "cancelled" ? b({ en: "Friend cancelled", hi: "दोस्त ने रद्द किया" }) : r.gaveOwner === "inactive" ? b({ en: "Membership had ended", hi: "सदस्यता खत्म थी" }) : `${b({ en: "Free night on", hi: "मुफ्त रात" })} ${fmtDate(r.due, s.lang)}`}
                  </Badge>
                </div>
              ))}
            </Card>
          )}
          <p className="mt-3 text-sm text-stone-600">{b({ en: `${earned} of ${rule(s, "ref_cap")} free nights earned this year.`, hi: `इस साल ${rule(s, "ref_cap")} में से ${earned} मुफ्त रातें मिलीं।` })}</p>
        </section>
      )}

      <section className="mt-14 max-w-3xl">
        <h2 className="mb-4 text-3xl text-brand-800">{b({ en: "The rules, in short", hi: "नियम, संक्षेप में" })}</h2>
        <ul className="list-disc space-y-2 pl-5 text-[17px] leading-relaxed text-stone-700">
          <li>{b({ en: `Up to ${rule(s, "ref_cap")} free nights a year, each valid for ${rule(s, "ref_days")} days.`, hi: `साल में ${rule(s, "ref_cap")} तक मुफ्त रातें, हर एक ${rule(s, "ref_days")} दिन के लिए मान्य।` })}</li>
          <li>{b({ en: "You earn only for friends you invite yourself, not for the people they invite.", hi: "यह सिर्फ उन दोस्तों पर मिलता है जिन्हें आपने बुलाया, उनके बुलाए लोगों पर नहीं।" })}</li>
          <li>{b({ en: "Free nights are a gift from MOS. They cannot be sold, passed on or turned into cash.", hi: "मुफ्त रातें MOS का उपहार हैं। इन्हें बेचा, किसी को दिया या नकद में बदला नहीं जा सकता।" })}</li>
          <li>{b({ en: "It costs nothing to take part, beyond your own membership.", hi: "इसके लिए आपकी अपनी सदस्यता के अलावा कोई शुल्क नहीं है।" })}</li>
        </ul>
        <p className="mt-4 text-sm text-stone-500">{t("pendingPolicy")}</p>
      </section>
    </div>
  );
}
