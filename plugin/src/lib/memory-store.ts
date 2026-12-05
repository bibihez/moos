import { randomUUID } from "node:crypto";
import type { Collection, NewCollection, NewNote, Note, Store } from "./store";

/** Keeps everything in memory. For tests and local development only: it forgets on restart. */
export class MemoryStore implements Store {
  private collections = new Map<string, Collection>();
  private notes: Note[] = [];

  constructor(private readonly now: () => Date = () => new Date()) {}

  private live(c: Collection | undefined): Collection | null {
    if (!c) return null;
    return new Date(c.expiresAt) > this.now() ? c : null;
  }

  async createCollection(input: NewCollection): Promise<Collection> {
    for (const c of this.collections.values()) {
      if (c.inviteCode === input.inviteCode || c.organizerKeyHash === input.organizerKeyHash) {
        throw new Error("duplicate code");
      }
    }
    const collection: Collection = { ...input, id: randomUUID(), createdAt: this.now().toISOString() };
    this.collections.set(collection.id, collection);
    return collection;
  }

  async findByInviteCode(inviteCode: string): Promise<Collection | null> {
    return this.live([...this.collections.values()].find((c) => c.inviteCode === inviteCode));
  }

  async findByOrganizerKeyHash(hash: string): Promise<Collection | null> {
    return this.live([...this.collections.values()].find((c) => c.organizerKeyHash === hash));
  }

  async addNote(input: NewNote): Promise<Note> {
    const note: Note = { ...input, id: randomUUID(), createdAt: this.now().toISOString() };
    this.notes.push(note);
    return note;
  }

  async listNotes(collectionId: string): Promise<Note[]> {
    return this.notes.filter((n) => n.collectionId === collectionId);
  }

  async deleteExpired(now: Date): Promise<number> {
    let removed = 0;
    for (const [id, c] of this.collections) {
      if (new Date(c.expiresAt) <= now) {
        this.collections.delete(id);
        this.notes = this.notes.filter((n) => n.collectionId !== id);
        removed++;
      }
    }
    return removed;
  }
}
