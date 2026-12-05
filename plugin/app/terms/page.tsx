import type { Metadata } from "next";
import { Frame, Letter } from "@/components/frame";

export const metadata: Metadata = { title: "Terms · Moos" };

// DRAFT: replace the bracketed placeholders and have it reviewed before publishing Moos in any directory.
export default function Terms() {
  return (
    <Frame lang="en">
      <Letter pocket={false} className="prose">
        <h1>Terms</h1>
        <p className="draft">Draft, not yet in force.</p>
        <p>Moos is a free tool for finding group gifts with friends. By using it you agree to these terms.</p>

        <h2>Using Moos</h2>
        <ul>
          <li>Use it for personal gifts. Share only what you would be comfortable telling the organizer directly.</li>
          <li>Don&apos;t share sensitive details about anyone, or anything unlawful or hurtful.</li>
          <li>Keep your private organizer link to yourself: anyone who has it can read the answers.</li>
        </ul>

        <h2>Gift ideas and money</h2>
        <p>
          Gift ideas come from your own AI assistant. Check prices, availability and sellers yourself before buying. Moos never handles money,
          and is not part of any payment or purchase between you, your friends or a shop.
        </p>

        <h2>The service</h2>
        <p>
          Moos is provided as it is, without guarantees. It may change or stop at any time. To the extent the law allows, Moos is not liable for
          indirect losses arising from its use.
        </p>

        <h2>Law and contact</h2>
        <p>These terms are governed by [Belgian] law. Questions: [contact email].</p>
      </Letter>
    </Frame>
  );
}
