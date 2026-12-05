import type { CSSProperties } from "react";
import { Frame, Letter } from "@/components/frame";
import { Arrow, Tick } from "@/components/icons";
import { Stamp } from "@/components/stamp";
import { directoryLinks } from "@/lib/apps";
import { dict } from "@/lib/i18n";
import { requestLang } from "@/lib/request-lang";

export default async function Home() {
  const lang = await requestLang();
  const t = dict[lang];
  const links = directoryLinks();
  return (
    <Frame lang={lang} wide>
      <h1 className="display">{t.tagline}</h1>

      <div className="home-body">
        <div className="hero-copy">
          <p className="lede">{t.intro}</p>
          {links.length ? (
            <div className="actions">
              {links.map((l) => (
                <a key={l.app} className="btn btn-pink" href={l.url}>
                  <span>{t.addTo(l.app)}</span>
                  <Arrow />
                </a>
              ))}
            </div>
          ) : (
            <p className="soon">{t.comingSoon}</p>
          )}
        </div>

        <Letter className="demo">
          <div className="letter-head">
            <div className="address">
              <p className="address-title">{t.demoGift}</p>
              <p className="tag">{t.demoLabel}</p>
            </div>
            <Stamp code="K7F2-M9QX" />
          </div>
          <ol className="slip">
            {t.demoRows.map((row, i) => (
              <li key={row.name} style={{ "--i": i } as CSSProperties}>
                <span className="slip-name">{row.name}</span>
                <span className="slip-note">{row.note}</span>
                <Tick className="slip-tick" />
              </li>
            ))}
            <li className="slip-total">
              <span className="slip-name">{t.demoIdeaLabel}</span>
              <span className="slip-note">{t.demoIdea}</span>
            </li>
          </ol>
        </Letter>

        <section className="how" aria-labelledby="how-title">
          <h2 id="how-title">{t.howTitle}</h2>
          <ol className="steps">
            {t.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      </div>
    </Frame>
  );
}
