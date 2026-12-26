import type { Metadata } from "next";
import { Header, Footer } from "@/components/shell";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Roast My GitHub — Your code has a personality", template: "%s | Roast My GitHub" },
  description: "Turn your public GitHub habits into a developer trading card. Five classes, four stats, and one lovingly specific roast.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><a className="skip-link" href="#main">Skip to content</a><div className="site-wrap"><Header/>{children}<Footer/></div></body></html>;
}
