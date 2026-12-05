export type Lang = "en" | "fr" | "nl";

/** Picks English, French or Dutch from the browser's Accept-Language header. */
export function pickLang(acceptLanguage: string | null): Lang {
  const prefs = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { lang: tag.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { lang } of prefs) if (lang === "en" || lang === "fr" || lang === "nl") return lang;
  return "en";
}

type Dict = {
  tagline: string;
  intro: string;
  steps: [string, string, string];
  addTo: (app: string) => string;
  comingSoon: string;
  privacy: string;
  terms: string;
  invited: string;
  inviteTitle: (friend: string, organizer: string | null) => string;
  inviteLead: string;
  stepAdd: string;
  stepAddHelp: string;
  stepStart: string;
  openIn: (app: string) => string;
  orPaste: string;
  joinPrompt: (code: string) => string;
  copy: string;
  copied: string;
  selected: string;
  inviteFootnote: (organizer: string | null, date: string) => string;
  expiredTitle: string;
  expiredText: string;
  privateLink: string;
  giftFor: (friend: string) => string;
  sharedSoFar: (n: number) => string;
  organizerHow: string;
  copyPrivate: string;
  shareAgain: string;
  keepPrivate: string;
  notFoundOrganizer: string;
  demoLabel: string;
  demoGift: string;
  demoRows: [Row, Row, Row];
  demoIdeaLabel: string;
  demoIdea: string;
  howTitle: string;
  alreadyShared: (n: number) => string;
  waiting: string;
};

type Row = { name: string; note: string };

const en: Dict = {
  tagline: "The gift that shows you really know them.",
  intro:
    "Moos asks everyone who knows your friend a few good questions, right inside ChatGPT or Claude. Then it helps you choose one gift from everything they said.",
  steps: [
    "Ask your assistant: “Help me find a gift for Sarah with the group.”",
    "Share the invitation in your group chat. Each friend talks to their own assistant for two minutes.",
    "Ask “What did everyone say?” and get ideas that fit.",
  ],
  addTo: (app) => `Add Moos to ${app}`,
  comingSoon: "Coming soon to ChatGPT and Claude.",
  privacy: "Privacy",
  terms: "Terms",
  invited: "You're invited",
  inviteTitle: (friend, organizer) =>
    organizer ? `Help ${organizer} find a gift for ${friend}` : `Help find a gift for ${friend}`,
  inviteLead: "It takes about two minutes in your own ChatGPT or Claude. Moos asks a few questions, and you approve what gets shared.",
  stepAdd: "Add Moos to your assistant",
  stepAddHelp: "Search for “Moos” in the apps of ChatGPT or Claude.",
  stepStart: "Start the conversation",
  openIn: (app) => `Open in ${app}`,
  orPaste: "Or paste this into your assistant:",
  joinPrompt: (code) => `Join Moos gift ${code}`,
  copy: "Copy",
  copied: "Copied",
  selected: "Selected: now copy",
  inviteFootnote: (organizer, date) =>
    `Only ${organizer ?? "the organizer"} sees your summary. Everything is deleted on ${date}.`,
  expiredTitle: "This invitation is no longer open",
  expiredText: "It may have a typo, or the gift is over. Ask the organizer for a fresh link.",
  privateLink: "Your private link",
  giftFor: (friend) => `${friend}'s gift`,
  sharedSoFar: (n) => (n === 0 ? "Nobody has shared yet." : n === 1 ? "1 friend has shared so far." : `${n} friends have shared so far.`),
  organizerHow: "To read what they said and get gift ideas, paste this page's link into ChatGPT or Claude.",
  copyPrivate: "Copy private link",
  shareAgain: "Invitation link for the group",
  keepPrivate: "Keep this link to yourself: anyone who has it can read the answers.",
  notFoundOrganizer: "This private link doesn't match an open gift. It may be mistyped, or the gift has expired.",
  demoLabel: "Example",
  demoGift: "Sarah's 30th",
  demoRows: [
    { name: "Ibra", note: "Took a pottery class in October. Hasn't stopped talking about it." },
    { name: "Lina", note: "Watches throwing videos at 1am, but has no room for a wheel." },
    { name: "Tom", note: "Whatever you do, no more mugs." },
  ],
  demoIdeaLabel: "The gift",
  demoIdea: "A wheel-throwing workshop for two, at a studio near her.",
  howTitle: "How it works",
  alreadyShared: (n) => (n === 0 ? "Nobody has shared yet. You can go first." : n === 1 ? "1 person has shared. Your turn." : `${n} people have shared. Your turn.`),
  waiting: "Waiting for the others",
};

const fr: Dict = {
  tagline: "Le cadeau qui montre que tu connais vraiment la personne.",
  intro:
    "Moos pose quelques bonnes questions à tous ceux qui connaissent ton ami, directement dans ChatGPT ou Claude. Puis il t'aide à choisir un cadeau à partir de tout ce qu'ils ont dit.",
  steps: [
    "Demande à ton assistant : « Aide-moi à trouver un cadeau pour Sarah avec le groupe. »",
    "Partage l'invitation dans le groupe. Chaque ami parle deux minutes avec son propre assistant.",
    "Demande « Qu'est-ce que tout le monde a dit ? » et reçois des idées qui collent.",
  ],
  addTo: (app) => `Ajouter Moos à ${app}`,
  comingSoon: "Bientôt dans ChatGPT et Claude.",
  privacy: "Confidentialité",
  terms: "Conditions",
  invited: "Tu es invité",
  inviteTitle: (friend, organizer) =>
    organizer ? `Aide ${organizer} à trouver un cadeau pour ${friend}` : `Aide à trouver un cadeau pour ${friend}`,
  inviteLead:
    "Ça prend environ deux minutes, dans ton propre ChatGPT ou Claude. Moos pose quelques questions, et tu valides ce qui est partagé.",
  stepAdd: "Ajoute Moos à ton assistant",
  stepAddHelp: "Cherche « Moos » dans les apps de ChatGPT ou de Claude.",
  stepStart: "Lance la conversation",
  openIn: (app) => `Ouvrir dans ${app}`,
  orPaste: "Ou colle ceci dans ton assistant :",
  joinPrompt: (code) => `Rejoindre le cadeau Moos ${code}`,
  copy: "Copier",
  copied: "Copié",
  selected: "Sélectionné : copie-le",
  inviteFootnote: (organizer, date) =>
    `Seul ${organizer ?? "l'organisateur"} voit ton résumé. Tout est effacé le ${date}.`,
  expiredTitle: "Cette invitation n'est plus ouverte",
  expiredText: "Il y a peut-être une faute de frappe, ou le cadeau est terminé. Demande un nouveau lien à l'organisateur.",
  privateLink: "Ton lien privé",
  giftFor: (friend) => `Le cadeau de ${friend}`,
  sharedSoFar: (n) =>
    n === 0 ? "Personne n'a encore répondu." : n === 1 ? "1 ami a répondu pour l'instant." : `${n} amis ont répondu pour l'instant.`,
  organizerHow: "Pour lire ce qu'ils ont dit et recevoir des idées, colle le lien de cette page dans ChatGPT ou Claude.",
  copyPrivate: "Copier le lien privé",
  shareAgain: "Lien d'invitation pour le groupe",
  keepPrivate: "Garde ce lien pour toi : toute personne qui l'a peut lire les réponses.",
  notFoundOrganizer: "Ce lien privé ne correspond à aucun cadeau ouvert. Il est peut-être mal copié, ou le cadeau a expiré.",
  demoLabel: "Exemple",
  demoGift: "Les 30 ans de Sarah",
  demoRows: [
    { name: "Ibra", note: "A pris un cours de poterie en octobre. N'arrête pas d'en parler." },
    { name: "Lina", note: "Regarde des vidéos de tournage à 1 h du matin, mais n'a pas la place pour un tour." },
    { name: "Tom", note: "Surtout, plus de tasses." },
  ],
  demoIdeaLabel: "Le cadeau",
  demoIdea: "Un atelier de tournage pour deux, dans un studio près de chez elle.",
  howTitle: "Comment ça marche",
  alreadyShared: (n) =>
    n === 0 ? "Personne n'a encore répondu. Tu peux commencer." : n === 1 ? "1 personne a déjà répondu. À toi." : `${n} personnes ont déjà répondu. À toi.`,
  waiting: "En attente des autres",
};

const nl: Dict = {
  tagline: "Het cadeau dat laat zien dat je iemand echt kent.",
  intro:
    "Moos stelt iedereen die je vriend kent een paar goede vragen, gewoon in ChatGPT of Claude. Daarna helpt het je één cadeau te kiezen uit alles wat ze vertelden.",
  steps: [
    "Vraag je assistent: “Help me met de groep een cadeau voor Sarah te vinden.”",
    "Deel de uitnodiging in de groepschat. Elke vriend praat twee minuten met zijn eigen assistent.",
    "Vraag “Wat heeft iedereen gezegd?” en krijg ideeën die passen.",
  ],
  addTo: (app) => `Moos toevoegen aan ${app}`,
  comingSoon: "Binnenkort in ChatGPT en Claude.",
  privacy: "Privacy",
  terms: "Voorwaarden",
  invited: "Je bent uitgenodigd",
  inviteTitle: (friend, organizer) =>
    organizer ? `Help ${organizer} een cadeau voor ${friend} te vinden` : `Help een cadeau voor ${friend} te vinden`,
  inviteLead: "Het duurt ongeveer twee minuten, in je eigen ChatGPT of Claude. Moos stelt een paar vragen en jij keurt goed wat gedeeld wordt.",
  stepAdd: "Voeg Moos toe aan je assistent",
  stepAddHelp: "Zoek “Moos” bij de apps van ChatGPT of Claude.",
  stepStart: "Start het gesprek",
  openIn: (app) => `Openen in ${app}`,
  orPaste: "Of plak dit in je assistent:",
  joinPrompt: (code) => `Doe mee met Moos-cadeau ${code}`,
  copy: "Kopiëren",
  copied: "Gekopieerd",
  selected: "Geselecteerd: kopieer nu",
  inviteFootnote: (organizer, date) =>
    `Alleen ${organizer ?? "de organisator"} ziet je samenvatting. Alles wordt gewist op ${date}.`,
  expiredTitle: "Deze uitnodiging is niet meer open",
  expiredText: "Misschien zit er een tikfout in, of het cadeau is afgerond. Vraag de organisator om een nieuwe link.",
  privateLink: "Je privélink",
  giftFor: (friend) => `Het cadeau voor ${friend}`,
  sharedSoFar: (n) =>
    n === 0 ? "Nog niemand heeft iets gedeeld." : n === 1 ? "1 vriend heeft al iets gedeeld." : `${n} vrienden hebben al iets gedeeld.`,
  organizerHow: "Plak de link van deze pagina in ChatGPT of Claude om te lezen wat ze zeiden en cadeau-ideeën te krijgen.",
  copyPrivate: "Privélink kopiëren",
  shareAgain: "Uitnodigingslink voor de groep",
  keepPrivate: "Hou deze link voor jezelf: iedereen die hem heeft, kan de antwoorden lezen.",
  notFoundOrganizer: "Deze privélink hoort bij geen open cadeau. Misschien is hij verkeerd gekopieerd, of het cadeau is verlopen.",
  demoLabel: "Voorbeeld",
  demoGift: "Sarah wordt 30",
  demoRows: [
    { name: "Ibra", note: "Volgde in oktober een pottenbakcursus. Praat over niets anders." },
    { name: "Lina", note: "Kijkt om 1 uur 's nachts draaivideo's, maar heeft geen plek voor een draaischijf." },
    { name: "Tom", note: "Alsjeblieft geen mokken meer." },
  ],
  demoIdeaLabel: "Het cadeau",
  demoIdea: "Een draaiworkshop voor twee, in een atelier bij haar in de buurt.",
  howTitle: "Zo werkt het",
  alreadyShared: (n) =>
    n === 0 ? "Nog niemand heeft geantwoord. Jij mag beginnen." : n === 1 ? "1 persoon heeft al geantwoord. Nu jij." : `${n} mensen hebben al geantwoord. Nu jij.`,
  waiting: "Wachten op de anderen",
};

export const dict: Record<Lang, Dict> = { en, fr, nl };

export function formatDate(iso: string, lang: Lang): string {
  const locale = { en: "en-GB", fr: "fr-BE", nl: "nl-BE" }[lang];
  return new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Brussels" });
}

/** The date as a postmark sets it: "14 MARS" over "2027". */
export function postmarkDate(iso: string, lang: Lang): { dayMonth: string; year: string } {
  const locale = { en: "en-GB", fr: "fr-BE", nl: "nl-BE" }[lang];
  const d = new Date(iso);
  const dayMonth = d.toLocaleDateString(locale, { day: "numeric", month: "short", timeZone: "Europe/Brussels" });
  const year = d.toLocaleDateString(locale, { year: "numeric", timeZone: "Europe/Brussels" });
  return { dayMonth: dayMonth.replace(/\.$/, "").toLocaleUpperCase(locale), year };
}
