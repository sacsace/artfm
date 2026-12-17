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
  newestFirst,
  visitReport,
  volumeWarning,
  indexable,
  imageRefs,
  videoRefs,
  videos,
  videoName,
  exclusive,
  imageName,
  uploads,
} from "@/lib/storage";
import { mailConfigured } from "@/lib/mail";
import { missing, schema } from "@/lib/validation";
import { fillLanguages } from "@/lib/bilingual";
import { collections, withoutItem } from "@/lib/collections";
import { withoutFile } from "@/lib/media";
import type { Model } from "@/lib/content";

type Context = { params: Promise<{ action: string }> };

export async function GET(req: NextRequest, { params }: Context) {
  if (!authenticated(req)) return error("session", 401);
  const { action } = await params;
  try {
    if (action === "traffic") return json(await visitReport());
    if (action !== "dashboard") return error("invalid", 404);
    const [content, list, files, clips] = await Promise.all([
      model(),
      inquiries(),
      images().then(newestFirst),
      videos().then(newestFirst),
    ]);
    return json({
      ...content,
      draft: fillLanguages(content.draft, content.published),
      inquiries: list,
      images: files,
      videos: clips,
      volumeWarning,
      smtp: mailConfigured,
      indexing: indexable(),
    });
  } catch (e) {
    return failure(e);
  }
}

async function upload(req: NextRequest) {
  if (req.headers.get("content-type") === "video/mp4") {
    const input = await limited(req, 20 * 1024 * 1024);
    if (
      input.toString("ascii", 4, 8) !== "ftyp" ||
      !input.includes("moov") ||
      !input.includes("mdat") ||
      !input.includes("avc1")
    )
      return error("video", 422);
    await mkdir(uploads, { recursive: true });
    const file = randomUUID() + ".mp4";
    await writeFile(path.join(uploads, file), input, { flag: "wx" });
    return json({ file }, 201);
  }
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

// Run inside the revision-checked write queue. Never publish a draft to remove a file.
async function removeFile(current: Model, file: string, detach: boolean) {
  const refs = videoName.test(file) ? videoRefs : imageRefs;
  const live = refs(current.published).includes(file);
  const saved = refs(current.draft).includes(file);
  const linked = live || saved;
  if (linked && !detach) return error("used", 409);

  const revision = current.revision + (linked ? 1 : 0);
  const publishedAt = live ? new Date().toISOString() : current.publishedAt;
  if (linked) {
    await store({
      revision,
      publishedAt,
      draft: saved ? withoutFile(current.draft, file) : current.draft,
      published: live ? withoutFile(current.published, file) : current.published,
    });
  }
  try {
    await unlink(path.join(uploads, file));
  } catch (err) {
    // Restore the original links if the filesystem could not remove the file.
    if (linked) await store(current);
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "EBUSY") return error("file_busy", 409);
    if (code === "EACCES" || code === "EPERM" || code === "EROFS") return error("file_access", 403);
    if (code === "ENOENT") return error("file_missing", 404);
    throw err;
  }
  return json({ ok: true, revision, publishedAt });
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
      if (action === "delete-item") {
        const section = collections.find((key) => key === input.section);
        const id = input.id;
        if (!section || typeof id !== "string" || !id) return error("invalid");
        // Apply the deletion to each stored version independently. Never promote a draft.
        const draft = withoutItem(current.draft, section, id);
        if (draft === current.draft) return error("item_missing", 404);
        const published = withoutItem(current.published, section, id);
        const revision = current.revision + 1;
        const publishedAt = published === current.published ? current.publishedAt : new Date().toISOString();
        await store({ draft, published, revision, publishedAt });
        return json({ revision, publishedAt });
      }
      if (
        action === "remove" &&
        typeof input.file === "string" &&
        (imageName.test(input.file) || videoName.test(input.file))
      ) {
        return removeFile(current, input.file, input.detach === true);
      }
      if (action !== "save") return error("invalid");
      const result = schema.safeParse(input.content);
      if (!result.success) return error("invalid", 422);
      const content = fillLanguages(result.data, current.published);
      const field = missing(content);
      if (field) return json({ error: "missing", field }, 422);
      const files = await images();
      if (imageRefs(content).some((f) => !files.includes(f))) return error("image", 422);
      const clips = await videos();
      if (videoRefs(content).some((f) => !clips.includes(f))) return error("video", 422);
      const revision = current.revision + 1;
      const publishedAt = new Date().toISOString();
      // One atomic write keeps the editable copy and the live site at the same revision.
      await store({ draft: content, published: content, revision, publishedAt });
      return json({ revision, publishedAt });
    });
  } catch (e) {
    return failure(e);
  }
}
