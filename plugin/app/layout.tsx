import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { baseUrl } from "@/lib/config";
import { requestLang } from "@/lib/request-lang";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
  display: "swap",
});

// For the invitation code and links only: things people copy or type.
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl()),
  title: "Moos",
  description: "The gift that shows you really know them. Moos asks your friends good questions in ChatGPT or Claude.",
};

export const viewport: Viewport = { themeColor: "#005338" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={await requestLang()} className={`${bricolage.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
