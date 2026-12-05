import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { CopyButton } from "@/components/copy-button";
import { Frame, Letter } from "@/components/frame";
import { Arrow, Tick } from "@/components/icons";
import { Postmark } from "@/components/postmark";
import { Stamp } from "@/components/stamp";
import { directoryLinks, openChatLinks } from "@/lib/apps";
import { formatInviteCode, parseInviteCode } from "@/lib/codes";
import { getStore } from "@/lib/get-store";
import { dict, formatDate, postmarkDate } from "@/lib/i18n";
import { sharedCount } from "@/lib/moos";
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
  const { code } = await params;
  const collection = await load(code);

  if (!collection) {
    const parsed = parseInviteCode(code);
    return (
      <Frame lang={lang}>
        <Letter pocket={false}>
          {parsed ? (
            <div className="letter-head letter-head-end">
              <Stamp code={formatInviteCode(parsed)} void />
            </div>
          ) : null}
          <h1 className="title">{t.expiredTitle}</h1>
          <p className="lead">{t.expiredText}</p>
        </Letter>
      </Frame>
    );
  }

  const inviteCode = formatInviteCode(collection.inviteCode);
  const prompt = t.joinPrompt(inviteCode);
  const adds = directoryLinks();
  const shared = await sharedCount(getStore(), collection);
  const date = collection.occasionDate ? postmarkDate(collection.occasionDate, lang) : null;
  const postmarkLabel = [
    collection.occasion,
    collection.occasionDate ? formatDate(collection.occasionDate, lang) : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Frame lang={lang}>
      <Letter>
        <div className="letter-head letter-head-end">
          <Stamp code={inviteCode} />
          <Postmark
            top={(collection.occasion ?? collection.friendName).toLocaleUpperCase(lang)}
            bottom={(collection.occasion ? collection.friendName : "moos").toLocaleUpperCase(lang)}
            dayMonth={date?.dayMonth ?? null}
            year={date?.year ?? null}
            label={postmarkLabel || collection.friendName}
          />
        </div>

        <h1 className="title">{t.inviteTitle(collection.friendName, collection.organizerName)}</h1>
        <p className="lead">{t.inviteLead}</p>

        <p className="progress">
          <span className="ticks" aria-hidden="true">
            {Array.from({ length: Math.min(shared, 6) }, (_, i) => (
              <Tick key={i} className="tick" style={{ "--i": i } as CSSProperties} />
            ))}
            <span className="tick-open" />
          </span>
          <span>{t.alreadyShared(shared)}</span>
        </p>

        <ol className="todo">
          <li>
            <h2>{t.stepAdd}</h2>
            {adds.length ? (
              <div className="actions">
                {adds.map((l) => (
                  <a key={l.app} className="btn btn-quiet" href={l.url}>
                    <span>{l.app}</span>
                    <Arrow />
                  </a>
                ))}
              </div>
            ) : (
              <p className="hint">{t.stepAddHelp}</p>
            )}
          </li>
          <li>
            <h2>{t.stepStart}</h2>
            <div className="actions">
              {openChatLinks(prompt).map((l) => (
                <a key={l.app} className="btn btn-green" href={l.url}>
                  <span>{t.openIn(l.app)}</span>
                  <Arrow />
                </a>
              ))}
            </div>
            <p className="hint">{t.orPaste}</p>
            <div className="well">
              {/* A non-breaking hyphen keeps the code on one line; the copied text keeps the plain one. */}
              <span className="well-text">{prompt.replace("-", "\u2011")}</span>
              <CopyButton text={prompt} label={t.copy} copiedLabel={t.copied} selectedLabel={t.selected} />
            </div>
          </li>
        </ol>
      </Letter>
      <p className="aside">{t.inviteFootnote(collection.organizerName, formatDate(collection.expiresAt, lang))}</p>
    </Frame>
  );
}
