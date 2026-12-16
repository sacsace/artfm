import { NextRequest } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { authenticated } from "@/lib/server";
import { publishedLogo } from "@/lib/clients";
import {
  imageName,
  profileName,
  profileFolder,
  uploads,
  imageRefs,
  model,
  publicContent,
} from "@/lib/storage";

export async function GET(req: NextRequest, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const profile = profileName.test(file);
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

async function sendImage(filename: string, mime: string) {
  try {
    const data = await readFile(filename);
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
