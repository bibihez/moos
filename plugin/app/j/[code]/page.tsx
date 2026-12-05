import type { Metadata } from "next";
import { CopyButton } from "@/components/copy-button";
import { Frame } from "@/components/frame";
import { directoryLinks, openChatLinks } from "@/lib/apps";
import { formatInviteCode, parseInviteCode } from "@/lib/codes";
import { getStore } from "@/lib/get-store";
import { dict, formatDate } from "@/lib/i18n";
import { requestLang } from "@/lib/request-lang";

type Props = { params: Promise<{ code: string }> };

async function load(code: string) {
  const parsed = parseInviteCode(code);
  return parsed ? getStore().findByInviteCode(parsed) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = await load((await params).code);
  const t = dict[await requestLang()];
  if (!collection) return { title: "Moos", robots: { index: false } };
  const title = t.inviteTitle(collection.friendName, collection.organizerName);
  return {
    title: `${title} · Moos`,
    description: t.inviteLead,
    robots: { index: false, follow: false },
    openGraph: { title, description: t.inviteLead, siteName: "Moos" },
  };
}

export default async function InvitePage({ params }: Props) {
  const lang = await requestLang();
  const t = dict[lang];
  const collection = await load((await params).code);

  if (!collection) {
    return (
      <Frame lang={lang}>
        <h1>{t.expiredTitle}</h1>
        <p className="lead">{t.expiredText}</p>
      </Frame>
    );
  }

  const prompt = t.joinPrompt(formatInviteCode(collection.inviteCode));
  const adds = directoryLinks();

  return (
    <Frame lang={lang}>
      <p className="eyebrow">{t.invited}</p>
      <h1>{t.inviteTitle(collection.friendName, collection.organizerName)}</h1>
      <p className="lead">{t.inviteLead}</p>
      <section className="card">
        <ol className="steps">
          <li>
            <h2>{t.stepAdd}</h2>
            {adds.length ? (
              <div className="actions">
                {adds.map((l) => (
                  <a key={l.app} className="button button-quiet" href={l.url}>
                    {l.app}
                  </a>
                ))}
              </div>
            ) : (
              <p>{t.stepAddHelp}</p>
            )}
          </li>
          <li>
            <h2>{t.stepStart}</h2>
            <div className="actions">
              {openChatLinks(prompt).map((l) => (
                <a key={l.app} className="button" href={l.url}>
                  {t.openIn(l.app)}
                </a>
              ))}
            </div>
            <p className="note">{t.orPaste}</p>
            <div className="code-row">
              <span className="code">{prompt}</span>
              <CopyButton text={prompt} label={t.copy} copiedLabel={t.copied} />
            </div>
          </li>
        </ol>
      </section>
      <p className="note">{t.inviteFootnote(collection.organizerName, formatDate(collection.expiresAt, lang))}</p>
    </Frame>
  );
}
