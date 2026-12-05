# Moos design system

The world: **the envelope that goes round.** It's like the card a group passes around for a birthday: everyone adds their bit about the friend, and the organizer gets the full envelope back.

Each page sits on a deep green envelope with its flap folded over the top. The content is a white letter tucked into the envelope's pocket. A pink postage stamp carries the invitation code. A circulation slip ticks off each friend who has shared.

All tokens live in `app/globals.css`.

## Colour

Strategy: Committed. The green carries the whole page; pink is the one accent; the letter is plain white paper, never cream.

| Token | Value | Use |
| --- | --- | --- |
| `--green` | `oklch(0.39 0.085 163)` (#005338) | Page ground, primary button on paper, `theme-color` |
| `--green-deep` | `oklch(0.33 0.075 164)` | The envelope flap and pocket, hover of green buttons, wells on green |
| `--green-hi` | `oklch(0.47 0.09 162)` | Rules and borders on green |
| `--on-green` | `oklch(0.975 0.012 150)` | Text on green (8.6:1) |
| `--on-green-soft` | `oklch(0.86 0.045 158)` | Secondary text on green (6.1:1) |
| `--paper` | `oklch(0.988 0.004 150)` | The letter |
| `--paper-2` | `oklch(0.955 0.012 155)` | Wells holding text to copy |
| `--rule` | `oklch(0.89 0.02 158)` | Hairlines on paper |
| `--ink` | `oklch(0.25 0.035 163)` | Text on paper (15:1), the slip's top rule, stamp frame |
| `--ink-soft` | `oklch(0.46 0.03 163)` | Secondary text on paper (6.8:1) |
| `--pink` | `oklch(0.78 0.15 4)` | Stamp, the slip's gift row, step numerals, "Coming soon" line, primary button on green, focus ring on green |
| `--pink-deep` | `oklch(0.52 0.17 4)` | Ticks, tags, focus ring on paper (5.9:1 on paper) |

Selection is pink on ink. The focus ring is 3px: pink on green, deep pink on paper.

## Type

- **Bricolage Grotesque** (variable: opsz, wdth, wght), loaded with `next/font/google`. It sets everything, and `font-optical-sizing: auto` gives the display cut at large sizes.
  - Display: weight 760, `font-stretch: 86%`, line-height 0.95, tracking -0.035em, `clamp(44px, 12vw, 92px)` (96px on desktop).
  - Letter title: weight 730, 88% width, `clamp(31px, 8.4vw, 46px)`.
  - Body: 17px/1.5. Lede: 19px.
- **JetBrains Mono**, only for what people copy or type: the code on the stamp and the text in wells.
- The only small uppercase label is the `.tag` ("Example"): 12px, weight 700, tracking 0.06em, under the slip's title. Nothing sits above a heading: the draft notice on legal pages comes after the title, in sentence case.

## Components

- **Frame** (`src/components/frame.tsx`): wordmark, main, footer links. `wide` is for the home page.
- **Letter**: the white card. `pocket` (the default) tucks its bottom edge into the green envelope front. The letter needs about 84px of bottom padding so content clears the pocket. Use `pocket={false}` for short notices and legal text.
- **Stamp**: a 90×110 perforated pink stamp with a framed face, "moos" and the code on two lines. Its size stays a multiple of the 10px perforation step. `void` greys it out and strikes it through for an invitation that is no longer open.
- **Postmark** (`src/components/postmark.tsx`): a round cancellation on the invitation, set left of the stamp on the paper.
  - Top arc: the occasion, or the friend's name if no occasion was given. Bottom arc: the friend's name, or "MOOS".
  - Centre: the date as "14 MARS" over "2027", or two bars if no date was given.
  - Three wavy lines run across the stamp, between its brand and its code, so the code stays readable. The postmark has the same 3° tilt as the stamp, which keeps the lines parallel to its contents.
  - The ink is uneven, through an SVG noise mask, and blends with `multiply`.
  - Long text is squeezed with `textLength`, then cut with an ellipsis: past 17 and 24 characters on the top arc, past 10 and 14 on the bottom. The full occasion and date are in the SVG's `aria-label`.
- **Slip**: a 2px ink top rule, then rows of name, note and a circled pink tick. Below 420px the note drops under the name.
  - On the home example, the last row is the total, `.slip-total`: "The gift" in the name column and the idea at 19px, on a pink row that overhangs the slip by 12px on each side.
  - On the organizer page, the rows are names only, ending with a dashed "waiting for the others" row. The private link (its well, the instructions and the warning) sits in the same letter below the slip, and only the group invitation link stays on the green.
  - On the invitation, the progress line shows one tick per person who has shared, then a dashed open circle for "you".
- **Buttons** (`.btn`): 54px tall, radius 10px, label left, drawn arrow right. Variants:
  - `btn-green`: primary on paper.
  - `btn-pink`: primary on green.
  - `btn-quiet`: outline on paper.
- **Well and copy button**: a tinted box with mono text and a white copy button. The button wraps under the text on narrow screens and announces "Copied" through `aria-live`.
- **Steps**:
  - On the invitation (`.todo`), steps are numbered with filled ink discs.
  - On the home page (`.steps`), steps use large pink numerals on green rules.
- **Icons** (`src/components/icons.tsx`): authored SVG, 2–2.4px round strokes. No emoji or Unicode glyphs as icons.

## Motion

One authored moment, and only when `prefers-reduced-motion` allows it:

1. The letter slides up out of the pocket (1000ms, expo ease-out, from 40px). A bottom clip-path inset tracks the slide, so the part still inside the envelope never shows below it. Only letters with a pocket move.
2. On the invitation, the postmark lands (scale 1.3 to 1, at 420ms).
3. Each tick is stamped in turn (scale 1.7 and -24°, 160ms stagger).
4. The gift row unrolls (clip-path reveal).

Content is visible by default: only decorative ticks start hidden.

## Rules

- No cream grounds, serif display or terracotta. The old look is retired.
- No eyebrow or kicker above a heading.
- No pill buttons, gradient text, glass, side-stripe borders, icon-tile card grids or status dots with halos.
- Mono only for codes and links.
- Demonstration content is always labelled as an example.
