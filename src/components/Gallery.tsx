"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize2, Play, X } from "lucide-react";
import { siteName, type GalleryItem, type Lang } from "@/lib/content";
import { SitePhoto } from "./SitePhoto";
import "./gallery.css";

type Props = { lang: Lang; heading: string; items: GalleryItem[] };

function time(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

export function Gallery({ lang, heading, items }: Props) {
  const videos = items.filter((item) => item.video);
  const photos = items.filter((item) => !item.video);
  const [showVideos, setShowVideos] = useState(videos.length > 0);
  const watching = !!videos.length && (showVideos || !photos.length);
  const entries = watching ? videos : photos;
  const [index, select] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const ko = lang === "ko";
  const current = index === null ? null : entries[index];
  const move = (by: number) => select((i) => ((i ?? 0) + by + entries.length) % entries.length);
  const alt = (photo: GalleryItem) => photo.alt[lang].trim() || photo.title[lang];
  const videoLabel = ko ? "동영상" : videos.length === 1 ? "Video" : "Videos";
  const photoLabel = ko ? "사진" : photos.length === 1 ? "Photo" : "Photos";

  return (
    <section className="photo-gallery wrap block-space" aria-labelledby="gallery-heading">
      <div className="eyebrow">{siteName}</div>
      <div className="gallery-heading">
        <h1 id="gallery-heading">{heading}</h1>
        {videos.length && photos.length ? (
          <div className="gallery-switch" role="group" aria-label={ko ? "갤러리 종류" : "Gallery type"}>
            <button type="button" aria-pressed={watching} onClick={() => setShowVideos(true)}>
              {videoLabel} <span>{videos.length}</span>
            </button>
            <button type="button" aria-pressed={!watching} onClick={() => setShowVideos(false)}>
              {photoLabel} <span>{photos.length}</span>
            </button>
          </div>
        ) : (
          <span>
            {watching
              ? ko
                ? `동영상 ${videos.length}개`
                : `${videos.length} ${videoLabel}`
              : ko
                ? `사진 ${photos.length}장`
                : `${photos.length} ${photoLabel}`}
          </span>
        )}
      </div>
      <ul className="gallery-grid">
        {entries.map((photo, i) => (
          <li key={photo.id}>
            <a
              href={"/uploads/" + (photo.video?.file ?? photo.image)}
              aria-haspopup="dialog"
              aria-label={
                photo.video
                  ? (ko ? photo.title.ko + " 재생" : "Play " + photo.title.en) + ", " + time(photo.video.duration)
                  : photo.title[lang]
              }
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || !dialog.current?.showModal) return;
                event.preventDefault();
                select(i);
                dialog.current.showModal();
              }}
            >
              <span className="gallery-thumb">
                <SitePhoto file={photo.image} alt={alt(photo)} eager={i < 3} />
                {photo.video && (
                  <>
                    <span className="gallery-play" aria-hidden>
                      <Play size={19} fill="currentColor" />
                    </span>
                    <span className="gallery-time">{time(photo.video.duration)}</span>
                  </>
                )}
              </span>
              <span className="gallery-title">
                {photo.title[lang]}
                {!photo.video && <Maximize2 size={16} strokeWidth={1.6} aria-hidden />}
              </span>
            </a>
            {photo.summary[lang].trim() && <p>{photo.summary[lang]}</p>}
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="gallery-viewer"
        aria-labelledby="photo-title"
        onClose={() => select(null)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.target instanceof HTMLVideoElement) return;
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <div>
          <button
            type="button"
            className="viewer-close"
            aria-label={ko ? "닫기" : "Close"}
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
          {current && (
            <>
              <div
                className="gallery-full"
                onTouchStart={(e) => {
                  if (current.video) return;
                  const touch = e.touches[0];
                  start.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
                }}
                onTouchEnd={(e) => {
                  if (!start.current) return;
                  const dx = e.changedTouches[0].clientX - start.current.x;
                  const dy = e.changedTouches[0].clientY - start.current.y;
                  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
                  start.current = null;
                }}
              >
                {current.video ? (
                  <video
                    key={current.id}
                    src={"/uploads/" + current.video.file}
                    poster={"/uploads/" + current.image}
                    aria-label={current.title[lang]}
                    autoPlay
                    playsInline
                    controls
                  />
                ) : (
                  <SitePhoto key={current.id} file={current.image} alt={alt(current)} eager />
                )}
              </div>
              <div className="viewer-info">
                <div aria-live="polite">
                  <h2 id="photo-title">{current.title[lang]}</h2>
                  {current.summary[lang].trim() && <p>{current.summary[lang]}</p>}
                </div>
                {entries.length > 1 && (
                  <div className="viewer-nav">
                    <button
                      type="button"
                      aria-label={
                        watching
                          ? ko
                            ? "이전 동영상"
                            : "Previous video"
                          : ko
                            ? "이전 사진"
                            : "Previous photo"
                      }
                      onClick={() => move(-1)}
                    >
                      <ArrowLeft size={19} />
                    </button>
                    <span>
                      {(index ?? 0) + 1} / {entries.length}
                    </span>
                    <button
                      type="button"
                      aria-label={
                        watching ? (ko ? "다음 동영상" : "Next video") : ko ? "다음 사진" : "Next photo"
                      }
                      onClick={() => move(1)}
                    >
                      <ArrowRight size={19} />
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}
