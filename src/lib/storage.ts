import { mkdir, readFile, rename, writeFile, readdir, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { initial, type Model, type Inquiry, type Content } from "./content";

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
export const imageRefs = (c: Content) =>
  [
    c.aboutImage,
    c.factoryImage,
    ...c.services.map((i) => i.image),
    ...c.products.map((i) => i.image),
    ...c.projects.map((i) => i.image),
  ].filter(Boolean);
async function uploadedImages() {
  try {
    return (await readdir(uploads)).filter((n) => imageName.test(n));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

export async function images() {
  const [uploaded, profile] = await Promise.all([uploadedImages(), readdir(profileFolder)]);
  return [...uploaded, ...profile.filter((file) => profileName.test(file))];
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
