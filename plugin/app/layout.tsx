import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { baseUrl } from "@/lib/config";
import { requestLang } from "@/lib/request-lang";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl()),
  title: "Moos",
  description: "The gift that shows you really know them. Moos asks your friends good questions in ChatGPT or Claude.",
};

export const viewport: Viewport = { themeColor: "#FBF7F1" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={await requestLang()}>
      <body>{children}</body>
    </html>
  );
}
