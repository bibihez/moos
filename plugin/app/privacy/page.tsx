import type { Metadata } from "next";
import { Frame, Letter } from "@/components/frame";

export const metadata: Metadata = { title: "Privacy · Moos" };

// DRAFT: replace the bracketed placeholders and have it reviewed before publishing Moos in any directory.
export default function Privacy() {
  return (
    <Frame lang="en">
      <Letter pocket={false} className="prose">
        <h1>Privacy</h1>
        <p className="draft">Draft, not yet in force.</p>
        <p>Moos helps friends find a group gift. It keeps as little as it can, for as short a time as it can.</p>

        <h2>What Moos keeps</h2>
        <ul>
          <li>For each gift: the first name of the person it is for, and if given the occasion, its date, the budget and the organizer&apos;s first name.</li>
          <li>For each person who shares: their first name, the summary they approved, a few topic tags, anything to avoid, and the time.</li>
        </ul>
        <p>Moos does not keep conversations, email addresses, phone numbers or accounts. It sets no tracking cookies and shows no ads.</p>

        <h2>Who sees it</h2>
        <p>
          The organizer, through their private link, sees every summary with the first name of who wrote it. Other people who join the gift
          only see which topics are already covered, never names or summaries. Nobody else sees it, and Moos sells nothing to anyone.
        </p>

        <h2>Your AI assistant</h2>
        <p>
          Conversations happen in ChatGPT or Claude, under their own privacy policies. Moos only receives what the assistant sends to it
          through Moos&apos;s tools: the details above.
        </p>

        <h2>How long</h2>
        <p>Everything about a gift is deleted automatically 60 days after it starts, or 30 days after the occasion if that is later.</p>

        <h2>Where</h2>
        <p>Data is stored with Supabase in [region] and the site runs on Vercel.</p>

        <h2>Your rights</h2>
        <p>
          You, or the person a gift is for, can ask to see, correct or delete what Moos holds. Write to [contact email] with the invitation
          code, and it is done within 30 days. Please don&apos;t share sensitive details such as health, religion or politics.
        </p>

        <h2>Who runs Moos</h2>
        <p>[Operator name and address], [contact email].</p>
      </Letter>
    </Frame>
  );
}
