"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import type { Lang } from "@/lib/content";
import { SitePhoto } from "./SitePhoto";

type Asset = { image: string; alt: string; video?: string };

export function ProjectViewer({ lang, assets }: { lang: Lang; assets: Asset[] }) {
  const ko = lang === "ko";
  const [index, select] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const current = assets[index];
  function show(n: number) {
    const next = (n + assets.length) % assets.length;
    select(next);
    const row = strip.current;
    const button = row?.children[next] as HTMLElement | undefined;
    if (row && button) row.scrollLeft = button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2;
  }
  return (
    <figure
      className="project-viewer"
      aria-label={ko ? "프로젝트 사진과 동영상" : "Project photos and videos"}
    >
      <div className="project-stage" key={current.video || current.image}>
        {current.video ? (
          <video
            controls
            playsInline
            preload="none"
            src={"/uploads/" + current.video}
            poster={"/uploads/" + current.image}
            aria-label={current.alt}
          />
        ) : (
          <SitePhoto file={current.image} alt={current.alt} eager />
        )}
      </div>
      {assets.length > 1 && (
        <figcaption>
          <div className="project-strip" ref={strip}>
            {assets.map(({ image, alt, video }, n) => {
              const type = video ? (ko ? "동영상" : "Video") : ko ? "사진" : "Photo";
              return (
                <button
                  type="button"
                  key={video || image}
                  aria-label={`${type} ${n + 1} · ${alt}`}
                  aria-pressed={index === n}
                  onClick={() => show(n)}
                >
                  <SitePhoto file={image} alt="" />
                  {video && <Play size={24} fill="currentColor" aria-hidden />}
                </button>
              );
            })}
          </div>
          <div className="project-step">
            <button
              type="button"
              aria-label={ko ? "이전 사진 또는 동영상" : "Previous photo or video"}
              onClick={() => show(index - 1)}
            >
              <ArrowLeft size={16} />
            </button>
            <span aria-live="polite" aria-atomic="true">
              {index + 1} / {assets.length}
            </span>
            <button
              type="button"
              aria-label={ko ? "다음 사진 또는 동영상" : "Next photo or video"}
              onClick={() => show(index + 1)}
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </figcaption>
      )}
    </figure>
  );
}
