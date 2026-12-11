import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Traveller Portal | Secure Sign In",
  description: "A Next.js authentication, session, role-protection and MFA assignment.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><div className="page-shell"><SiteHeader />{children}</div></body></html>;
}
