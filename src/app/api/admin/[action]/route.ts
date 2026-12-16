import { NextRequest } from "next/server";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import {
  body,
  limited,
  error,
  json,
  session,
  authenticated,
  trusted,
  failure,
  RequestError,
} from "@/lib/server";
import {
  model,
  store,
  inquiries,
  updateInquiries,
  images,
  volumeWarning,
  indexable,
  imageRefs,
  exclusive,
  imageName,
  uploads,
} from "@/lib/storage";
import { mailConfigured } from "@/lib/mail";
import { missing, schema } from "@/lib/validation";

type Context = { params: Promise<{ action: string }> };

export async function GET(req: NextRequest, { params }: Context) {
  if (!authenticated(req)) return error("session", 401);
  if ((await params).action !== "dashboard") return error("invalid", 404);
  try {
    const [content, list, files] = await Promise.all([model(), inquiries(), images()]);
    return json({
      ...content,
      inquiries: list,
      images: files,
      volumeWarning,
      smtp: mailConfigured,
      indexing: indexable(),
    });
  } catch (e) {
    return failure(e);
  }
}

async function upload(req: NextRequest) {
  const input = await limited(req, 5 * 1024 * 1024);
  let buffer: Buffer;
  try {
    const img = sharp(input, { limitInputPixels: 24000000 });
    const meta = await img.metadata();
    if (!["jpeg", "webp", "png"].includes(meta.format || "")) throw new Error();
    buffer = await img
      .rotate()
      .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 93, smartSubsample: true })
      .toBuffer();
  } catch {
    return error("format", 422);
  }
  await mkdir(uploads, { recursive: true });
  const file = randomUUID() + ".webp";
  await writeFile(path.join(uploads, file), buffer, { flag: "wx" });
  return json({ file }, 201);
}

export async function POST(req: NextRequest, { params }: Context) {
  try {
    if (!trusted(req)) return error("origin", 403);
    const { action } = await params;
    if (action === "login") return await session(req, false);
    if (!authenticated(req)) return error("session", 401);
    if (action === "logout") return await session(req, true);
    if (action === "upload") return await upload(req);
    const input = await body(req);
    if (action === "handle" && typeof input?.handled === "boolean") {
      await updateInquiries((list) => {
        const record = list.find((i) => i.id === input.id);
        if (!record) throw new RequestError("invalid", 404);
        record.handled = input.handled;
      });
      return json({ ok: true });
    }
    return await exclusive(async () => {
      const current = await model();
      if (input?.revision !== current.revision) return error("conflict", 409);
      if (action === "remove" && typeof input.file === "string" && imageName.test(input.file)) {
        if ([current.published, current.draft].some((c) => imageRefs(c).includes(input.file)))
          return error("used", 409);
        await unlink(path.join(uploads, input.file));
        return json({ ok: true });
      }
      if (action === "save") {
        const result = schema.safeParse(input.content);
        if (!result.success) return error("invalid", 422);
        current.draft = result.data;
      } else if (action === "publish") {
        const key = missing(current.draft);
        if (key) return json({ error: "missing", key }, 422);
        current.published = current.draft;
        current.publishedAt = new Date().toISOString();
      } else return error("invalid");
      const files = await images();
      if (imageRefs(current.draft).some((f) => !files.includes(f))) return error("image", 422);
      current.revision++;
      await store(current);
      return json({ revision: current.revision, publishedAt: current.publishedAt });
    });
  } catch (e) {
    return failure(e);
  }
}
