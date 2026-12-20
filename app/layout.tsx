import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MOS Hotel Stays · Prototype",
  description: "Clickable prototype of the MOS subscription hotel booking platform",
  other: {
    "claude:search":
      "Clickable prototype of a membership hotel booking website for Varanasi, Ayodhya, Prayagraj and Lucknow. Switch between the member site, a Hindi hotel partner portal and an admin panel to buy a membership, book stays with points, and confirm bookings. Works like a travel booking app with a points wallet.",
  },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#c2410c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
