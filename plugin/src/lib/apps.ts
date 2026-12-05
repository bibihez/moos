/** Where people add Moos, once it is listed. Unset until then. */
export const directoryLinks = () =>
  [
    { app: "ChatGPT", url: process.env.MOOS_CHATGPT_URL },
    { app: "Claude", url: process.env.MOOS_CLAUDE_URL },
  ].filter((l): l is { app: string; url: string } => Boolean(l.url));

/** Opens a new chat with the prompt typed in. To check on both apps before launch. */
export const openChatLinks = (prompt: string) => [
  { app: "ChatGPT", url: `https://chatgpt.com/?q=${encodeURIComponent(prompt)}` },
  { app: "Claude", url: `https://claude.ai/new?q=${encodeURIComponent(prompt)}` },
];
