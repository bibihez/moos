import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Collection, NewCollection, NewNote, Note, Store } from "./store";

type CollectionRow = {
  id: string;
  invite_code: string;
  organizer_key_hash: string;
  friend_name: string;
  occasion: string | null;
  occasion_date: string | null;
  budget: string | null;
  organizer_name: string | null;
  created_at: string;
  expires_at: string;
};

type NoteRow = {
  id: string;
  collection_id: string;
  author_name: string;
  is_organizer: boolean;
  summary: string;
  themes: string[];
  avoid: string | null;
  created_at: string;
};

const toCollection = (r: CollectionRow): Collection => ({
  id: r.id,
  inviteCode: r.invite_code,
  organizerKeyHash: r.organizer_key_hash,
  friendName: r.friend_name,
  occasion: r.occasion,
  occasionDate: r.occasion_date,
  budget: r.budget,
  organizerName: r.organizer_name,
  createdAt: r.created_at,
  expiresAt: r.expires_at,
});

const toNote = (r: NoteRow): Note => ({
  id: r.id,
  collectionId: r.collection_id,
  authorName: r.author_name,
  isOrganizer: r.is_organizer,
  summary: r.summary,
  themes: r.themes ?? [],
  avoid: r.avoid,
  createdAt: r.created_at,
});

/** Reads and writes the moos_* tables with the service role key. Server side only. */
export class SupabaseStore implements Store {
  private db: SupabaseClient;

  constructor(url: string, serviceKey: string) {
    this.db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  }

  private async findOne(column: "invite_code" | "organizer_key_hash", value: string): Promise<Collection | null> {
    const { data, error } = await this.db
      .from("moos_collections")
      .select("*")
      .eq(column, value)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle<CollectionRow>();
    if (error) throw new Error(`Moos storage error: ${error.message}`);
    return data ? toCollection(data) : null;
  }

  async createCollection(input: NewCollection): Promise<Collection> {
    const { data, error } = await this.db
      .from("moos_collections")
      .insert({
        invite_code: input.inviteCode,
        organizer_key_hash: input.organizerKeyHash,
        friend_name: input.friendName,
        occasion: input.occasion,
        occasion_date: input.occasionDate,
        budget: input.budget,
        organizer_name: input.organizerName,
        expires_at: input.expiresAt,
      })
      .select("*")
      .single<CollectionRow>();
    if (error) throw new Error(`Moos storage error: ${error.message}`);
    return toCollection(data);
  }

  findByInviteCode(inviteCode: string) {
    return this.findOne("invite_code", inviteCode);
  }

  findByOrganizerKeyHash(hash: string) {
    return this.findOne("organizer_key_hash", hash);
  }

  async addNote(input: NewNote): Promise<Note> {
    const { data, error } = await this.db
      .from("moos_notes")
      .insert({
        collection_id: input.collectionId,
        author_name: input.authorName,
        is_organizer: input.isOrganizer,
        summary: input.summary,
        themes: input.themes,
        avoid: input.avoid,
      })
      .select("*")
      .single<NoteRow>();
    if (error) throw new Error(`Moos storage error: ${error.message}`);
    return toNote(data);
  }

  async listNotes(collectionId: string): Promise<Note[]> {
    const { data, error } = await this.db
      .from("moos_notes")
      .select("*")
      .eq("collection_id", collectionId)
      .order("created_at", { ascending: true })
      .returns<NoteRow[]>();
    if (error) throw new Error(`Moos storage error: ${error.message}`);
    return (data ?? []).map(toNote);
  }

  async deleteExpired(now: Date): Promise<number> {
    const { data, error } = await this.db
      .from("moos_collections")
      .delete()
      .lte("expires_at", now.toISOString())
      .select("id");
    if (error) throw new Error(`Moos storage error: ${error.message}`);
    return data?.length ?? 0;
  }
}
