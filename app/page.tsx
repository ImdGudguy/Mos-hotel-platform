"use client";
import { useEffect } from "react";
import { StoreProvider, useStore } from "@/lib/store";
import { useRoute } from "@/lib/router";
import type { Role } from "@/lib/types";
import { Shell } from "@/components/Shell";
import { Home } from "@/views/member/Home";
import { Compare, HotelDetail, Search } from "@/views/member/Hotels";
import { Checkout, Plans, Wallet } from "@/views/member/Membership";
import { Book, BookingDetail, MyBookings } from "@/views/member/Bookings";
import { PartnerAvailability, PartnerHome, PartnerSettlement } from "@/views/hotel/Partner";
import { Audit, Dashboard, Economics, Hotels, Members, Operations, Payments, Rules, Settlement, Support } from "@/views/admin/Admin";
import { Account, SignIn, SignInGate } from "@/views/member/Account";
import { Refer } from "@/views/member/Refer";
import { Help } from "@/views/member/Help";

function App() {
  const route = useRoute();
  const { s, act } = useStore();
  const [p0, p1] = route.path;
  const roleForRoute: Role = p0 === "partner" ? "hotel" : p0 === "admin" ? "admin" : "member";

  // Keep the role switcher in step with deep links.
  useEffect(() => {
    if (s.role !== roleForRoute)
      act((d) => {
        d.role = roleForRoute;
        if (roleForRoute === "hotel") d.lang = "hi"; // hotel portal defaults to Hindi
        else d.lang = "en";
      });
  }, [roleForRoute, s.role, act]);

  // An invite link carries a friend's code. Keep it until checkout.
  const ref = route.q.get("ref");
  useEffect(() => {
    if (ref) act((d) => void (d.refCode = ref.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16)));
  }, [ref, act]);

  let view: import("react").ReactNode = <Home />;
  let active = "home";
  if (p0 === "search") [view, active] = [<Search route={route} key="s" />, "search"];
  else if (p0 === "hotel") [view, active] = [<HotelDetail route={route} key="h" />, "search"];
  else if (p0 === "compare") [view, active] = [<Compare route={route} />, "compare"];
  else if (p0 === "plans") [view, active] = [<Plans />, "plans"];
  else if (p0 === "checkout") [view, active] = [<Checkout route={route} key={p1} />, "plans"];
  else if (p0 === "wallet") [view, active] = [<Wallet />, "wallet"];
  else if (p0 === "book") [view, active] = [<Book route={route} />, "search"];
  else if (p0 === "bookings") [view, active] = [<MyBookings />, "bookings"];
  else if (p0 === "signin") [view, active] = [<SignIn route={route} key="si" />, "signin"];
  else if (p0 === "account") [view, active] = [<Account />, "account"];
  else if (p0 === "refer") [view, active] = [<Refer />, "refer"];
  else if (p0 === "help") [view, active] = [<Help />, "help"];
  else if (p0 === "booking") [view, active] = [<BookingDetail route={route} />, "bookings"];
  else if (p0 === "partner") {
    if (p1 === "availability") [view, active] = [<PartnerAvailability />, "availability"];
    else if (p1 === "settlement") [view, active] = [<PartnerSettlement />, "settlement"];
    else [view, active] = [<PartnerHome />, "partner"];
  } else if (p0 === "admin") {
    const m: Record<string, [import("react").ReactNode, string]> = {
      ops: [<Operations key="o" />, "ops"],
      economics: [<Economics key="ec" />, "economics"],
      rules: [<Rules key="r" />, "rules"],
      members: [<Members key="m" />, "members"],
      hotels: [<Hotels key="h" />, "hotels"],
      payments: [<Payments key="p" />, "payments"],
      settlement: [<Settlement key="st" />, "asettlement"],
      audit: [<Audit key="a" />, "audit"],
      support: [<Support key="su" />, "support"],
    };
    [view, active] = m[p1 ?? ""] ?? [<Dashboard key="d" />, "admin"];
  }

  // Member pages that need a signed-in member
  const gated = ["wallet", "bookings", "booking", "book", "checkout", "account"];
  if (roleForRoute === "member" && gated.includes(p0 ?? "") && !s.signedIn) {
    const raw = "/" + route.path.join("/") + (route.q.toString() ? "?" + route.q.toString() : "");
    view = <SignInGate next={raw} />;
  }

  return (
    <Shell active={active}>
      <div key={route.path.join("/")}>{view}</div>
    </Shell>
  );
}

export default function Page() {
  return (
    <StoreProvider>
      <App />
    </StoreProvider>
  );
}
