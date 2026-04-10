import type { Metadata } from "next";
import { Noto_Serif, Inter, Space_Grotesk } from "next/font/google";

import { AppProviders } from "@/components/providers/app-providers";

import "./globals.css";

const sansFont = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

const serifFont = Noto_Serif({
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-heading",
});

const monoFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-label",
});

export const metadata: Metadata = {
  title: {
    default: "Alumni Bridge",
    template: "%s | Alumni Bridge",
  },
  description:
    "An alumni community for mentorship, messages, profiles, and events.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" style={{ colorScheme: "light" }} suppressHydrationWarning>
      <body suppressHydrationWarning className={`${sansFont.variable} ${serifFont.variable} ${monoFont.variable} antialiased bg-background text-foreground selection:bg-[#735a3a]/20 selection:text-foreground`}>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
