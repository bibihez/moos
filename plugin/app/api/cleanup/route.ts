import { getStore } from "@/lib/get-store";

/** Daily job (see vercel.json): deletes expired gifts and their notes. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const removed = await getStore().deleteExpired(new Date());
  return Response.json({ removed });
}
