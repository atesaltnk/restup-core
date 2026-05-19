import type { Metadata } from "next";
import {
  Marcellus,
  Manrope,
} from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const marcellus = Marcellus({
  variable: "--font-marcellus",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "Rest-Up",
    template: "%s | Rest-Up",
  },
  description:
    "Rest-Up is a premium restaurant operating system with a public website, tenant-aware admin dashboard, and Neon-backed backend.",
  openGraph: {
    title: "Rest-Up",
    description:
      "A polished multi-tenant restaurant platform for reservations, ordering, content, reporting, and operations.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${marcellus.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
