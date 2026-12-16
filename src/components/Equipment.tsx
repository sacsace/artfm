"use client";

import { useRef, useState } from "react";
import { SitePhoto } from "./SitePhoto";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus, X } from "lucide-react";
import { url, type Lang, type Item } from "@/lib/content";
import "./equipment.css";

type Props = {
  items: Item[];
  lang: Lang;
  heading?: string;
  discuss: string;
};

export function Equipment({ items, lang, heading, discuss }: Props) {
  const [index, select] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const ko = lang === "ko";
  const current = items[index ?? 0] ?? items[0];
  const move = (step: number) => select((i) => ((i ?? 0) + step + items.length) % items.length);
  if (!current) return null;
  return (
    <section
      className="wrap equipment block-space"
      aria-label={heading || (ko ? "설비·치공구" : "Equipment and tooling")}
    >
      {heading && (
        <div className="section-head">
          <h2>{heading}</h2>
          <Link href={url(lang, "/projects")}>
            {ko ? "설비 전체 보기" : "View all equipment"} <ArrowRight size={16} />
          </Link>
        </div>
      )}
      <div className="equipment-list">
        {items.map((item, i) => (
          <article key={item.id}>
            {item.image && (
              <div className="equipment-shot">
                <SitePhoto file={item.image} alt={item.alt[lang]} eager={!heading && i < 3} />
              </div>
            )}
            <h3>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => {
                  select(i);
                  dialog.current?.showModal();
                }}
              >
                {item.title[lang]}
                <Plus size={18} strokeWidth={1.6} aria-hidden />
              </button>
            </h3>
            <p>{item.summary[lang]}</p>
            <noscript>
              <p>{item.detail[lang]}</p>
            </noscript>
          </article>
        ))}
      </div>
      <dialog
        className="equipment-dialog"
        aria-labelledby="equipment-title"
        ref={dialog}
        onClose={() => select(null)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(-1);
          if (event.key === "ArrowRight") move(1);
        }}
      >
        <div className="equipment-content">
          <button
            type="button"
            className="equipment-close"
            aria-label={ko ? "닫기" : "Close"}
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
          {index !== null && current.image && (
            <div className="equipment-full">
              <SitePhoto key={current.image} eager file={current.image} alt={current.alt[lang]} />
            </div>
          )}
          <div className="equipment-info">
            <div aria-live="polite">
              <h2 id="equipment-title">{current.title[lang]}</h2>
              <p>{current.summary[lang]}</p>
              <p>{current.detail[lang]}</p>
            </div>
            <Link href={url(lang, "/contact")} className="btn primary">
              {discuss}
              <ArrowUpRight size={16} />
            </Link>
            {items.length > 1 && (
              <div className="equipment-nav">
                <button
                  type="button"
                  aria-label={ko ? "이전 설비" : "Previous item"}
                  onClick={() => move(-1)}
                >
                  <ArrowLeft size={18} />
                </button>
                <span>
                  {(index ?? 0) + 1} / {items.length}
                </span>
                <button type="button" aria-label={ko ? "다음 설비" : "Next item"} onClick={() => move(1)}>
                  <ArrowRight size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </dialog>
    </section>
  );
}
