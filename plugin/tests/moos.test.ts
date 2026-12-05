import { describe, expect, it } from "vitest";
import { formatInviteCode, newInviteCode, newOrganizerKey, parseInviteCode, parseOrganizerKey } from "@/lib/codes";
import { expiryFor } from "@/lib/config";
import { MemoryStore } from "@/lib/memory-store";
import { joinCollection, MoosError, organizerStatus, readAnswers, saveNotes, startCollection } from "@/lib/moos";

describe("codes", () => {
  it("makes readable invite codes that always hold a digit", () => {
    for (let i = 0; i < 200; i++) {
      const code = newInviteCode();
      expect(code).toMatch(/^[2-9A-HJKMNP-Z]{8}$/);
      expect(code).toMatch(/[2-9]/);
    }
  });

  it("finds the code in links, spaced forms and sentences", () => {
    expect(parseInviteCode("K7F2-M9QX")).toBe("K7F2M9QX");
    expect(parseInviteCode("k7f2 m9qx")).toBe("K7F2M9QX");
    expect(parseInviteCode("Join Moos gift K7F2\u2011M9QX")).toBe("K7F2M9QX");
    expect(parseInviteCode("K7F2\u2013M9QX")).toBe("K7F2M9QX");
    expect(parseInviteCode("https://moos.example/j/K7F2M9QX")).toBe("K7F2M9QX");
    expect(parseInviteCode("Join Moos gift K7F2-M9QX please")).toBe("K7F2M9QX");
    expect(parseInviteCode("I have seen the link")).toBeNull();
    expect(parseInviteCode("nothing here")).toBeNull();
  });

  it("finds the organizer key in the private link", () => {
    const key = newOrganizerKey();
    expect(key).toHaveLength(32);
    expect(parseOrganizerKey(`https://moos.example/o/${key}`)).toBe(key);
    expect(parseOrganizerKey(key)).toBe(key);
    expect(parseOrganizerKey("https://moos.example/j/K7F2M9QX")).toBeNull();
  });

  it("formats codes in two groups", () => {
    expect(formatInviteCode("K7F2M9QX")).toBe("K7F2-M9QX");
  });
});

describe("expiry", () => {
  const now = new Date("2026-12-05T10:00:00Z");
  it("keeps notes 60 days by default", () => {
    expect(expiryFor(now, null).toISOString().slice(0, 10)).toBe("2027-02-03");
  });
  it("keeps notes until 30 days after a later occasion", () => {
    expect(expiryFor(now, "2027-03-14").toISOString().slice(0, 10)).toBe("2027-04-13");
  });
});

describe("the gift flow", () => {
  it("runs from start to read, sharing covered themes but not names", async () => {
    const store = new MemoryStore();
    const started = await startCollection(store, {
      friendName: "Sarah",
      occasion: "30th birthday",
      occasionDate: "2027-03-14",
      budget: "about €30 each, 6 people",
      organizerName: "Ibra",
      organizerSummary: "- Took a pottery class in October\n- Drinks a lot of coffee",
      organizerThemes: ["Pottery", "coffee", "pottery"],
    });

    expect(started.inviteCode).toMatch(/^[2-9A-Z]{4}-[2-9A-Z]{4}$/);
    expect(started.inviteLink).toMatch(/\/j\/[2-9A-Z]{8}$/);
    expect(started.organizerLink).toMatch(/\/o\/[A-Za-z0-9_-]{32}$/);
    expect(started.invitationMessage).toContain("Ibra here");
    expect(started.invitationMessage).toContain("a gift for Sarah's 30th birthday");
    expect(started.invitationMessage).toContain(started.inviteLink);
    expect(started.invitationMessage).not.toContain(started.organizerLink);

    const joined = await joinCollection(store, `Join Moos gift ${started.inviteCode}`);
    expect(joined.collection.friendName).toBe("Sarah");
    expect(joined.coveredThemes).toEqual(["pottery", "coffee"]);
    expect(joined.peopleSoFar).toBe(1);
    expect(joined.guide).toContain("Already covered by others: pottery, coffee");
    expect(joined.guide).not.toContain("Ibra:");

    await saveNotes(store, {
      invite: started.inviteLink,
      yourName: "Lina",
      summary: "- Watches pottery videos at 1am\n- Wants a wheel but has no space",
      themes: ["pottery", "small apartment"],
      avoid: "No more mugs",
    });

    const second = await joinCollection(store, started.inviteCode);
    expect(second.coveredThemes).toEqual(["pottery", "coffee", "small apartment"]);
    expect(second.toAvoid).toEqual(["No more mugs"]);
    expect(second.peopleSoFar).toBe(2);

    const read = await readAnswers(store, started.organizerLink);
    expect(read.people).toEqual(["Ibra", "Lina"]);
    expect(read.notes[1].summary).toContain("1am");
    expect(read.notes[0].isOrganizer).toBe(true);

    const key = started.organizerLink.split("/o/")[1];
    const status = await organizerStatus(store, key);
    expect(status?.friendsShared).toBe(1);
    expect(status?.friends).toEqual(["Lina"]);
  });

  it("explains a wrong code or link instead of failing silently", async () => {
    const store = new MemoryStore();
    await expect(joinCollection(store, "hello")).rejects.toThrow(MoosError);
    await expect(joinCollection(store, "K7F2-M9QX")).rejects.toThrow(/no open Moos gift/);
    await expect(readAnswers(store, "not a link")).rejects.toThrow(/private link/);
    await expect(readAnswers(store, `https://x/o/${newOrganizerKey()}`)).rejects.toThrow(/No open Moos gift/);
  });

  it("refuses empty names and summaries", async () => {
    const store = new MemoryStore();
    await expect(startCollection(store, { friendName: "  " })).rejects.toThrow(MoosError);
    const started = await startCollection(store, { friendName: "Tom" });
    await expect(saveNotes(store, { invite: started.inviteCode, yourName: " ", summary: "x", themes: [] })).rejects.toThrow(
      /first name/,
    );
    await expect(saveNotes(store, { invite: started.inviteCode, yourName: "Ana", summary: "  ", themes: [] })).rejects.toThrow(
      /summary is empty/,
    );
  });

  it("forgets everything once a gift has expired", async () => {
    let now = new Date("2026-12-05T10:00:00Z");
    const store = new MemoryStore(() => now);
    const started = await startCollection(store, { friendName: "Tom" }, now);
    now = new Date("2027-03-01T10:00:00Z");
    await expect(joinCollection(store, started.inviteCode)).rejects.toThrow(/expired/);
    await expect(readAnswers(store, started.organizerLink)).rejects.toThrow(/expired/);
    expect(await store.deleteExpired(now)).toBe(1);
  });
});
