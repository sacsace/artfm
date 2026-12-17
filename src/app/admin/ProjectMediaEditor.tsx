import Image from "next/image";
import { useState } from "react";
import {
  bi,
  projectAssets,
  type GalleryItem,
  type Lang,
  type Project,
  type ProjectAsset,
} from "@/lib/content";
import type { Upload } from "./Editor";
import { projectMedia } from "@/lib/media";
import { MediaPicker } from "./MediaPicker";
import type { MediaOption } from "./mediaLibrary";

type Props = {
  project: Project;
  patch: (changes: Partial<Project>) => void;
  images: MediaOption[];
  gallery: GalleryItem[];
  upload: Upload;
  lang: Lang;
};

export function ProjectMediaEditor({ project, patch, images, gallery, upload, lang }: Props) {
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  const [limit, showLimit] = useState(false);
  const assets = projectAssets(project);
  const remaining = 150 - assets.length;
  const used = new Set(assets.map((asset) => asset.video?.file ?? asset.image));
  const clips = gallery.flatMap(({ image, video, title, visible }, index) => {
    if (!image || !video || used.has(video.file)) return [];
    const label = title[lang] || title.ko || title.en || t("Video ", "동영상 ") + (index + 1);
    const name = visible ? label : t("Hidden · ", "비공개 · ") + label;
    return [{ image, video, title, file: video.file, name }];
  });

  function update(next: ProjectAsset[]) {
    showLimit(false);
    patch(projectMedia(next));
  }
  function move(from: number, to: number) {
    const next = [...assets];
    const [entry] = next.splice(from, 1);
    next.splice(to, 0, entry);
    update(next);
  }
  function link(file: string) {
    if (!file || !remaining || used.has(file)) return;
    const clip = clips.find((item) => item.file === file);
    if (clip) update([...assets, { image: clip.image, video: clip.video, alt: { ...clip.title } }]);
    else if (images.some((image) => image.file === file)) update([...assets, { image: file, alt: bi() }]);
  }

  return (
    <div className="wide project-media-editor">
      <h3>
        {t("Project photos and videos", "프로젝트 사진·동영상")} ({assets.length})
      </h3>
      <p>
        {t(
          "You can select several files at once. The first photo or video thumbnail becomes the cover image.",
          "여러 파일을 한 번에 선택할 수 있습니다. 첫 번째 사진이나 동영상 미리보기를 대표 이미지로 사용합니다.",
        )}
      </p>
      <div className="media-inputs">
        <label>
          {t("Upload photos and videos", "사진·동영상 업로드")}
          <input
            type="file"
            multiple
            disabled={!remaining}
            accept="image/jpeg,image/png,image/webp,video/mp4"
            onChange={(e) => {
              const files = Array.from(e.currentTarget.files ?? []);
              e.currentTarget.value = "";
              if (files.length > remaining) return showLimit(true);
              if (!files.length) return;
              showLimit(false);
              upload(
                files,
                (items) => update([...assets, ...items.map((item) => ({ ...item, alt: bi() }))]),
                true,
              );
            }}
          />
        </label>
        <MediaPicker
          lang={lang}
          label={t("Add from library", "등록된 파일 추가")}
          disabled={!remaining}
          items={[...clips, ...images.filter(({ file }) => !used.has(file))]}
          onChange={link}
        />
      </div>
      <small>JPEG, PNG, WebP · 5 MB &nbsp; / &nbsp; MP4 (H.264) · 20 MB</small>
      {(limit || !remaining) && (
        <p role="alert">
          {t(
            `Up to 150 files per project. You can add ${remaining} more.`,
            `프로젝트당 파일을 최대 150개까지 등록할 수 있습니다. 현재 ${remaining}개를 더 추가할 수 있습니다.`,
          )}
        </p>
      )}
      <ol>
        {assets.map((asset, i) => {
          const kind = asset.video ? t("Video", "동영상") : t("Photo", "사진");
          const name = kind + " " + (i + 1);
          return (
            <li key={asset.video?.file ?? asset.image} aria-label={name}>
              {asset.video ? (
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={"/uploads/" + asset.image}
                  src={"/uploads/" + asset.video.file}
                  aria-label={name}
                />
              ) : (
                <Image src={"/uploads/" + asset.image} unoptimized width={180} height={120} alt="" />
              )}
              <div>
                <div className="media-actions">
                  <strong>
                    {name}
                    {!i && t(" · Cover", " · 대표")}
                  </strong>
                  <div className="row-actions">
                    {i > 0 && (
                      <button type="button" onClick={() => move(i, 0)}>
                        {t("Set as cover", "대표로 지정")}
                      </button>
                    )}
                    <button type="button" disabled={!i} onClick={() => move(i, i - 1)}>
                      {t("Move up", "위로")}
                    </button>
                    <button type="button" disabled={i === assets.length - 1} onClick={() => move(i, i + 1)}>
                      {t("Move down", "아래로")}
                    </button>
                    <button type="button" onClick={() => update(assets.filter((_, n) => n !== i))}>
                      {t("Detach", "연결 해제")}
                    </button>
                  </div>
                </div>
                <label>
                  {asset.video
                    ? t("Video description (optional)", "동영상 설명 (선택)")
                    : t("Alternative text (optional)", "대체 텍스트 (선택)")}
                  <input
                    maxLength={6000}
                    value={asset.alt[lang]}
                    onChange={(e) => {
                      const next = [...assets];
                      next[i] = { ...asset, alt: { ...asset.alt, [lang]: e.target.value } };
                      update(next);
                    }}
                  />
                </label>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
