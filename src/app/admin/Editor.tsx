import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { copyCaption } from "@/lib/adminLabels";
import { collections, type Collection } from "@/lib/collections";
import { AdminDialog, ConfirmButton } from "./AdminDialog";
import { MediaPicker, Thumbnail } from "./MediaPicker";
import type { MediaOption } from "./mediaLibrary";
import { ProjectMediaEditor } from "./ProjectMediaEditor";
import {
  bi,
  item,
  pages,
  steps,
  labels,
  storyLabels,
  searchText,
  type Seo,
  type Key,
  type Lang,
  type Text,
  type Content,
  type GalleryItem,
  type Project,
} from "@/lib/content";

export type Section =
  | "overview"
  | "home"
  | "about"
  | "greeting"
  | "members"
  | "gallery"
  | "services"
  | "products"
  | "projects"
  | "contact"
  | "images"
  | "seo"
  | "inquiries";
export const names: Record<Section, Text> = {
  overview: bi("Overview", "개요"),
  home: bi("Home & process", "홈 · 진행 절차"),
  about: bi("Company", "회사 소개"),
  greeting: bi("CEO message", "대표 인사말"),
  members: bi("Team", "구성원"),
  gallery: bi("Gallery", "갤러리"),
  services: bi("Services", "서비스"),
  products: bi("Equipment & tooling", "설비·치공구"),
  projects: bi("Projects", "프로젝트 실적"),
  contact: bi("Contact", "문의 페이지"),
  images: bi("Media", "이미지·동영상"),
  seo: bi("Search & SEO", "검색 · SEO"),
  inquiries: bi("Inbox", "문의 관리"),
};
export const companyNames = {
  address: bi("Factory address in India", "인도 공장 주소"),
  phone: bi("Phone", "전화번호"),
  email: bi("Email", "이메일"),
  certifications: bi("Certifications", "인증"),
  indiaHistory: bi(
    "Art FM India history (one year and event per line)",
    "인도 법인 연혁 (한 줄에 연도와 내용 입력)",
  ),
  koreaHistory: bi(
    "Korean headquarters history (one year and event per line)",
    "한국 본사 연혁 (한 줄에 연도와 내용 입력)",
  ),
  clientsNote: bi("Region and year for the client list", "고객사 지역·기준 연도"),
  clients: bi("Key clients (one per line or comma-separated)", "주요 고객사 (줄바꿈 또는 쉼표로 구분)"),
};
const fields: Record<string, Key[]> = {
  home: [
    "home",
    "headline",
    "intro",
    "discuss",
    "explore",
    "process",
    "processTitle",
    ...steps.flatMap((k) => [k, `${k}Text` as Key]),
  ],
  about: ["about", "aboutTitle", "aboutText"],
  gallery: ["gallery"],
  members: ["teamTitle"],
  services: ["services", "capabilities", "serviceTitle", "serviceIntro", "allServices"],
  products: ["planning", "planText"],
  projects: ["projects", "workTitle", "projectIntro"],
  contact: ["contact", "contactTitle", "contactText", "submit", "thanks"],
};
export function Field({
  label,
  value,
  change,
  multi = false,
  rows = 4,
  placeholder,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  multi?: boolean;
  rows?: number;
  placeholder?: string;
}) {
  const props = {
    value,
    maxLength: 6000,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => change(e.target.value),
  };
  return (
    <label className={multi ? "wide" : ""}>
      {label}
      {multi ? (
        <textarea rows={rows} placeholder={placeholder} {...props} />
      ) : (
        <input placeholder={placeholder} {...props} />
      )}
    </label>
  );
}
export function Preview({ file, poster }: { file: string; poster?: string }) {
  if (file.endsWith(".mp4"))
    return (
      <video
        src={"/uploads/" + file}
        poster={poster ? "/uploads/" + poster : undefined}
        controls
        playsInline
        preload="none"
      />
    );
  return <Image src={"/uploads/" + file} unoptimized width="260" height="160" alt="" />;
}

export type UploadItem = Pick<GalleryItem, "image" | "video">;
export type Upload = (files: File[], attach: (items: UploadItem[]) => void, allowVideos?: boolean) => void;

export function Editor({
  children,
  data,
  set,
  deleteItem,
  section,
  lang,
  images,
  upload,
}: {
  children?: ReactNode;
  data: Content;
  set: (c: Content) => void;
  deleteItem: (section: Collection, id: string) => void;
  section: Section;
  lang: Lang;
  images: MediaOption[];
  upload: Upload;
}) {
  const [selected, select] = useState("");
  const [page, choose] = useState("home");
  const [limitNotice, showLimitNotice] = useState(false);
  const galleryPicker = useRef<HTMLInputElement>(null);
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  function input(
    label: string,
    value: Text,
    update: (v: Text) => void,
    multi = false,
    rows = 4,
    placeholder?: string,
  ) {
    return (
      <Field
        label={label}
        value={value[lang]}
        change={(v) => update({ ...value, [lang]: v })}
        multi={multi}
        rows={rows}
        placeholder={placeholder}
      />
    );
  }
  function photoField(file: string, update: (file: string) => void, poster = false) {
    const photoLabel = poster
      ? t("Video thumbnail", "동영상 미리보기 이미지")
      : section === "members"
        ? t("Member photo", "구성원 사진")
        : section === "greeting"
          ? t("CEO photo", "대표 사진")
          : section === "gallery"
            ? t("Gallery photo", "갤러리 사진")
            : t("Cover photo", "대표 사진");
    return (
      <div className="wide photo-field">
        {file && <Preview file={file} />}
        <div>
          <label>
            {photoLabel} {t("upload", "업로드")}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const next = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                if (next) upload([next], ([entry]) => update(entry.image));
              }}
            />
          </label>
          <small>
            {t(
              "JPEG, PNG or WebP · up to 5 MB. Both language versions use the same image.",
              "JPEG, PNG, WebP · 최대 5MB. 한국어와 영어 페이지에 같은 이미지를 사용합니다.",
            )}
          </small>
          <MediaPicker
            lang={lang}
            label={t("Choose an existing image", "등록된 이미지 선택")}
            items={images}
            value={file}
            onChange={update}
          />
          {file && (
            <button type="button" className="plain" onClick={() => update("")}>
              {t("Detach photo", "사진 연결 해제")}
            </button>
          )}
        </div>
      </div>
    );
  }
  if (section === "greeting") {
    const greeting = data.greeting;
    const patch = (change: Partial<typeof greeting>) =>
      set({ ...data, greeting: { ...greeting, ...change } });
    return (
      <div className="panel">
        <h2>{t("CEO message on the About page", "회사 소개에 표시할 대표 인사말")}</h2>
        <p>
          {t(
            "The first entry is copied to the other language without translation. You can then edit each version separately. The signature and photo are optional.",
            "처음 입력한 문구는 다른 언어에도 그대로 복사됩니다. 이후에는 언어별로 편집할 수 있습니다. 서명과 사진은 선택 사항입니다.",
          )}
        </p>
        <div className="fields">
          <label className="wide check">
            <input
              type="checkbox"
              checked={greeting.visible}
              onChange={(e) => patch({ visible: e.target.checked })}
            />
            {t("Show on site", "사이트에 공개")}
          </label>
          {input(t("Heading", "제목"), data.copy.greetingTitle, (greetingTitle) =>
            set({ ...data, copy: { ...data.copy, greetingTitle } }),
          )}
          {input(t("Signature (name and title)", "서명 (이름·직함)"), greeting.name, (name) =>
            patch({ name }),
          )}
          {input(t("CEO message", "인사말 본문"), greeting.message, (message) => patch({ message }), true)}
          {photoField(greeting.image, (image) => patch({ image }))}
        </div>
      </div>
    );
  }
  function media(
    file: string,
    alt: Text,
    update: (file: string, alt: Text) => void,
    label = t("Choose an existing image", "등록된 이미지 선택"),
  ) {
    return (
      <div className="wide">
        <MediaPicker
          lang={lang}
          label={label}
          items={images}
          value={file}
          onChange={(next) => update(next, alt)}
        />
        {file && (
          <>
            <Preview file={file} />
            {input(t("Alternative text", "대체 텍스트"), alt, (v) => update(file, v))}
          </>
        )}
      </div>
    );
  }
  if (section === "seo") {
    const groups = ["services", "products", "projects"] as const;
    const [key, id] = page.split("/");
    const group = groups.find((g) => g === key && id);
    const entry = group && data[group].find((row) => row.id === id);
    const current = pages.find((p) => p === page) ?? "home";
    const seo = entry ? (entry.seo ?? { title: bi(), description: bi() }) : data.seo[current];
    const preview = searchText(data.seo[current], lang, entry);
    function updateSeo(change: Partial<Seo>) {
      const next = { ...seo, ...change };
      if (group && entry) {
        set({ ...data, [group]: data[group].map((row) => (row === entry ? { ...row, seo: next } : row)) });
      } else {
        set({ ...data, seo: { ...data.seo, [current]: next } });
      }
    }
    return (
      <div className="panel fields seo-fields">
        <label>
          {t("Page", "페이지")}
          <select value={entry ? page : current} onChange={(e) => choose(e.target.value)}>
            {pages.map((p) => (
              <option key={p} value={p}>
                {labels[p][lang]}
              </option>
            ))}
            {groups.map(
              (g) =>
                data[g].length > 0 && (
                  <optgroup key={g} label={names[g][lang]}>
                    {data[g].map((row, index) => (
                      <option value={g + "/" + row.id} key={row.id}>
                        {row.title[lang] || row.title[lang === "ko" ? "en" : "ko"] || t(`Untitled item ${index + 1}`, `제목 없는 항목 ${index + 1}`)}
                        {!row.visible && t(" (hidden)", " (비공개)")}
                      </option>
                    ))}
                  </optgroup>
                ),
            )}
          </select>
        </label>
        {input(
          t("Search title", "검색 제목"),
          seo.title,
          (title) => updateSeo({ title }),
          false,
          1,
          entry?.title[lang],
        )}
        {input(
          t("Search description", "검색 설명"),
          seo.description,
          (description) => updateSeo({ description }),
          true,
          4,
          entry?.summary[lang],
        )}
        <div className="search-preview">
          <h3>{t("Search preview", "검색 미리보기")}</h3>
          <strong>{preview.title}</strong>
          <p>{preview.description}</p>
        </div>
      </div>
    );
  }
  function collection(key: Collection) {
    const list: Project[] = data[key],
      row = list.find((i) => i.id === selected);
    const member = key === "members";
    const gallery = key === "gallery";
    const story = key === "projects" || key === "products";
    const newEntry = (isVideo = false) => {
      const prefix = isVideo ? "video" : gallery ? "photo" : key.slice(0, -1);
      return {
        ...item(prefix + "-" + crypto.randomUUID().slice(0, 8)),
        visible: true,
      };
    };
    const update = (entries: typeof list) => set({ ...data, [key]: entries });
    const patch = (changes: Partial<(typeof list)[number]>) =>
      update(list.map((i) => (i === row ? { ...i, ...changes } : i)));
    if (row)
      return (
        <div className="panel">
          <button className="plain" onClick={() => select("")}>
            {t("Back to list", "목록으로")}
          </button>
          {story ? (
            <p>
              {t(
                "The overview appears in the list and on the detail page. The full description appears only on the detail page.",
                "개요는 목록과 상세 페이지에 표시됩니다. 본문은 상세 페이지에만 표시됩니다.",
              )}
            </p>
          ) : member || gallery ? (
            <p>
              {member
                ? t(
                    "Enter the name in Korean or English. Only publish details and photos the person has agreed to share.",
                    "이름은 한국어나 영어로 입력하세요. 당사자가 공개에 동의한 정보와 사진만 사용하세요.",
                  )
                : t(
                    "Enter a title in Korean or English. You can add a caption or replace the image.",
                    "제목은 한국어나 영어로 입력하세요. 설명을 추가하거나 이미지를 교체할 수 있습니다.",
                  )}
            </p>
          ) : (
            <p>
              {t(
                "The summary appears in the service list. Use the details to explain the process and how it works.",
                "요약은 서비스 목록에 표시됩니다. 상세 내용에는 공정과 작업 방식을 설명하세요.",
              )}
            </p>
          )}
          <div className="fields">
            <label className="wide check">
              <input
                type="checkbox"
                checked={row.visible}
                onChange={(e) => patch({ visible: e.target.checked })}
              />
              {key === "projects"
                ? t("Approved for publication", "공개 승인")
                : t("Show on site", "사이트에 공개")}
            </label>
            {story ? (
              <>
                {input(
                  storyLabels[key].title[lang],
                  row.title,
                  (title) => patch({ title }),
                )}
                {input(
                  storyLabels[key].summary[lang],
                  row.summary,
                  (summary) => patch({ summary }),
                  true,
                  3,
                  key === "products"
                    ? t("What does this equipment do and where is it used?", "어떤 공정에서 어떤 용도로 쓰는지 간단히 소개하세요.")
                    : t("Describe the process and what needed to change.", "어떤 공정에서 무엇을 개선하려 했는지 간단히 소개하세요."),
                )}
                {input(
                  storyLabels[key].detail[lang],
                  row.detail,
                  (detail) => patch({ detail }),
                  true,
                  10,
                  key === "products"
                    ? t(
                        "Describe the main components, how they work and any installation requirements.",
                        "주요 구성 부품과 작동 방식, 설치에 필요한 조건을 설명하세요.",
                      )
                    : t(
                        "Describe the scope of work, equipment, project stages and verified results. Leave a blank line between paragraphs.",
                        "작업 범위와 적용 설비, 진행 과정, 확인된 결과를 작성하세요. 문단은 빈 줄로 구분하세요.",
                      ),
                )}
              </>
            ) : (
              <>
                {input(member ? t("Name", "이름") : t("Title", "제목"), row.title, (v) =>
                  patch({ title: v }),
                )}
                {input(
                  member
                    ? t("Department and role", "부서·직책")
                    : gallery
                      ? t("Caption", row.video ? "동영상 설명" : "사진 설명")
                      : t("Summary", "요약"),
                  row.summary,
                  (v) => patch({ summary: v }),
                  !member,
                )}
                {!gallery &&
                  input(
                    member ? t("Short bio", "소개") : t("Details", "상세 내용"),
                    row.detail,
                    (v) => patch({ detail: v }),
                    true,
                  )}
              </>
            )}
            {key === "projects" ? (
              <ProjectMediaEditor
                key={row.id}
                project={row}
                patch={patch}
                images={images}
                gallery={data.gallery}
                upload={upload}
                lang={lang}
              />
            ) : member || gallery || story ? (
              <>
                {row.video && (
                  <video
                    className="wide"
                    src={"/uploads/" + row.video.file}
                    poster={row.image ? "/uploads/" + row.image : undefined}
                    controls
                    playsInline
                    preload="metadata"
                  />
                )}
                {photoField(row.image, (image) => patch({ image, alt: bi() }), !!row.video)}
                {row.image &&
                  input(
                    story
                      ? t("Alternative text (required to publish)", "대체 텍스트 (공개 시 필수)")
                      : t("Alternative text (optional)", "대체 텍스트 (선택)"),
                    row.alt,
                    (alt) => patch({ alt }),
                  )}
              </>
            ) : (
              media(row.image, row.alt, (image, alt) => patch({ image, alt }))
            )}
          </div>
        </div>
      );
    return (
      <div className="panel">
        <div className={gallery ? "bar gallery-heading" : "bar"}>
          <h2>
            {names[key][lang]} ({list.length})
          </h2>
          <button
            type="button"
            title={gallery ? t("Choose photos or MP4 videos", "사진 또는 MP4 동영상 선택") : undefined}
            disabled={list.length >= 150}
            onClick={() => {
              if (gallery) {
                galleryPicker.current?.click();
                return;
              }
              const added = newEntry();
              update([...list, added]);
              select(added.id);
            }}
          >
            {member
              ? t("Add member", "구성원 추가")
              : gallery
                ? t("Add photo", "사진 추가")
                : key === "projects"
                  ? t("Add project", "프로젝트 추가")
                  : t("Add", "추가")}
          </button>
        </div>
        {!gallery && (
          <p>
            {member
              ? t(
                  "New profiles appear on the About page when you save. Uncheck “Show on site” to keep a profile private.",
                  "저장하면 새 구성원이 회사 소개에 표시됩니다. 비공개로 두려면 ‘사이트에 공개’를 해제하세요.",
                )
              : key === "products"
                ? t(
                    "New items are public by default. The home page shows the first three published items. The Projects page shows all published items.",
                    "새 항목은 기본으로 공개됩니다. 홈에는 공개한 항목 중 처음 세 개만, 프로젝트 페이지에는 공개한 항목이 모두 표시됩니다.",
                  )
                : key === "services"
                  ? t(
                      "New services are public by default. If availability is unconfirmed, uncheck “Show on site” before saving.",
                      "새 서비스는 기본으로 공개됩니다. 제공 여부를 확인 중이라면 저장 전에 ‘사이트에 공개’를 해제하세요.",
                    )
                  : t(
                      "“Approved for publication” is checked by default. Uncheck it before saving to keep the project private.",
                      "새 프로젝트에는 ‘공개 승인’이 기본으로 선택됩니다. 비공개로 두려면 저장 전에 선택을 해제하세요.",
                    )}
          </p>
        )}
        {gallery && limitNotice && (
          <AdminDialog
            title={t("Too many files", "업로드할 파일 수를 확인하세요")}
            message={t(
              `The gallery holds up to 150 items. You can add ${150 - list.length} more.`,
              `갤러리에는 최대 150개까지 등록할 수 있습니다. 지금은 ${150 - list.length}개를 더 추가할 수 있습니다.`,
            )}
            action={t("OK", "확인")}
            onClose={() => showLimitNotice(false)}
          />
        )}
        {gallery && (
          <input
            ref={galleryPicker}
            hidden
            type="file"
            multiple
            disabled={list.length >= 150}
            accept="image/jpeg,image/png,image/webp,video/mp4"
            onChange={(e) => {
              const files = Array.from(e.currentTarget.files || []);
              e.currentTarget.value = "";
              if (!files.length) return;
              if (list.length + files.length > 150) {
                showLimitNotice(true);
                return;
              }
              upload(
                files,
                (items) => {
                  const added = items.map((entry) => ({ ...newEntry(!!entry.video), ...entry }));
                  update([...list, ...added]);
                  if (added.length === 1) select(added[0].id);
                },
                true,
              );
            }}
          />
        )}
        {list.map((i, n) => {
          const title =
            i.title[lang] ||
            i.title[lang === "ko" ? "en" : "ko"] ||
            (gallery
              ? (i.video ? t("Video ", "동영상 ") : t("Photo ", "사진 ")) + (n + 1)
              : member
                ? t("Member ", "구성원 ") + (n + 1)
                : t(`Untitled item ${n + 1}`, `제목 없는 항목 ${n + 1}`));
          function move(to: number) {
            const next = [...list];
            next.splice(n, 1);
            next.splice(to, 0, i);
            update(next);
          }
          return (
            <div className="list-row" key={i.id}>
              <button className="plain entry" onClick={() => select(i.id)}>
                {i.image && <Thumbnail file={i.image} />}
                {i.video && <small>MP4</small>}
                {title}
              </button>
              <span className={i.visible ? "yes" : ""}>
                {i.visible ? t("Visible", "공개") : t("Hidden", "비공개")}
              </span>
              <div className="row-actions">
                <button disabled={!n} onClick={() => move(n - 1)}>
                  {t("Move up", "위로")}
                </button>
                <button disabled={n === list.length - 1} onClick={() => move(n + 1)}>
                  {t("Move down", "아래로")}
                </button>
                <ConfirmButton
                  destructive
                  title={t("Remove this item?", "항목을 삭제할까요?")}
                  message={t(
                    `“${title}” will be removed immediately from both language versions. Original files will be kept.`,
                    `‘${title}’ 항목이 한국어와 영어 페이지에서 즉시 삭제됩니다. 원본 파일은 보관됩니다.`,
                  )}
                  cancel={t("Cancel", "취소")}
                  action={t("Remove item", "항목 삭제")}
                  onConfirm={() => deleteItem(key, i.id)}
                >
                  {t("Remove", "삭제")}
                </ConfirmButton>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  const key = collections.find((name) => name === section);
  const editingRow = key && data[key].some((i) => i.id === selected);
  return (
    <>
      {!editingRow && fields[section] && (
        <div className="panel">
          <h2>{t("Page title", "페이지 제목")}</h2>
          <div className="fields">
            {fields[section].map((k) => {
              const multi = labels[k].en.length > 45;
              const name = copyCaption(k)[lang];
              return (
                <Field
                  key={k}
                  label={name}
                  multi={multi}
                  value={data.copy[k][lang]}
                  change={(v) =>
                    set({ ...data, copy: { ...data.copy, [k]: { ...data.copy[k], [lang]: v } } })
                  }
                />
              );
            })}
          </div>
        </div>
      )}
      {children}
      {key && collection(key)}
      {section === "about" && (
        <div className="panel">
          <h2>{t("Verified company information", "확인된 회사 정보")}</h2>
          <div className="fields">
            {(Object.keys(companyNames) as (keyof typeof companyNames)[]).map((k) => (
              <Field
                key={k}
                label={companyNames[k][lang]}
                multi={k === "clients" || k === "koreaHistory" || k === "indiaHistory"}
                value={data.company[k][lang]}
                change={(v) =>
                  set({ ...data, company: { ...data.company, [k]: { ...data.company[k], [lang]: v } } })
                }
              />
            ))}
            <label className="wide check">
              <input
                type="checkbox"
                checked={data.showClientLogos}
                onChange={(e) => set({ ...data, showClientLogos: e.target.checked })}
              />
              {t(
                "Show client logos where available. Otherwise, show the company name only.",
                "고객사명과 일치하는 로고 표시 (로고가 없으면 회사명만 표시)",
              )}
            </label>
            <label className="wide check">
              <input
                type="checkbox"
                checked={data.showChennaiMap}
                onChange={(e) => set({ ...data, showChennaiMap: e.target.checked })}
              />
              {t(
                "Show a Google map of the Chennai factory and a link to factory photos",
                "첸나이 공장 위치를 Google 지도에 표시하고 공장 사진 링크 제공",
              )}
            </label>
            {media(
              data.aboutImage,
              data.aboutAlt,
              (aboutImage, aboutAlt) => set({ ...data, aboutImage, aboutAlt }),
              t("Company photo", "회사 소개 사진"),
            )}
            {media(
              data.factoryImage,
              data.factoryAlt,
              (factoryImage, factoryAlt) => set({ ...data, factoryImage, factoryAlt }),
              t("Factory photo", "공장 내부 사진"),
            )}
          </div>
        </div>
      )}
    </>
  );
}
