/**
 * A round postmark that cancels the stamp: the occasion on the top arc, the friend's name on the bottom arc,
 * the date in the middle. The circle sits on the paper, left of the stamp, and its wavy lines run across
 * the stamp between the brand and the code, so the code stays easy to read.
 * Drawn at 1 SVG unit per CSS pixel; the circle's centre sits at (56, 56).
 */

const CX = 56;
const CY = 56;

function point(r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return `${(CX + r * Math.cos(a)).toFixed(2)} ${(CY + r * Math.sin(a)).toFixed(2)}`;
}

// Top arc: 220 degrees over the top, clockwise. Bottom arc: 110 degrees under, anticlockwise, so both read upright.
const TOP = `M ${point(37, 160)} A 37 37 0 1 1 ${point(37, 20)}`;
const BOTTOM = `M ${point(45, 145)} A 45 45 0 0 0 ${point(45, 35)}`;

const WAVES = [29, 35, 41].map((y) => `M 112 ${y} q 5.5 -3 11 0 t 11 0 t 11 0 t 11 0 t 11 0 t 11 0 t 11 0 t 11 0 t 11 0`).join(" ");

/** Fits a line on an arc: squeezes it a little past `fits` characters, cuts it past `max`. */
function fit(text: string, fits: number, max: number, length: number) {
  const t = text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
  return { text: t, textLength: t.length > fits ? length : undefined };
}

export function Postmark({
  top,
  bottom,
  dayMonth,
  year,
  label,
}: {
  top: string;
  bottom: string;
  dayMonth: string | null;
  year: string | null;
  label: string;
}) {
  const a = fit(top, 17, 24, 128);
  const b = fit(bottom, 10, 14, 78);
  return (
    <svg className="postmark" viewBox="0 0 216 112" width="216" height="112" role="img" aria-label={label}>
      <defs>
        <path id="pm-top" d={TOP} />
        <path id="pm-bottom" d={BOTTOM} />
        {/* Uneven ink: noise knocks small gaps out of the strokes and letters. */}
        <filter id="pm-ink" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.2 0 0 0 2.35" result="mask" />
          <feComposite in="SourceGraphic" in2="mask" operator="in" />
        </filter>
      </defs>
      <g filter="url(#pm-ink)">
        <path d={WAVES} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx={CX} cy={CY} r="50" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx={CX} cy={CY} r="29" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <text className="postmark-arc" textLength={a.textLength} lengthAdjust="spacingAndGlyphs">
          <textPath href="#pm-top" startOffset="50%" textAnchor="middle">
            {a.text}
          </textPath>
        </text>
        <text className="postmark-arc" textLength={b.textLength} lengthAdjust="spacingAndGlyphs">
          <textPath href="#pm-bottom" startOffset="50%" textAnchor="middle">
            {b.text}
          </textPath>
        </text>
        {dayMonth ? (
          <>
            <text className="postmark-day" x={CX} y={CY + 1} textAnchor="middle">
              {dayMonth}
            </text>
            <text className="postmark-year" x={CX} y={CY + 14} textAnchor="middle">
              {year}
            </text>
          </>
        ) : (
          <path d={`M ${CX - 14} ${CY - 4} h 28 M ${CX - 14} ${CY + 4} h 28`} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}
