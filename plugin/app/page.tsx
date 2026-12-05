import { Frame } from "@/components/frame";
import { directoryLinks } from "@/lib/apps";
import { dict } from "@/lib/i18n";
import { requestLang } from "@/lib/request-lang";

export default async function Home() {
  const lang = await requestLang();
  const t = dict[lang];
  const links = directoryLinks();
  return (
    <Frame lang={lang}>
      <h1>{t.tagline}</h1>
      <p className="lead">{t.intro}</p>
      <section className="card">
        <ol className="steps">
          {t.steps.map((step) => (
            <li key={step}>
              <p>{step}</p>
            </li>
          ))}
        </ol>
      </section>
      {links.length ? (
        <div className="actions">
          {links.map((l) => (
            <a key={l.app} className="button" href={l.url}>
              {t.addTo(l.app)}
            </a>
          ))}
        </div>
      ) : (
        <p className="note">{t.comingSoon}</p>
      )}
    </Frame>
  );
}
