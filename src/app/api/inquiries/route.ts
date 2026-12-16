import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import type { Inquiry } from "@/lib/content";
import { updateInquiries } from "@/lib/storage";
import { submission } from "@/lib/validation";
import { allowed, trusted, body, json, error, failure } from "@/lib/server";
import { notify } from "@/lib/mail";

export async function POST(req: NextRequest) {
  try {
    if (!trusted(req)) return error("origin", 403);
    if (!allowed(req, "contact", 12)) return error("rate", 429);
    const input = submission.safeParse(await body(req, 32000));
    if (!input.success)
      return json({ error: "invalid", fields: input.error.issues.map((i) => i.path[0]) }, 422);
    const record: Inquiry = {
      ...input.data,
      id: randomUUID(),
      created: new Date().toISOString(),
      handled: false,
      mail: "pending",
    };
    await updateInquiries((rows) => rows.unshift(record));
    const status = await notify(record);
    // Acceptance depends on durable storage, even if notification or its status update fails.
    await updateInquiries((rows) => {
      const row = rows.find((i) => i.id === record.id);
      if (row) row.mail = status;
    }).catch(() => console.error("Could not update notification status", record.id));
    return json({ ok: true }, 201);
  } catch (e) {
    return failure(e);
  }
}
