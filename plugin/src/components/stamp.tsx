/** The invitation code, set like a postage stamp on the corner of the letter. */
export function Stamp({ code, void: isVoid = false }: { code: string; void?: boolean }) {
  const [a, b] = code.includes("-") ? code.split("-") : [code.slice(0, 4), code.slice(4)];
  return (
    <span className={isVoid ? "stamp stamp-void" : "stamp"} aria-label={code}>
      <span className="stamp-face" aria-hidden="true">
        <span className="stamp-brand">moos</span>
        <span className="stamp-code">
          {a}
          <br />
          {b}
        </span>
      </span>
    </span>
  );
}
