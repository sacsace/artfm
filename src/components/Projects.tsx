import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { url, projectAssets, storyLabels, type Lang, type Item, type Project } from "@/lib/content";
import { ProjectViewer } from "./ProjectViewer";
import { SitePhoto } from "./SitePhoto";
import "./projects.css";

type ListProps = {
  items: Item[];
  lang: Lang;
  heading: string;
  equipment?: boolean;
};

const pathFor = (item: Item, equipment: boolean) =>
  (equipment ? "/projects/equipment/" : "/projects/") + item.id;

export function EquipmentPreview({ items, lang, heading }: ListProps) {
  if (!items.length) return null;
  return (
    <section className="wrap equipment block-space" aria-label={heading}>
      <div className="section-head">
        <h2>{heading}</h2>
        <Link href={url(lang, "/projects#equipment")}>
          {lang === "ko" ? "설비 전체 보기" : "View all equipment"} <ArrowRight size={16} />
        </Link>
      </div>
      <div className="equipment-list">
        {items.map((item) => (
          <article key={item.id}>
            {item.image && (
              <div className="equipment-shot">
                <SitePhoto file={item.image} alt={item.alt[lang]} />
              </div>
            )}
            <h3>
              <Link href={url(lang, pathFor(item, true))}>
                {item.title[lang]}
                <ArrowUpRight size={18} strokeWidth={1.6} aria-hidden />
              </Link>
            </h3>
            <p>{item.summary[lang]}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ProjectList({
  lang,
  items,
  heading,
  equipment = false,
  description,
}: ListProps & { description?: string }) {
  if (!items.length) return null;
  const id = equipment ? "equipment" : "work";
  return (
    <section className={`wrap block-space project-list ${id}`} id={id} aria-labelledby={id + "-title"}>
      <h2 id={id + "-title"}>{heading}</h2>
      {description && <p className="lead">{description}</p>}
      <ol>
        {items.map((item, i) => (
          <li key={item.id} id={id + "-" + item.id}>
            <Link
              href={url(lang, pathFor(item, equipment))}
              className="project-row"
              aria-labelledby={id + "-name-" + item.id}
            >
              <span aria-hidden className="project-number">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 id={id + "-name-" + item.id}>{item.title[lang]}</h3>
              <p>{item.summary[lang]}</p>
              {item.image && (
                <div className="project-thumb">
                  <SitePhoto
                    file={item.image}
                    alt={item.alt[lang].trim() || item.title[lang]}
                    eager={i < 3}
                  />
                </div>
              )}
              <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ProjectStory({
  lang,
  item,
  items,
  equipment = false,
  heading,
  discuss,
}: ListProps & { item: Project; discuss: string }) {
  const ko = lang === "ko";
  const headings = equipment ? storyLabels.products : storyLabels.projects;
  const index = items.indexOf(item);
  const previous = items[index - 1];
  const next = items[index + 1];
  return (
    <article className="wrap project-story block-space">
      <Link
        className="back"
        href={url(lang, "/projects#" + (equipment ? "equipment" : "work") + "-" + item.id)}
      >
        <ArrowLeft size={16} aria-hidden />
        {equipment ? (ko ? "설비·치공구 목록" : "All equipment") : ko ? "프로젝트 목록" : "All projects"}
      </Link>
      <header>
        <div className="eyebrow">
          {heading}
          {equipment && (ko ? " · 적용 예시" : " · Application example")}
        </div>
        <h1>{item.title[lang]}</h1>
      </header>
      <div className="story-layout">
        <div>
          <section>
            <h2>{headings.summary[lang]}</h2>
            <p>{item.summary[lang]}</p>
          </section>
          <section>
            <h2>{headings.detail[lang]}</h2>
            {item.detail[lang]
              .trim()
              .split(/\r?\n\s*\r?\n/)
              .map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
          </section>
          <Link className="btn primary" href={url(lang, "/contact")}>
            {discuss}
            <ArrowUpRight size={16} />
          </Link>
        </div>
        {item.video || item.attachments?.length ? (
          <ProjectViewer
            key={item.id}
            lang={lang}
            assets={projectAssets(item).map(({ image, alt, video }) => ({
              image,
              alt: alt[lang].trim() || item.title[lang],
              video: video?.file,
            }))}
          />
        ) : (
          item.image && (
            <figure>
              <SitePhoto file={item.image} alt={item.alt[lang].trim() || item.title[lang]} eager />
            </figure>
          )
        )}
      </div>
      {(previous || next) && (
        <nav className="story-nav" aria-label={heading}>
          {previous && (
            <Link href={url(lang, pathFor(previous, equipment))} rel="prev">
              <span>
                <ArrowLeft size={15} />
                {ko ? "이전" : "Previous"}
              </span>
              {previous.title[lang]}
            </Link>
          )}
          {next && (
            <Link href={url(lang, pathFor(next, equipment))} rel="next">
              <span>
                {ko ? "다음" : "Next"}
                <ArrowRight size={15} />
              </span>
              {next.title[lang]}
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
