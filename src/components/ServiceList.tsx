"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SitePhoto } from "./SitePhoto";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { url, type Item, type Lang } from "@/lib/content";
import { GalleryArt } from "./CellParts";
import { Reveal } from "./Interactive";
import "./service-list.css";

const views: Record<string, [string, string[]]> = {
  "production-line": ["-2 166 716 484", ["line"]],
  "material-infeed-outfeed": ["0 176 704 458", ["line"]],
  "plc-hmi": ["506 32 246 397", ["post", "display"]],
  "vision-inspection": ["427 111 252 318", ["camera"]],
  commissioning: ["-15 -52 770 709", ["equipment"]],
};

function Illustration({ service, lang }: { service: Item; lang: Lang }) {
  if (service.image) return <SitePhoto file={service.image} alt={service.alt[lang]} />;
  const [view, parts] = views[service.id] ?? views.commissioning;
  return (
    <svg aria-hidden="true" viewBox={view}>
      {parts.map((id) => (
        <use key={id} href={"#cell-" + id} />
      ))}
    </svg>
  );
}

type Props = {
  services: Item[];
  lang: Lang;
  title: string;
  all: string;
  discuss: string;
};

export function ServiceList({ services, lang, title, all, discuss }: Props) {
  const [active, select] = useState(services[0]?.id);
  const [detail, preview] = useState<Item | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = services.find((item) => item.id === active) ?? services[0];

  useEffect(() => {
    if (detail) dialog.current?.showModal();
  }, [detail]);

  if (!current) return null;

  return (
    <section id="services" className="wrap service-block block-space" aria-labelledby="services-title">
      <div className="section-head">
        <h2 id="services-title">{title}</h2>
        <Link href={url(lang, "/services")}>
          {all}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
      {services.some((s) => !s.image) && <GalleryArt />}
      <div className="service-layout">
        <div className="service-figure">
          <Illustration key={current.id} service={current} lang={lang} />
        </div>
        <Reveal className="service-rows">
          {services.map((s, i) => (
            <Link
              key={s.id}
              className="service-row"
              data-active={current.id === s.id}
              href={url(lang, "/services/" + s.id)}
              aria-haspopup="dialog"
              onPointerMove={(e) => {
                // Closing a dialog can fire pointerenter under a stationary mouse after keyboard focus moves.
                if (e.pointerType === "mouse" && active !== s.id) select(s.id);
              }}
              onFocus={() => select(s.id)}
              onNavigate={(event) => {
                if (!dialog.current?.showModal) return;
                event.preventDefault();
                select(s.id);
                preview(s);
              }}
            >
              <span className="service-number" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="service-thumb" aria-hidden="true">
                <Illustration service={s} lang={lang} />
              </span>
              <div>
                <h3>{s.title[lang]}</h3>
                <p>{s.summary[lang]}</p>
              </div>
              <ArrowUpRight aria-hidden="true" size={19} strokeWidth={1.6} />
            </Link>
          ))}
        </Reveal>
      </div>
      <dialog
        ref={dialog}
        className="service-preview"
        aria-labelledby="preview-title"
        onClose={() => preview(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        {detail && (
          <article>
            <button
              className="preview-close"
              aria-label={lang === "ko" ? "닫기" : "Close"}
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
            <div className="preview-art">
              <Illustration service={detail} lang={lang} />
            </div>
            <div className="preview-copy">
              <h3 id="preview-title">{detail.title[lang]}</h3>
              <p>{detail.detail[lang] || detail.summary[lang]}</p>
              <Link className="btn primary" href={url(lang, "/contact")}>
                {discuss}
                <ArrowUpRight size={15} />
              </Link>
              <Link className="preview-more" href={url(lang, "/services/" + detail.id)}>
                {lang === "ko" ? "서비스 상세 보기" : "View service details"} <ArrowRight size={15} />
              </Link>
            </div>
          </article>
        )}
      </dialog>
    </section>
  );
}
