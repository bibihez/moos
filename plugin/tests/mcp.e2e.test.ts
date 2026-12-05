import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { POST as handler } from "../app/mcp/route";

// Talks to the real route handler over the MCP HTTP protocol, without opening a port.
const fetchThroughHandler = (input: string | URL | Request, init?: RequestInit) => handler(new Request(input, init));

type Text = { type: string; text?: string };
const textOf = (result: { content?: unknown }) => ((result.content ?? []) as Text[]).map((c) => c.text ?? "").join("\n");

describe("Moos MCP server over HTTP", () => {
  const client = new Client({ name: "moos-test", version: "1.0.0" });

  beforeAll(async () => {
    await client.connect(
      new StreamableHTTPClientTransport(new URL("http://localhost:3000/mcp"), { fetch: fetchThroughHandler }),
    );
  });

  afterAll(async () => {
    await client.close();
  });

  it("lists four annotated tools and its instructions", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(["join_collection", "read_answers", "save_notes", "start_collection"]);
    for (const tool of tools) {
      expect(tool.title).toBeTruthy();
      expect(typeof tool.annotations?.readOnlyHint).toBe("boolean");
    }
    expect(tools.find((t) => t.name === "read_answers")?.annotations?.readOnlyHint).toBe(true);
    expect(tools.find((t) => t.name === "save_notes")?.annotations?.destructiveHint).toBe(false);
    expect(client.getInstructions()).toContain("Moos helps a group of friends");
  });

  it("runs the whole gift flow", async () => {
    const started = await client.callTool({
      name: "start_collection",
      arguments: {
        friend_name: "Sarah",
        occasion: "30th birthday",
        budget: "€150 in total",
        organizer_name: "Ibra",
        organizer_summary: "- Took a pottery class",
        organizer_themes: ["pottery"],
      },
    });
    expect(started.isError).toBeFalsy();
    const s = started.structuredContent as { invite_code: string; invite_link: string; organizer_link: string };
    expect(textOf(started)).toContain("Private organizer link");

    const joined = await client.callTool({ name: "join_collection", arguments: { invite: s.invite_link } });
    expect(joined.isError).toBeFalsy();
    expect(textOf(joined)).toContain("Interview guide");
    expect(textOf(joined)).toContain("Already covered by others: pottery");

    const saved = await client.callTool({
      name: "save_notes",
      arguments: { invite: s.invite_code, your_name: "Lina", summary: "- Wants a wheel", themes: ["pottery wheel"] },
    });
    expect(saved.isError).toBeFalsy();
    expect(textOf(saved)).toContain("Ibra will see Lina's notes");

    const read = await client.callTool({ name: "read_answers", arguments: { private_link: s.organizer_link } });
    expect(read.isError).toBeFalsy();
    expect(textOf(read)).toContain("## Lina");
    expect(textOf(read)).toContain("Budget: €150 in total");
    expect((read.structuredContent as { notes: unknown[] }).notes).toHaveLength(2);
  });

  it("answers a bad code with a clear message", async () => {
    const result = await client.callTool({ name: "join_collection", arguments: { invite: "K7F2-M9QX" } });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/no open Moos gift/i);
  });
});
