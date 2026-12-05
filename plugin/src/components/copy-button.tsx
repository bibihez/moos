"use client";

import { useState } from "react";
import { CopyIcon, Tick } from "./icons";

export function CopyButton({ text, label, copiedLabel }: { text: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={copied ? "copy is-copied" : "copy"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          // Clipboard refused (old browser, in-app webview): the text stays selectable in the well.
        }
      }}
    >
      {copied ? <Tick /> : <CopyIcon />}
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}
