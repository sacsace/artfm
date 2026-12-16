import { z } from "zod";
import { labels, company, pages, type Content } from "./content";
import { imageName, profileName } from "./storage";
const line = z.string().max(6000);
const text = z.object({ en: line, ko: line }).strict();
const image = z.union([z.literal(""), z.string().regex(imageName), z.string().regex(profileName)]);
const fields = <K extends string, S extends z.ZodType>(keys: K[], schema: S) =>
  Object.fromEntries(keys.map((k) => [k, schema])) as Record<K, S>;
const item = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,70}$/),
    title: text,
    summary: text,
    detail: text,
    image,
    alt: text,
    visible: z.boolean(),
  })
  .strict();
const list = z
  .array(item)
  .max(150)
  .refine((a) => a.length === new Set(a.map((i) => i.id)).size);
export const schema = z
  .object({
    copy: z.object(fields(Object.keys(labels) as (keyof typeof labels)[], text)).strict(),
    company: z.object(fields(Object.keys(company) as (keyof typeof company)[], text)).strict(),
    services: list,
    products: list,
    projects: list,
    aboutImage: image,
    aboutAlt: text,
    factoryImage: image,
    factoryAlt: text,
    showChennaiMap: z.boolean(),
    showClientLogos: z.boolean(),
    seo: z.object(fields([...pages], z.object({ title: text, description: text }).strict())).strict(),
  })
  .strict();
export function missing(data: Content) {
  const entries = {
    ...data.copy,
    ...Object.fromEntries(
      pages.flatMap((p) => Object.entries(data.seo[p]).map(([k, v]) => [p + " " + k, v])),
    ),
  };
  for (const lang of ["en", "ko"] as const) {
    for (const [key, val] of Object.entries(entries)) if (!val[lang].trim()) return key + " (" + lang + ")";
    if (data.aboutImage && !data.aboutAlt[lang].trim()) return "About / Alt (" + lang + ")";
    if (data.factoryImage && !data.factoryAlt[lang].trim()) return "Factory / Alt (" + lang + ")";
    for (const i of [...data.services, ...data.products, ...data.projects].filter((i) => i.visible)) {
      for (const k of ["title", "summary", "detail", "alt"] as const) {
        if ((k !== "alt" || i.image) && !i[k][lang].trim()) return [i.id, k, lang].join(" / ");
      }
    }
  }
}
const short = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[^\r\n\0]+$/);
export const submission = z
  .object({
    name: short,
    company: short,
    email: z.string().trim().max(254).pipe(z.email()),
    phone: z
      .string()
      .trim()
      .max(40)
      .regex(/^(?:[+\d().\s-]*\d[+\d().\s-]*)?$/)
      .optional()
      .default(""),
    overview: z.string().trim().min(1).max(5000),
    lang: z.enum(["en", "ko"]).default("ko"),
  })
  .strict();
