import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { describeOccasion, joinCollection, MoosError, readAnswers, saveNotes, startCollection } from "./moos";
import type { Store } from "./store";

type ToolResult = {
  content: { type: "text"; text: string }[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
};

const ok = (text: string, structuredContent: Record<string, unknown>): ToolResult => ({
  content: [{ type: "text", text }],
  structuredContent,
});

/** Turns known failures into a message the assistant can pass on; anything else becomes a plain apology, never a stack trace. */
async function run(fn: () => Promise<ToolResult>): Promise<ToolResult> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof MoosError) return { content: [{ type: "text", text: error.message }], isError: true };
    console.error("Moos tool failed", error);
    return {
      content: [{ type: "text", text: "Moos couldn't reach its storage just now. Nothing was lost; please try again in a minute." }],
      isError: true,
    };
  }
}

const bullets = (items: string[]) => items.map((i) => `- ${i}`).join("\n");

export function registerMoosTools(server: McpServer, getStore: () => Store) {
  server.registerTool(
    "start_collection",
    {
      title: "Start a Moos group gift",
      description:
        "Start a group gift for a friend, so everyone who knows them can share what they know. Use when someone wants help finding a gift for a friend, family member or colleague together with others. Before calling, interview the organizer about the friend (one question at a time, digging into specifics, about five questions) and show them a short summary; pass it as organizer_summary. Returns an invitation to paste in the group chat and a private link the organizer must keep to read the answers later.",
      inputSchema: z.object({
        friend_name: z.string().min(1).max(60).describe("First name of the person the gift is for."),
        occasion: z.string().max(80).optional().describe('For example "30th birthday" or "leaving drinks".'),
        occasion_date: z.iso.date().optional().describe("Date of the occasion, YYYY-MM-DD, if known."),
        budget: z.string().max(80).optional().describe('Budget as the organizer said it, for example "about €30 each, 6 people".'),
        organizer_name: z.string().max(60).optional().describe("Organizer's first name, shown in the invitation."),
        organizer_summary: z
          .string()
          .max(2000)
          .optional()
          .describe("The organizer's own approved summary of what they know about the friend, as short bullet points."),
        organizer_themes: z.array(z.string().max(40)).max(8).optional().describe('Short theme tags from that summary, such as "pottery".'),
        organizer_avoid: z.string().max(500).optional().describe("Anything the gift should avoid."),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    (args) =>
      run(async () => {
        const r = await startCollection(getStore(), {
          friendName: args.friend_name,
          occasion: args.occasion,
          occasionDate: args.occasion_date,
          budget: args.budget,
          organizerName: args.organizer_name,
          organizerSummary: args.organizer_summary,
          organizerThemes: args.organizer_themes,
          organizerAvoid: args.organizer_avoid,
        });
        const text = [
          `Moos gift started for ${r.collection.friendName}${describeOccasion(r.collection)}.`,
          ``,
          `Invitation for the group chat (translate it into the organizer's language if needed, keep the link and code as they are):`,
          ``,
          r.invitationMessage,
          ``,
          `Private organizer link: ${r.organizerLink}`,
          `Tell the organizer to keep this private link. It is the only way to read the answers, including from a new chat. Don't put it in the group chat.`,
          `Notes are deleted automatically on ${r.collection.expiresAt.slice(0, 10)}.`,
        ].join("\n");
        return ok(text, {
          friend_name: r.collection.friendName,
          invite_code: r.inviteCode,
          invite_link: r.inviteLink,
          invitation_message: r.invitationMessage,
          organizer_link: r.organizerLink,
          expires_on: r.collection.expiresAt.slice(0, 10),
        });
      }),
  );

  server.registerTool(
    "join_collection",
    {
      title: "Join a Moos group gift",
      description:
        "Use when someone shares a Moos invitation (a link containing /j/, or a code like K7F2-M9QX) or says they were invited to help with a Moos gift. Returns who the gift is for, what the group has covered so far, and the interview guide to follow. Then interview the person, one question at a time, show them a short summary, and call save_notes only once they approve it.",
      inputSchema: z.object({
        invite: z.string().min(4).max(300).describe("The invitation link or code, exactly as the person shared it."),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    (args) =>
      run(async () => {
        const r = await joinCollection(getStore(), args.invite);
        const c = r.collection;
        const text = [
          `Moos gift for ${c.friendName}${describeOccasion(c)}, organised by ${c.organizerName ?? "a friend"}. Invitation code: ${r.inviteCode}.`,
          `${r.peopleSoFar} ${r.peopleSoFar === 1 ? "person has" : "people have"} shared so far.`,
          r.toAvoid.length ? `Others said to avoid:\n${bullets(r.toAvoid)}` : "",
          ``,
          `Interview guide:`,
          r.guide,
          ``,
          `When they approve the summary, call save_notes with invite "${r.inviteCode}", their first name, the summary, theme tags and anything to avoid.`,
        ]
          .filter((line, i, all) => line !== "" || all[i - 1] !== "")
          .join("\n");
        return ok(text, {
          friend_name: c.friendName,
          occasion: c.occasion,
          occasion_date: c.occasionDate,
          organizer_name: c.organizerName,
          invite_code: r.inviteCode,
          people_so_far: r.peopleSoFar,
          covered_themes: r.coveredThemes,
          to_avoid: r.toAvoid,
          interview_guide: r.guide,
        });
      }),
  );

  server.registerTool(
    "save_notes",
    {
      title: "Save notes for a Moos gift",
      description:
        "Save what one person shared about the friend, after their interview. Only call this once the person has seen the summary and said it can be sent. The organizer will see it, with the person's first name.",
      inputSchema: z.object({
        invite: z.string().min(4).max(300).describe("The invitation link or code from join_collection."),
        your_name: z.string().min(1).max(60).describe("First name of the person who shared, so the organizer knows who said what."),
        summary: z.string().min(1).max(2000).describe("The approved summary: three to six short bullet points, in their words where possible."),
        themes: z.array(z.string().max(40)).max(8).describe('Short theme tags, such as "pottery" or "specialty coffee".'),
        avoid: z.string().max(500).optional().describe("Anything the gift should avoid, if they said so."),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    (args) =>
      run(async () => {
        const { collection, note } = await saveNotes(getStore(), {
          invite: args.invite,
          yourName: args.your_name,
          summary: args.summary,
          themes: args.themes,
          avoid: args.avoid,
        });
        const to = collection.organizerName ?? "the organizer";
        return ok(`Saved. ${to} will see ${note.authorName}'s notes for ${collection.friendName}'s gift. Thank them for helping.`, {
          saved: true,
          friend_name: collection.friendName,
          author_name: note.authorName,
        });
      }),
  );

  server.registerTool(
    "read_answers",
    {
      title: "Read the answers for a Moos gift",
      description:
        "For the organizer: read everything people shared, using the private link (containing /o/) that start_collection returned. Then suggest gifts from the notes, following the suggestion guide in the result.",
      inputSchema: z.object({
        private_link: z.string().min(10).max(300).describe("The organizer's private link, or the key at its end."),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    (args) =>
      run(async () => {
        const r = await readAnswers(getStore(), args.private_link);
        const c = r.collection;
        const header = [
          `Moos gift for ${c.friendName}${describeOccasion(c)}.`,
          c.budget ? `Budget: ${c.budget}.` : "Budget: not given; ask the organizer before suggesting.",
          `${r.people.length} ${r.people.length === 1 ? "person has" : "people have"} shared: ${r.people.join(", ") || "nobody yet"}.`,
        ].join("\n");
        const notes = r.notes.length
          ? r.notes
              .map((n) =>
                [
                  `## ${n.authorName}${n.isOrganizer ? " (organizer)" : ""}`,
                  n.summary,
                  n.themes.length ? `Themes: ${n.themes.join(", ")}` : "",
                  n.avoid ? `Avoid: ${n.avoid}` : "",
                ]
                  .filter(Boolean)
                  .join("\n"),
              )
              .join("\n\n")
          : `Nobody has shared yet. The invitation link to share again: ${r.inviteLink}`;
        const text = [header, "", notes, "", r.suggestionGuide].join("\n");
        return ok(text, {
          friend_name: c.friendName,
          occasion: c.occasion,
          occasion_date: c.occasionDate,
          budget: c.budget,
          invite_link: r.inviteLink,
          notes: r.notes.map((n) => ({
            from: n.authorName,
            is_organizer: n.isOrganizer,
            summary: n.summary,
            themes: n.themes,
            avoid: n.avoid,
            shared_at: n.createdAt,
          })),
        });
      }),
  );
}
