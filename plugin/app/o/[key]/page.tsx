import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { CopyButton } from "@/components/copy-button";
import { Frame, Letter } from "@/components/frame";
import { Tick } from "@/components/icons";
import { parseOrganizerKey } from "@/lib/codes";
import { organizerLink } from "@/lib/config";
import { getStore } from "@/lib/get-store";
import { dict, formatDate } from "@/lib/i18n";
import { organizerStatus } from "@/lib/moos";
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
        <Letter pocket={false}>
          <h1 className="title">{t.expiredTitle}</h1>
          <p className="lead">{t.notFoundOrganizer}</p>
        </Letter>
      </Frame>
    );
  }

  const { collection, friends } = status;
  const privateLink = organizerLink(key);
  const when = [collection.occasion, collection.occasionDate ? formatDate(collection.occasionDate, lang) : null].filter(Boolean);

  return (
    <Frame lang={lang}>
      <section className="masthead">
        <h1 className="display display-sm">{t.giftFor(collection.friendName)}</h1>
        {when.length ? <p className="lede">{when.join(" · ")}</p> : null}
      </section>

      <Letter>
        <h2 className="slip-title">{t.sharedSoFar(friends.length)}</h2>
        <ol className="slip slip-names">
          {friends.map((name, i) => (
            <li key={name} style={{ "--i": i } as CSSProperties}>
              <span className="slip-name">{name}</span>
              <Tick className="slip-tick" />
            </li>
          ))}
          <li className="slip-pending">
            <span className="slip-name">{t.waiting}</span>
          </li>
        </ol>

        <section className="read" aria-labelledby="read-title">
          <h2 id="read-title">{t.privateLink}</h2>
          <p className="hint">{t.organizerHow}</p>
          <div className="well">
            <span className="well-text">{privateLink}</span>
            <CopyButton text={privateLink} label={t.copy} copiedLabel={t.copied} selectedLabel={t.selected} />
          </div>
          <p className="warn">{t.keepPrivate}</p>
        </section>
      </Letter>

      <section className="panel">
        <h2>{t.shareAgain}</h2>
        <div className="well well-dark">
          <span className="well-text">{status.inviteLink}</span>
          <CopyButton text={status.inviteLink} label={t.copy} copiedLabel={t.copied} selectedLabel={t.selected} />
        </div>
      </section>
    </Frame>
  );
}
