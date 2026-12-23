"use client";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { CITIES } from "@/lib/data";
import { inr, launchLeft, productPrice, rule, ruleOn, addDays, type Product } from "@/lib/engine";
import { go, qs } from "@/lib/router";
import { CITY_PHOTOS, roomPhoto } from "@/lib/photos";
import room from "@/assets/room-day.webp";
import { Carousel } from "./Carousel";
import { CityScene } from "./art";
import { Doorman } from "./Doorman";
import { MemberCard } from "./MemberCard";
import { OpenDoor } from "./OpenDoor";
import { Button, cx, HotelArt, hotelSeed, PhotoImg } from "./ui";

export const nightsIn = (s: Parameters<typeof rule>[0], p: Product) => Math.floor(rule(s, `${p}_points`) / Math.max(1, rule(s, "single_night_points")));

export function RoomPicture() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={room.src} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />;
}

// Two doors side by side: one free night each.
export function TwoDoors({ open, className }: { open: boolean; className?: string }) {
  return (
    <div className={cx("relative mx-auto flex w-full items-end justify-center", className)} aria-hidden>
      <OpenDoor open={open} className="w-1/2"><RoomPicture /></OpenDoor>
      <OpenDoor open={open} className="-ml-[3%] w-1/2"><PhotoImg photo={CITY_PHOTOS.varanasi.card} w={800} sizes="200px" fallback={<CityScene cityId="varanasi" />} /></OpenDoor>
      <Doorman pose={open ? "greet" : "open"} className="absolute bottom-0 left-[48.5%] h-auto w-[13%] -translate-x-1/2" />
    </div>
  );
}

type Look = "night" | "green" | "sage" | "gold";
const LOOK: Record<Look, string> = { night: "bg-night text-white", green: "bg-brand-800 text-white", sage: "bg-white text-brand-800", gold: "bg-gold-200 text-brand-900" };

function OfferCard({ look, title, price, lines, small, art, action }: { look: Look; title: string; price?: string; lines: string[]; small?: string; art: ReactNode; action: ReactNode }) {
  const dark = look === "night" || look === "green";
  return (
    <div className={cx("relative grid h-full grid-rows-[auto_1fr] overflow-hidden lg:h-[min(580px,64vh)] lg:min-h-[430px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[minmax(0,1fr)]", LOOK[look])}>
      <div className="relative order-first h-[270px] min-w-0 pt-6 lg:order-last lg:h-full lg:py-8 lg:pr-8">{art}</div>
      <div className="flex min-w-0 flex-col px-6 pb-8 pt-5 sm:px-9 lg:justify-center lg:py-8 lg:pl-14 lg:pr-4">
        <h3 className="font-display text-[clamp(2.3rem,4.3vw,4.3rem)] leading-[1.06] tracking-[-0.012em]">{title}</h3>
        {price && <p className={cx("mt-4 text-2xl font-medium", dark ? "text-gold-200" : "text-gold-500 brightness-75")}>{price}</p>}
        <div className={cx("mt-4 space-y-1 text-[17px] leading-relaxed", dark ? "text-white/85" : "text-brand-900/85")}>{lines.map((x) => <p key={x}>{x}</p>)}</div>
        <div className="mt-7">{action}</div>
        {small && <p className={cx("mt-5 text-sm leading-relaxed", dark ? "text-white/70" : "text-brand-900/75")}>{small}</p>}
      </div>
    </div>
  );
}

export function OfferDeck() {
  const { s, b } = useStore();
  const m = s.member.membership;
  const left = launchLeft(s);
  const showLaunch = left > 0 && !m;
  const price = (p: Product) => `${inr(productPrice(s, p))} + GST`;
  const cards: ((on: boolean) => ReactNode)[] = [];
  if (showLaunch) cards.push((on) => (
    <OfferCard look="night" title={b({ en: `${nightsIn(s, "launch")} nights in Varanasi`, hi: `वाराणसी में ${nightsIn(s, "launch")} रातें` })} price={price("launch")}
      lines={[b({ en: `Use them any time within ${Math.round(rule(s, "launch_days") / 30)} months, outside peak dates.`, hi: `${Math.round(rule(s, "launch_days") / 30)} महीने के अंदर, जब मन करे, पीक तारीखों को छोड़कर।` }), b({ en: `Only ${rule(s, "launch_seats")} passes will be sold. ${left} left.`, hi: `सिर्फ ${rule(s, "launch_seats")} पास बिकेंगे। ${left} बचे हैं।` })]}
      small={b({ en: "One room, up to 2 guests. Picture is representative.", hi: "एक कमरा, 2 मेहमान तक। चित्र सांकेतिक है।" })}
      art={<div className="relative mx-auto h-full w-fit"><OpenDoor open={on} className="h-full"><RoomPicture /></OpenDoor><Doorman pose={on ? "open" : "greet"} className="absolute bottom-[1%] right-[88%] h-[62%]" /></div>}
      action={<Button variant="gold" onClick={() => go("/checkout/launch")}>{b({ en: "Get the launch pass", hi: "लॉन्च पास लें" })}</Button>} />
  ));
  cards.push((on) => (
    <OfferCard look="sage" title={b({ en: `${nightsIn(s, "membership")} nights, all year`, hi: `साल भर में ${nightsIn(s, "membership")} रातें` })} price={price(m ? "renewal" : "membership")}
      lines={[b({ en: "Varanasi, Ayodhya, Prayagraj and Lucknow, for 365 days.", hi: "वाराणसी, अयोध्या, प्रयागराज और लखनऊ में, 365 दिन तक।" }), b({ en: "Peak dates included, at one and a half nights each.", hi: "पीक तारीखें भी शामिल, हर रात डेढ़ रात गिनी जाती है।" })]}
      art={<div className="grid h-full place-items-center px-6"><div className="w-full max-w-[290px] transition-transform duration-1000 lg:max-w-[440px]" style={{ transform: on ? "perspective(1200px) rotateY(-12deg) rotateX(5deg) rotateZ(-3deg)" : "perspective(1200px) rotateY(-38deg)" }}><MemberCard sample className="!max-w-none" /></div></div>}
      action={<Button onClick={() => go(m ? "/checkout/renewal" : "/checkout/membership")}>{m ? b({ en: "Renew your year", hi: "साल रिन्यू करें" }) : b({ en: "Join for a year", hi: "साल भर के लिए जुड़ें" })}</Button>} />
  ));
  if (!m && ruleOn(s, "starter_enabled")) cards.push((on) => (
    <OfferCard look="green" title={b({ en: `${nightsIn(s, "starter")} nights for one yatra`, hi: `एक यात्रा के लिए ${nightsIn(s, "starter")} रातें` })} price={price("starter")}
      lines={[b({ en: "A small start for a family trip. Any of the four cities, within 365 days.", hi: "परिवार की एक यात्रा के लिए छोटी शुरुआत। चारों में से कोई भी शहर, 365 दिन के अंदर।" })]}
      art={<OpenDoor open={on} className="mx-auto h-full"><PhotoImg photo={CITY_PHOTOS.ayodhya.card} w={900} sizes="300px" fallback={<CityScene cityId="ayodhya" />} /></OpenDoor>}
      action={<Button variant="gold" onClick={() => go("/checkout/starter")}>{b({ en: "Get the Yatra plan", hi: "यात्रा प्लान लें" })}</Button>} />
  ));
  if (ruleOn(s, "ref_enabled")) cards.push((on) => (
    <OfferCard look="gold" title={b({ en: "Invite a friend, get a free night each", hi: "दोस्त को बुलाएं, दोनों को एक रात मुफ्त" })}
      lines={[b({ en: `They join the annual plan with your code. ${rule(s, "cooling_off_days")} days later, both cards get a night.`, hi: `वे आपके कोड से वार्षिक प्लान लें। ${rule(s, "cooling_off_days")} दिन बाद दोनों के कार्ड पर एक-एक रात।` })]}
      art={<div className="flex h-full items-center px-4 lg:px-0"><TwoDoors open={on} className="max-w-[330px] lg:max-w-[min(100%,64vh)]" /></div>}
      action={<Button onClick={() => go("/refer")}>{b({ en: "See my code", hi: "मेरा कोड देखें" })}</Button>} />
  ));
  return (
    <section className="overflow-hidden bg-[#dfe8dc] py-20 lg:py-24">
      <Carousel center label={b({ en: "Plans and offers", hi: "प्लान और ऑफर" })} count={cards.length} heading={b({ en: "Choose your door", hi: "अपना दरवाज़ा चुनें" })} sub={b({ en: "Each one opens to a different way of staying with MOS.", hi: "हर दरवाज़ा MOS के साथ ठहरने का एक अलग तरीका है।" })}>
        {(active) => cards.map((c, k) => <li key={k} className={cx(k === active && "on")}>{c(k === active)}</li>)}
      </Carousel>
    </section>
  );
}

export function HotelStrip() {
  const { s, t, b } = useStore();
  const order = ["varanasi", "ayodhya", "prayagraj", "lucknow"];
  const rest = s.hotels.filter((h) => h.status === "active").sort((a, z) => z.rating.avg - a.rating.avg || order.indexOf(a.cityId) - order.indexOf(z.cityId));
  // The demo has five sample photos, so keep hotels that share one apart.
  const list: typeof rest = [];
  while (rest.length) {
    const near = list.slice(-2).map((h) => roomPhoto(hotelSeed(h)));
    const i = Math.max(0, [2, 1].map((n) => rest.findIndex((h) => !near.slice(-n).includes(roomPhoto(hotelSeed(h))))).find((k) => k >= 0) ?? 0);
    list.push(...rest.splice(i, 1));
  }
  return (
    <section className="overflow-hidden bg-ivory pt-24 lg:pt-32">
      <Carousel label={b({ en: "Partner hotels", hi: "पार्टनर होटल" })} count={list.length} every={4800} heading={b({ en: "Rooms behind the doors", hi: "दरवाज़ों के पीछे के कमरे" })} sub={b({ en: "Every room here is one night on your card, except on peak dates.", hi: "यहां का हर कमरा आपके कार्ड की एक रात है, पीक तारीखों को छोड़कर।" })}>
        {() => list.map((h) => (
          <li key={h.id}>
            <button className="group block w-full text-left outline-offset-8" onClick={() => go(`/hotel/${h.id}` + qs({ in: addDays(s.today, 3), out: addDays(s.today, 4), g: 2 }))}>
              <div className="arch relative aspect-[3/4] bg-brand-100">
                <HotelArt hotel={h} w={800} sizes="330px" className="absolute inset-0 transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]" />
              </div>
              <div className="mt-5 font-display text-[1.7rem] leading-tight text-brand-800">{b(h.name)}</div>
              <div className="mt-1 text-stone-700">{b(h.area)}, {b(CITIES.find((c) => c.id === h.cityId)!.name)}</div>
              <div className="mt-1 text-sm text-stone-600">{h.confirmMode === "instant" ? t("instantConfirm") : b({ en: "Confirms within 2 hours", hi: "2 घंटे में कन्फर्म" })}</div>
            </button>
          </li>
        ))}
      </Carousel>
    </section>
  );
}
