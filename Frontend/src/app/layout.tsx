import type { Metadata } from "next";
import "./globals.css";
import "./premium.css";
import "./readability.css";
import "./tinted-glass.css";
import "./studio-dashboard.css";
import "./circuit-auth.css";
export const metadata: Metadata = { title: { default: "MoneyNest — Your money, in good hands", template: "%s | MoneyNest" }, description: "A calmer, clearer way to manage your money." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
