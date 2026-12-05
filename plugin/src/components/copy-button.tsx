"use client";

import { useState } from "react";
import { CopyIcon, Tick } from "./icons";

type State = "idle" | "copied" | "selected";

export function CopyButton({
  text,
  label,
  copiedLabel,
  selectedLabel,
}: {
  text: string;
  label: string;
  copiedLabel: string;
  selectedLabel: string;
}) {
  const [state, setState] = useState<State>("idle");
  return (
    <button
      type="button"
      className={state === "idle" ? "copy" : "copy is-copied"}
      onClick={async (event) => {
        const button = event.currentTarget;
        try {
          await navigator.clipboard.writeText(text);
          setState("copied");
          setTimeout(() => setState("idle"), 1800);
        } catch {
          // Clipboard refused (in-app webviews often do): select the text so the person can copy it themselves.
          const target = button.closest(".well")?.querySelector(".well-text");
          if (target) window.getSelection()?.selectAllChildren(target);
          setState("selected");
          setTimeout(() => setState("idle"), 4000);
        }
      }}
    >
      {state === "copied" ? <Tick /> : <CopyIcon />}
      <span aria-live="polite">{state === "copied" ? copiedLabel : state === "selected" ? selectedLabel : label}</span>
    </button>
  );
}
