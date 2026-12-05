import Link from "next/link";
import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { dict } from "@/lib/i18n";

export function Frame({ lang, children, wide = false }: { lang: Lang; children: ReactNode; wide?: boolean }) {
  const t = dict[lang];
  return (
    <div className={wide ? "frame frame-wide" : "frame"}>
      <header className="top">
        <Link href="/" className="wordmark">
          moos
        </Link>
      </header>
      <main>{children}</main>
      <footer className="bottom">
        <Link href="/privacy">{t.privacy}</Link>
        <Link href="/terms">{t.terms}</Link>
      </footer>
    </div>
  );
}

/** A white card tucked into the green envelope. */
export function Letter({ children, pocket = true, className }: { children: ReactNode; pocket?: boolean; className?: string }) {
  return (
    <div className={["envelope", pocket ? null : "envelope-open", className].filter(Boolean).join(" ")}>
      <div className="letter">{children}</div>
      {pocket ? <div className="pocket" aria-hidden="true" /> : null}
    </div>
  );
}
