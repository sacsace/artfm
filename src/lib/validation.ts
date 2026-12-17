import { z } from "zod";
import { bi, labels, company, pages, projectAssets, storyLabels, type Content, type Key, type Text } from "./content";
import { copyCaption } from "./adminLabels";
import { imageName, profileName, videoName } from "./storage";
const line = z.string().max(6000);
const text = z.object({ en: line, ko: line }).strict();
const seo = z.object({ title: text, description: text }).strict();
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
const uniqueIds = (a: { id: string }[]) => a.length === new Set(a.map((i) => i.id)).size;
const list = z
  .array(item.extend({ seo: seo.optional() }))
  .max(150)
  .refine(uniqueIds);
const video = z
  .object({
    file: z.string().regex(videoName),
    duration: z.number().int().positive().max(86400),
  })
  .strict();
const gallery = z
  .array(item.extend({ video: video.optional() }))
  .max(150)
  .refine(uniqueIds);
const projectAlt = text.default({ en: "", ko: "" });
const attachment = z
  .object({
    image: image.refine(Boolean),
    alt: projectAlt,
    video: video.optional(),
  })
  .strict();
const project = item
  .extend({
    alt: projectAlt,
    seo: seo.optional(),
    video: video.optional(),
    attachments: z.array(attachment).max(149).optional(),
  })
  .refine((entry) => {
    if (!entry.image) return !entry.video && !entry.attachments?.length;
    const assets = projectAssets(entry);
    return new Set(assets.map((asset) => asset.video?.file ?? asset.image)).size === assets.length;
  });
export const schema = z
  .object({
    copy: z.object(fields(Object.keys(labels) as (keyof typeof labels)[], text)).strict(),
    company: z.object(fields(Object.keys(company) as (keyof typeof company)[], text)).strict(),
    services: list,
    products: list,
    projects: z.array(project).max(150).refine(uniqueIds),
    greeting: z.object({ visible: z.boolean(), name: text, message: text, image }).strict(),
    members: z.array(item).max(150).refine(uniqueIds),
    gallery,
    aboutImage: image,
    aboutAlt: text,
    factoryImage: image,
    factoryAlt: text,
    showChennaiMap: z.boolean(),
    showClientLogos: z.boolean(),
    seo: z.object(fields([...pages], seo)).strict(),
  })
  .strict();
export function missing(data: Content): Text | undefined {
  const empty = (value: Text) => !value.ko.trim() && !value.en.trim();
  for (const key of Object.keys(data.copy) as Key[]) {
    if (empty(data.copy[key])) return copyCaption(key);
  }
  for (const page of pages) {
    const name = labels[page];
    if (empty(data.seo[page].title))
      return bi(`SEO · ${name.en} · Search title`, `SEO · ${name.ko} · 검색 제목`);
    if (empty(data.seo[page].description))
      return bi(`SEO · ${name.en} · Search description`, `SEO · ${name.ko} · 검색 설명`);
  }
  if (data.aboutImage && empty(data.aboutAlt))
    return bi("Company photo · Alternative text", "회사 소개 사진 · 대체 텍스트");
  if (data.factoryImage && empty(data.factoryAlt))
    return bi("Factory photo · Alternative text", "공장 내부 사진 · 대체 텍스트");
  if (data.greeting.visible && empty(data.greeting.message))
    return bi("CEO message · Message text", "대표 인사말 · 인사말 본문");
  for (const [index, member] of data.members.entries()) {
    if (member.visible && empty(member.title))
      return bi(`Team member ${index + 1} · Name`, `구성원 ${index + 1} · 이름`);
  }
  for (const [index, photo] of data.gallery.entries()) {
    if (!photo.visible) continue;
    const number = index + 1;
    if (!photo.image)
      return photo.video
        ? bi(`Gallery item ${number} · Video thumbnail`, `갤러리 ${number} · 동영상 미리보기 이미지`)
        : bi(`Gallery item ${number} · Photo`, `갤러리 ${number} · 사진`);
    if (empty(photo.title)) return bi(`Gallery item ${number} · Title`, `갤러리 ${number} · 제목`);
  }
  const sections = {
    services: bi("Service", "서비스"),
    products: bi("Equipment", "설비·치공구"),
    projects: bi("Project", "프로젝트 실적"),
  };
  const serviceLabels = {
    title: bi("Title", "제목"),
    summary: bi("Summary", "요약"),
    detail: bi("Details", "상세 내용"),
  };
  for (const section of ["services", "products", "projects"] as const) {
    const name = sections[section];
    const fields = section === "services" ? serviceLabels : storyLabels[section];
    for (const [index, item] of data[section].entries()) {
      if (!item.visible) continue;
      const field = (label: Text) =>
        bi(`${name.en} ${index + 1} · ${label.en}`, `${name.ko} ${index + 1} · ${label.ko}`);
      for (const key of ["title", "summary", "detail"] as const) {
        if (empty(item[key])) return field(fields[key]);
      }
      if (section !== "projects" && item.image && empty(item.alt))
        return field(bi("Alternative text", "대체 텍스트"));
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
