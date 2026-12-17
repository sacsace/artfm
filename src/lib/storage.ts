import { mkdir, readFile, rename, writeFile, readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { recordVisit, reportVisits, type Traffic, type Visit } from "./traffic";
import {
  emptyGreeting,
  initial,
  labels,
  projectAssets,
  type Model,
  type Inquiry,
  type Content,
} from "./content";

const railway = !!(
  process.env.RAILWAY_ENVIRONMENT_ID ||
  process.env.RAILWAY_PROJECT_ID ||
  process.env.RAILWAY_ENVIRONMENT
);
const mount = process.env.RAILWAY_VOLUME_MOUNT_PATH;
const root = path.resolve(process.env.DATA_DIR || mount || (railway ? "/data" : "data"));
export const volumeWarning =
  railway && (!mount || path.resolve(mount) !== root || root !== path.resolve("/data"));
export const uploads = path.join(root, "uploads");
export const profileFolder = path.join(process.cwd(), "assets", "profile");
export const profileName = /^profile-[a-z0-9-]+\.jpg$/;
export const imageName = /^[0-9a-f-]{36}\.webp$/;
export const videoName = /^[0-9a-f-]{36}\.mp4$/;
export const videoRefs = (c: Content) =>
  [...c.gallery, ...c.projects.flatMap(projectAssets)].flatMap((entry) =>
    entry.video ? [entry.video.file] : [],
  );
export const imageRefs = (c: Content) =>
  [
    c.aboutImage,
    c.factoryImage,
    c.greeting.image,
    ...c.members.map((i) => i.image),
    ...c.gallery.map((i) => i.image),
    ...c.services.map((i) => i.image),
    ...c.products.map((i) => i.image),
    ...c.projects.flatMap(projectAssets).map((i) => i.image),
  ].filter(Boolean);
async function uploadedFiles(pattern: RegExp) {
  try {
    return (await readdir(uploads)).filter((n) => pattern.test(n));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

export async function images() {
  const [uploaded, profile] = await Promise.all([uploadedFiles(imageName), readdir(profileFolder)]);
  return [...uploaded, ...profile.filter((file) => profileName.test(file))];
}
export const videos = () => uploadedFiles(videoName);

// Keep the picker in upload order after a reload. Built-in photos come last.
export async function newestFirst(files: string[]) {
  const entries = await Promise.all(
    files.map(async (file) => {
      if (profileName.test(file)) return { file, time: 0 };
      try {
        return { file, time: (await stat(path.join(uploads, file))).mtimeMs };
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw e;
      }
    }),
  );
  return entries
    .filter((entry) => entry !== null)
    .sort((a, b) => b.time - a.time)
    .map(({ file }) => file);
}

// One Node process per volume. Serialize read/modify/rename even across route bundles.
const shared = globalThis as typeof globalThis & { artQueue?: Promise<unknown> };
export function exclusive<T>(run: () => Promise<T>): Promise<T> {
  const task = (shared.artQueue || Promise.resolve()).then(run);
  shared.artQueue = task.catch(() => undefined);
  return task;
}
async function read<T>(file: string, empty: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path.join(root, file), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return empty;
    throw e;
  }
}
async function write(file: string, value: unknown) {
  await mkdir(root, { recursive: true });
  const tmp = path.join(root, randomUUID() + ".tmp");
  try {
    await writeFile(tmp, JSON.stringify(value, null, 2), { flag: "wx", mode: 0o600, flush: true });
    await rename(tmp, path.join(root, file));
  } finally {
    await unlink(tmp).catch(() => {});
  }
}
export async function model() {
  const content = await read<Model>("content.json", {
    draft: initial,
    published: initial,
    revision: 0,
    publishedAt: null,
  });
  // An existing site's saved publication must not gain new product entries automatically.
  for (const version of [content.draft, content.published]) {
    version.products ??= [];
    version.greeting ??= emptyGreeting();
    version.members ??= [];
    version.gallery ??= [];
    version.copy.gallery ??= labels.gallery;
    version.copy.projectIntro ??= labels.projectIntro;
    version.copy.greetingTitle ??= labels.greetingTitle;
    version.copy.teamTitle ??= labels.teamTitle;
    version.seo.gallery ??= initial.seo.gallery;
    version.factoryImage ??= "";
    version.factoryAlt ??= { en: "", ko: "" };
    version.showChennaiMap ??= false;
    version.showClientLogos ??= false;
    version.company.clientsNote ??= { en: "", ko: "" };
    version.company.koreaHistory ??= { en: "", ko: "" };
    version.company.indiaHistory ??= { en: "", ko: "" };
  }
  return content;
}
export const store = (data: Model) => write("content.json", data);
const traffic = () => read<Traffic | null>("visits.json", null);
export const visitReport = async () => reportVisits(await traffic());
export const addVisit = (event: Visit) =>
  exclusive(async () => write("visits.json", recordVisit(await traffic(), event)));
export const inquiries = () => read<Inquiry[]>("inquiries.json", []);
export const updateInquiries = (change: (list: Inquiry[]) => void) =>
  exclusive(async () => {
    const list = await inquiries();
    change(list);
    await write("inquiries.json", list);
  });
export function publicContent(c: Content): Content {
  return {
    ...c,
    services: c.services.filter((i) => i.visible),
    products: c.products.filter((i) => i.visible),
    projects: c.projects.filter((i) => i.visible),
    greeting: c.greeting.visible ? c.greeting : emptyGreeting(),
    members: c.members.filter((i) => i.visible),
    gallery: c.gallery.filter((i) => i.visible && i.image),
  };
}
export function siteOrigin() {
  try {
    const url = new URL(process.env.SITE_URL || "");
    return url.protocol === "https:" && !url.username && !url.password ? url.origin : "";
  } catch {
    return "";
  }
}
export const indexable = () => !!siteOrigin() && process.env.ALLOW_INDEXING === "true";
