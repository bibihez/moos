import Link from "next/link";
import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { dict } from "@/lib/i18n";

export function Frame({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = dict[lang];
  return (
    <div className="frame">
      <header>
        <Link href="/" className="wordmark" aria-label="Moos">
          moos
        </Link>
      </header>
      <main>{children}</main>
      <footer>
        <Link href="/privacy">{t.privacy}</Link>
        <span aria-hidden="true">·</span>
        <Link href="/terms">{t.terms}</Link>
      </footer>
    </div>
  );
}
