import { createMcpHandler } from "mcp-handler";
import { getStore } from "@/lib/get-store";
import { SERVER_INSTRUCTIONS } from "@/lib/guide";
import { registerMoosTools } from "@/lib/mcp";

const handler = createMcpHandler((server) => registerMoosTools(server, getStore), {
  serverInfo: { name: "moos", version: "0.1.0" },
  instructions: SERVER_INSTRUCTIONS,
});

export { handler as GET, handler as POST, handler as DELETE };
