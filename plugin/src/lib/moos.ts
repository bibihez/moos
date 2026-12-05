import {
  formatInviteCode,
  hashOrganizerKey,
  newInviteCode,
  newOrganizerKey,
  parseInviteCode,
  parseOrganizerKey,
} from "./codes";
import { expiryFor, inviteLink, organizerLink } from "./config";
import { interviewGuide, SUGGESTION_GUIDE } from "./guide";
import type { Collection, Note, Store } from "./store";

/** A failure the person can act on. Its message is shown to them as is. */
export class MoosError extends Error {}

const clean = (s: string | null | undefined) => {
  const t = s?.replace(/\s+/g, " ").trim();
  return t ? t : null;
};

const cleanThemes = (themes: string[]) => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of themes) {
    const theme = clean(raw)?.toLowerCase().slice(0, 40);
    if (theme && !seen.has(theme)) {
      seen.add(theme);
      out.push(theme);
    }
  }
  return out.slice(0, 8);
};

export function describeOccasion(c: Pick<Collection, "occasion" | "occasionDate">): string {
  const parts = [c.occasion, c.occasionDate].filter(Boolean);
  return parts.length ? ` (${parts.join(", ")})` : "";
}

function coveredThemes(notes: Note[]): string[] {
  return cleanThemes(notes.flatMap((n) => n.themes)).slice(0, 20);
}

export function invitationMessage(c: Collection): string {
  const who = c.organizerName ? `${c.organizerName} here: I'm` : "I'm";
  const forWhom = c.occasion ? `${c.friendName}'s ${c.occasion}` : c.friendName;
  return [
    `${who} organising a gift for ${forWhom}. Help me find something they'll really love: it takes two minutes with ChatGPT or Claude.`,
    ``,
    `1. Add the Moos app in ChatGPT or Claude.`,
    `2. Open this link: ${inviteLink(c.inviteCode)}`,
    ``,
    `Or tell your assistant: "Join Moos gift ${formatInviteCode(c.inviteCode)}"`,
  ].join("\n");
}

// ---------------------------------------------------------------- start

export interface StartInput {
  friendName: string;
  occasion?: string;
  occasionDate?: string;
  budget?: string;
  organizerName?: string;
  organizerSummary?: string;
  organizerThemes?: string[];
  organizerAvoid?: string;
}

export interface StartResult {
  collection: Collection;
  inviteCode: string;
  inviteLink: string;
  organizerLink: string;
  invitationMessage: string;
}

export async function startCollection(store: Store, input: StartInput, now = new Date()): Promise<StartResult> {
  const friendName = clean(input.friendName);
  if (!friendName) throw new MoosError("Who is the gift for? I need the friend's name to start.");
  const occasionDate = clean(input.occasionDate);

  let collection: Collection | null = null;
  let key = "";
  for (let attempt = 0; attempt < 5 && !collection; attempt++) {
    key = newOrganizerKey();
    try {
      collection = await store.createCollection({
        inviteCode: newInviteCode(),
        organizerKeyHash: hashOrganizerKey(key),
        friendName,
        occasion: clean(input.occasion),
        occasionDate,
        budget: clean(input.budget),
        organizerName: clean(input.organizerName),
        expiresAt: expiryFor(now, occasionDate).toISOString(),
      });
    } catch (error) {
      if (attempt === 4) throw error;
    }
  }
  if (!collection) throw new Error("Could not create the collection.");

  const summary = input.organizerSummary?.trim();
  if (summary) {
    await store.addNote({
      collectionId: collection.id,
      authorName: collection.organizerName ?? "Organizer",
      isOrganizer: true,
      summary: summary.slice(0, 2000),
      themes: cleanThemes(input.organizerThemes ?? []),
      avoid: clean(input.organizerAvoid)?.slice(0, 500) ?? null,
    });
  }

  return {
    collection,
    inviteCode: formatInviteCode(collection.inviteCode),
    inviteLink: inviteLink(collection.inviteCode),
    organizerLink: organizerLink(key),
    invitationMessage: invitationMessage(collection),
  };
}

// ---------------------------------------------------------------- join

async function collectionFromInvite(store: Store, invite: string): Promise<Collection> {
  const code = parseInviteCode(invite);
  if (!code) {
    throw new MoosError(
      "I couldn't find a Moos code in that. Invitation codes look like K7F2-M9QX, or a link ending in /j/K7F2M9QX.",
    );
  }
  const collection = await store.findByInviteCode(code);
  if (!collection) {
    throw new MoosError(
      `There is no open Moos gift with the code ${formatInviteCode(code)}. It may have a typo, or it has expired. Ask the organizer for the link again.`,
    );
  }
  return collection;
}

export interface JoinResult {
  collection: Collection;
  inviteCode: string;
  peopleSoFar: number;
  coveredThemes: string[];
  toAvoid: string[];
  guide: string;
}

export async function joinCollection(store: Store, invite: string): Promise<JoinResult> {
  const collection = await collectionFromInvite(store, invite);
  const notes = await store.listNotes(collection.id);
  const covered = coveredThemes(notes);
  return {
    collection,
    inviteCode: formatInviteCode(collection.inviteCode),
    peopleSoFar: new Set(notes.map((n) => n.authorName.toLowerCase())).size,
    coveredThemes: covered,
    toAvoid: notes.map((n) => n.avoid).filter((a): a is string => Boolean(a)),
    guide: interviewGuide({ friendName: collection.friendName, organizerName: collection.organizerName, coveredThemes: covered }),
  };
}

// ---------------------------------------------------------------- save

export interface SaveInput {
  invite: string;
  yourName: string;
  summary: string;
  themes: string[];
  avoid?: string;
}

export async function saveNotes(store: Store, input: SaveInput): Promise<{ collection: Collection; note: Note }> {
  const collection = await collectionFromInvite(store, input.invite);
  const authorName = clean(input.yourName)?.slice(0, 60);
  if (!authorName) throw new MoosError("What is this person's first name? The organizer needs to know who said what.");
  const summary = clean(input.summary);
  if (!summary) throw new MoosError("The summary is empty. Write the approved summary before saving.");
  const note = await store.addNote({
    collectionId: collection.id,
    authorName,
    isOrganizer: false,
    summary: input.summary.trim().slice(0, 2000),
    themes: cleanThemes(input.themes),
    avoid: clean(input.avoid)?.slice(0, 500) ?? null,
  });
  return { collection, note };
}

// ---------------------------------------------------------------- read

export interface ReadResult {
  collection: Collection;
  inviteLink: string;
  notes: Note[];
  people: string[];
  suggestionGuide: string;
}

export async function readAnswers(store: Store, privateLink: string): Promise<ReadResult> {
  const key = parseOrganizerKey(privateLink);
  if (!key) {
    throw new MoosError("That doesn't look like a Moos private link. It is the link ending in /o/ that Moos gave when the gift was started.");
  }
  const collection = await store.findByOrganizerKeyHash(hashOrganizerKey(key));
  if (!collection) {
    throw new MoosError("No open Moos gift matches this private link. It may be mistyped, or the gift has expired and its notes were deleted.");
  }
  const notes = await store.listNotes(collection.id);
  return {
    collection,
    inviteLink: inviteLink(collection.inviteCode),
    notes,
    people: [...new Set(notes.map((n) => n.authorName))],
    suggestionGuide: SUGGESTION_GUIDE,
  };
}

/** For the organizer's web page: who has shared, never what they said. */
export async function organizerStatus(store: Store, key: string) {
  const collection = await store.findByOrganizerKeyHash(hashOrganizerKey(key));
  if (!collection) return null;
  const notes = await store.listNotes(collection.id);
  const seen = new Set<string>();
  const friends: string[] = [];
  for (const n of notes) {
    const id = n.authorName.toLowerCase();
    if (!n.isOrganizer && !seen.has(id)) {
      seen.add(id);
      friends.push(n.authorName);
    }
  }
  return {
    collection,
    inviteLink: inviteLink(collection.inviteCode),
    friends,
    friendsShared: friends.length,
  };
}

/** For the invitation page: how many people have shared so far, organizer included. */
export async function sharedCount(store: Store, collection: Collection): Promise<number> {
  const notes = await store.listNotes(collection.id);
  return new Set(notes.map((n) => n.authorName.toLowerCase())).size;
}
