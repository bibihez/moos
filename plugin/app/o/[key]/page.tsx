import type { Metadata } from "next";
import { CopyButton } from "@/components/copy-button";
import { Frame } from "@/components/frame";
import { parseOrganizerKey } from "@/lib/codes";
import { getStore } from "@/lib/get-store";
import { dict } from "@/lib/i18n";
import { organizerStatus } from "@/lib/moos";
import { organizerLink } from "@/lib/config";
import { requestLang } from "@/lib/request-lang";

export const metadata: Metadata = {
  title: "Moos",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function OrganizerPage({ params }: { params: Promise<{ key: string }> }) {
  const lang = await requestLang();
  const t = dict[lang];
  const key = parseOrganizerKey((await params).key);
  const status = key ? await organizerStatus(getStore(), key) : null;

  if (!key || !status) {
    return (
      <Frame lang={lang}>
        <h1>{t.expiredTitle}</h1>
        <p className="lead">{t.notFoundOrganizer}</p>
      </Frame>
    );
  }

  const privateLink = organizerLink(key);
  return (
    <Frame lang={lang}>
      <p className="eyebrow">{t.privateLink}</p>
      <h1>{t.giftFor(status.collection.friendName)}</h1>
      <p className="big-number">{status.friendsShared}</p>
      <p className="lead">{t.sharedSoFar(status.friendsShared)}</p>
      <section className="card">
        <p style={{ margin: 0 }}>{t.organizerHow}</p>
        <div className="code-row">
          <span className="code">{privateLink}</span>
          <CopyButton text={privateLink} label={t.copy} copiedLabel={t.copied} />
        </div>
      </section>
      <section className="card">
        <h2>{t.shareAgain}</h2>
        <div className="code-row">
          <span className="code">{status.inviteLink}</span>
          <CopyButton text={status.inviteLink} label={t.copy} copiedLabel={t.copied} />
        </div>
      </section>
      <p className="note">{t.keepPrivate}</p>
    </Frame>
  );
}
