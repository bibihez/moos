export interface Collection {
  id: string;
  inviteCode: string;
  organizerKeyHash: string;
  friendName: string;
  occasion: string | null;
  occasionDate: string | null; // YYYY-MM-DD
  budget: string | null;
  organizerName: string | null;
  createdAt: string; // ISO timestamp
  expiresAt: string; // ISO timestamp
}

export interface Note {
  id: string;
  collectionId: string;
  authorName: string;
  isOrganizer: boolean;
  summary: string;
  themes: string[];
  avoid: string | null;
  createdAt: string;
}

export type NewCollection = Omit<Collection, "id" | "createdAt">;
export type NewNote = Omit<Note, "id" | "createdAt">;

/** Everything Moos keeps. Two implementations: Supabase in production, memory in tests and local development. */
export interface Store {
  createCollection(input: NewCollection): Promise<Collection>;
  /** Returns null for unknown or expired collections. */
  findByInviteCode(inviteCode: string): Promise<Collection | null>;
  /** Returns null for unknown or expired collections. */
  findByOrganizerKeyHash(hash: string): Promise<Collection | null>;
  addNote(input: NewNote): Promise<Note>;
  /** Oldest first. */
  listNotes(collectionId: string): Promise<Note[]>;
  /** Deletes expired collections and their notes; returns how many collections went. */
  deleteExpired(now: Date): Promise<number>;
}
