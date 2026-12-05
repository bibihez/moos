# Moos plugin

Moos helps a group of friends find a gift that shows they really know the person. Everyone talks to their own ChatGPT or Claude; Moos supplies the interview guide and keeps what people share.

This folder is the whole product: an MCP server with four tools at `/mcp`, and a small website (home, invitation page, organizer page, privacy, terms). Moos has no AI of its own and no AI keys.

## How it works

| Tool | Who | What it does |
| --- | --- | --- |
| `start_collection` | organizer | Starts a gift, saves the organizer's own notes, returns the group invitation and a private link |
| `join_collection` | friend | Reads an invitation link or code, returns the interview guide and the topics already covered |
| `save_notes` | friend | Saves the summary the friend approved |
| `read_answers` | organizer | Returns every summary, with a guide for suggesting gifts |

The interview guide lives in `src/lib/guide.ts`. It decides how good every conversation is, so most of the polish goes there.

## Run it locally

```bash
npm install
npm run dev
```

Without Supabase settings it uses an in-memory store that forgets on restart. The MCP endpoint is `http://localhost:3000/mcp`.

```bash
npm test          # unit tests and the full flow over the MCP protocol
npm run typecheck
npm run build
```

## Deploy

1. **Database.** Run `supabase/migrations/20261205120000_moos_plugin.sql` in the Supabase project (SQL editor, or `supabase db push`).
2. **Vercel.** Create a new Vercel project from this repository with **Root Directory** set to `plugin`. The old app at the repository root keeps its own project.
3. **Environment variables** (see `.env.example`): `PUBLIC_BASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`. The service role key stays on the server; it never reaches a browser.
4. **Cleanup.** `vercel.json` runs `/api/cleanup` daily to delete expired gifts.

## Try it in your own assistant

- **Claude:** Settings → Connectors → Add custom connector, with the URL `https://<your-domain>/mcp`.
- **ChatGPT:** turn on developer mode, then add a connector with the same URL.

Then say "Help me find a gift for Sarah with the group", and open the invitation in a second account to play a friend.

## Before publishing to the directories

- Fill in the bracketed placeholders in `app/privacy/page.tsx` and `app/terms/page.tsx`, and have them reviewed.
- Check that `chatgpt.com/?q=` and `claude.ai/new?q=` still open a chat with the text typed in (used on the invitation page).
- Set `MOOS_CHATGPT_URL` and `MOOS_CLAUDE_URL` once the listings exist.
- Check that ChatGPT plugins are available in Belgium on every plan.
