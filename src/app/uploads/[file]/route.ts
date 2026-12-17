import { NextRequest } from "next/server";
import { openAsBlob } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { authenticated } from "@/lib/server";
import { publishedLogo } from "@/lib/clients";
import {
  imageName,
  videoName,
  videoRefs,
  profileName,
  profileFolder,
  uploads,
  imageRefs,
  model,
  publicContent,
} from "@/lib/storage";

// On Windows a cached file handle prevents unlink, including after a dev hot reload.
if (process.platform === "win32") sharp.cache({ files: 0 });

export async function GET(req: NextRequest, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (videoName.test(file)) {
    if (!authenticated(req) && !videoRefs(publicContent((await model()).published)).includes(file))
      return new Response(null, { status: 404 });
    return sendVideo(req, path.join(uploads, file));
  }
  const profile = profileName.test(file);
  if (req.nextUrl.searchParams.get("thumbnail") === "1") {
    if (!authenticated(req) || (!profile && !imageName.test(file)))
      return new Response(null, { status: 404 });
    return sendImage(path.join(profile ? profileFolder : uploads, file), "image/webp", true);
  }
  const logo = /^client-[a-z-]+\.png$/.test(file);
  if (logo && publishedLogo((await model()).published, file)) {
    return sendImage(path.join(process.cwd(), "assets", "clients", file), "image/png");
  }
  if (
    (profile || imageName.test(file)) &&
    (authenticated(req) || imageRefs(publicContent((await model()).published)).includes(file))
  ) {
    return sendImage(
      path.join(profile ? profileFolder : uploads, file),
      profile ? "image/jpeg" : "image/webp",
    );
  }
  return new Response(null, { status: 404 });
}

// Native players request byte ranges when starting or seeking, especially on iOS.
async function sendVideo(req: NextRequest, filename: string) {
  let file: Blob;
  try {
    file = await openAsBlob(filename);
  } catch {
    return new Response(null, { status: 404 });
  }
  const { size } = file;
  const headers = new Headers({
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  const range = req.headers.get("range");
  let start = 0;
  let end = size - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
      if (match[1] && match[2]) end = Math.min(end, Number(match[2]));
    }
    if (!match || start > end) {
      headers.set("Content-Range", `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  }
  headers.set("Content-Length", String(end - start + 1));
  const body = req.method === "HEAD" ? null : file.slice(start, end + 1);
  return new Response(body, { status: range ? 206 : 200, headers });
}

async function sendImage(filename: string, mime: string, thumbnail = false) {
  try {
    const source = await readFile(filename);
    const data = thumbnail
      ? await sharp(source)
          .rotate()
          .resize(280, 190, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 82 })
          .toBuffer()
      : source;
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": mime,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    /* Missing files are indistinguishable from unpublished media. */
  }
  return new Response(null, { status: 404 });
}
