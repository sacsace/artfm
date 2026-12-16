import { useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, ArrowLeft, ChevronRight, Trash2, Plus } from "lucide-react";
import { bi, item, pages, steps, labels, type Key, type Lang, type Text, type Content } from "@/lib/content";

export type Section =
  | "overview"
  | "home"
  | "about"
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
  services: bi("Services", "서비스"),
  products: bi("Equipment & tooling", "설비·치공구"),
  projects: bi("Projects", "프로젝트 실적"),
  contact: bi("Contact", "문의 페이지"),
  images: bi("Images", "이미지"),
  seo: bi("Search & SEO", "검색 · SEO"),
  inquiries: bi("Inbox", "문의 관리"),
};
export const companyNames = {
  address: bi("Factory address in India", "인도 공장 주소"),
  phone: bi("Phone", "전화번호"),
  email: bi("Email", "이메일"),
  certifications: bi("Certifications", "인증"),
  koreaHistory: bi(
    "Korean headquarters (one year and event per line)",
    "한국 본사 연혁 (한 줄에 연도와 내용 입력)",
  ),
  indiaHistory: bi(
    "Indian subsidiary (one year and event per line)",
    "인도 법인 연혁 (한 줄에 연도와 내용 입력)",
  ),
  clientsNote: bi("Client list region and year", "고객사 지역·기준 연도"),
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
  services: ["services", "capabilities", "serviceTitle", "serviceIntro", "allServices"],
  products: ["planning", "planText"],
  projects: ["projects", "workTitle"],
  contact: ["contact", "contactTitle", "contactText", "submit", "thanks"],
};
const captions: Partial<Record<Key, Text>> = {
  home: bi("Home menu label", "홈 메뉴명"),
  about: bi("About menu label", "회사 소개 메뉴명"),
  services: bi("Services menu label", "서비스 메뉴명"),
  projects: bi("Projects menu label", "프로젝트 메뉴명"),
  contact: bi("Contact menu label", "문의 메뉴명"),
  process: bi("Process list label for screen readers", "진행 절차 목록 이름 (화면 낭독기용)"),
  processTitle: bi("Process heading", "진행 절차 제목"),
  aboutTitle: bi("About page title", "회사 소개 제목"),
  capabilities: bi("Label above the services heading", "서비스 제목 위 문구"),
  serviceTitle: bi("Services heading", "서비스 제목"),
  allServices: bi("Link to all services", "전체 서비스 링크 문구"),
  planning: bi("Equipment and tooling heading", "설비·치공구 제목"),
  workTitle: bi("Published projects heading", "프로젝트 실적 제목"),
  contactTitle: bi("Contact page title", "문의 페이지 제목"),
  submit: bi("Send inquiry button", "문의 전송 버튼"),
  headline: bi("Headline", "대표 문구"),
  intro: bi("Company introduction", "한 줄 회사 소개"),
  discuss: bi("Project inquiry button", "프로젝트 문의 버튼"),
  explore: bi("Services button", "서비스 보기 버튼"),
  aboutText: bi("Company profile", "회사 소개 본문"),
  serviceIntro: bi("Service overview", "서비스 소개"),
  planText: bi("Equipment introduction", "설비 소개"),
  contactText: bi("Contact page and inquiry banner", "문의 페이지와 하단 배너 안내 문구"),
  thanks: bi("Inquiry confirmation", "문의 접수 완료 문구"),
};
export function Field({
  label,
  value,
  change,
  multi = false,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  multi?: boolean;
}) {
  const props = {
    value,
    maxLength: 6000,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => change(e.target.value),
  };
  return (
    <label className={multi ? "wide" : ""}>
      {label}
      {multi ? <textarea rows={4} {...props} /> : <input {...props} />}
    </label>
  );
}
export function Preview({ file }: { file: string }) {
  return <Image src={"/uploads/" + file} unoptimized width="260" height="160" alt="" />;
}

export function Editor({
  data,
  set,
  section,
  lang,
  edit,
  images,
}: {
  data: Content;
  set: (c: Content) => void;
  section: Section;
  lang: Lang;
  edit: Lang;
  images: string[];
}) {
  const [selected, select] = useState("");
  const [page, choose] = useState<(typeof pages)[number]>("home");
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  function input(label: string, value: Text, update: (v: Text) => void, multi = false) {
    return (
      <Field
        label={label}
        value={value[edit]}
        change={(v) => update({ ...value, [edit]: v })}
        multi={multi}
      />
    );
  }
  function media(file: string, alt: Text, update: (file: string, alt: Text) => void) {
    return (
      <div className="wide">
        <label>
          {t("Image (upload files in the Images menu)", "이미지 선택 (업로드는 이미지 메뉴에서 가능)")}
          <select value={file} onChange={(e) => update(e.target.value, alt)}>
            <option value="">{t("No image", "선택 안 함")}</option>
            {images.map((f) => (
              <option value={f} key={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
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
    const seo = data.seo[page];
    return (
      <div className="panel fields">
        <label className="wide">
          {t("Page", "페이지")}
          <select value={page} onChange={(e) => choose(e.target.value as typeof page)}>
            {pages.map((p) => (
              <option key={p} value={p}>
                {labels[p][lang]}
              </option>
            ))}
          </select>
        </label>
        {input(
          t("Page title (Art FM is added automatically)", "검색 제목 (끝에 Art FM 자동 추가)"),
          seo.title,
          (v) => set({ ...data, seo: { ...data.seo, [page]: { ...seo, title: v } } }),
        )}
        {input(
          t("Description", "검색 설명"),
          seo.description,
          (v) => set({ ...data, seo: { ...data.seo, [page]: { ...seo, description: v } } }),
          true,
        )}
        <p className="wide">
          {t(
            "Each service page uses the service name as its search title and the summary as its description.",
            "서비스 상세 페이지에는 서비스명과 요약이 각각 검색 제목과 설명으로 표시됩니다.",
          )}
        </p>
      </div>
    );
  }
  function collection(key: "services" | "products" | "projects") {
    const list = data[key],
      row = list.find((i) => i.id === selected);
    const update = (entries: typeof list) => set({ ...data, [key]: entries });
    const patch = (changes: Partial<(typeof list)[number]>) =>
      update(list.map((i) => (i === row ? { ...i, ...changes } : i)));
    if (row)
      return (
        <div className="panel">
          <button className="plain" onClick={() => select("")}>
            <ArrowLeft size={16} />
            {t("Back to list", "목록으로")}
          </button>
          <p className="id">{row.id}</p>
          <div className="fields">
            <label className="wide check">
              <input
                type="checkbox"
                checked={row.visible}
                onChange={(e) => patch({ visible: e.target.checked })}
              />
              {key === "projects"
                ? t("Approved for publication", "공개 승인 완료")
                : t("Show on site", "사이트에 공개")}
            </label>
            {input(t("Title", "제목"), row.title, (v) => patch({ title: v }))}
            {input(t("Summary", "요약"), row.summary, (v) => patch({ summary: v }), true)}
            {input(t("Details", "상세 내용"), row.detail, (v) => patch({ detail: v }), true)}
            {media(row.image, row.alt, (image, alt) => patch({ image, alt }))}
          </div>
        </div>
      );
    return (
      <div className="panel">
        <div className="bar">
          <h2>
            {names[key][lang]} ({list.length})
          </h2>
          <button
            onClick={() => {
              const id = key.slice(0, -1) + "-" + crypto.randomUUID().slice(0, 8);
              update([...list, item(id)]);
              select(id);
            }}
          >
            <Plus size={16} />
            {t("Add", "추가")}
          </button>
        </div>
        <p>
          {key === "products"
            ? t(
                "The home page shows the first three public items in this list. The Projects page shows all public items.",
                "홈에는 공개 항목 중 처음 세 개가, 프로젝트 페이지에는 공개 항목 전체가 표시됩니다.",
              )
            : key === "services"
              ? t(
                  "Check that Art FM offers each service before publishing. The visibility setting applies to both languages.",
                  "실제로 제공하는 서비스만 공개하세요. 공개 설정은 한국어와 영어에 동시에 적용됩니다.",
                )
              : t(
                  "Publish only projects approved for public use. The section stays hidden until you publish at least one.",
                  "공개 승인을 받은 실적만 게시하세요. 게시한 실적이 없으면 해당 영역은 표시되지 않습니다.",
                )}
        </p>
        {list.map((i, n) => {
          const title = i.title[edit] || i.title[edit === "ko" ? "en" : "ko"] || i.id;
          function move(to: number) {
            const next = [...list];
            next.splice(n, 1);
            next.splice(to, 0, i);
            update(next);
          }
          return (
            <div className="list-row" key={i.id}>
              <button className="plain entry" onClick={() => select(i.id)}>
                {title}
                <ChevronRight size={16} />
              </button>
              <span className={i.visible ? "yes" : ""}>
                {i.visible ? t("Visible", "공개") : t("Hidden", "비공개")}
              </span>
              <div className="flex">
                <button
                  className="icon"
                  disabled={!n}
                  aria-label={t("Move up", "위로")}
                  onClick={() => move(n - 1)}
                >
                  <ArrowUp size={16} />
                </button>
                <button
                  className="icon"
                  disabled={n === list.length - 1}
                  aria-label={t("Move down", "아래로")}
                  onClick={() => move(n + 1)}
                >
                  <ArrowDown size={16} />
                </button>
                <button
                  className="icon"
                  aria-label={t("Remove", "삭제")}
                  onClick={() => {
                    if (
                      confirm(
                        t(
                          `Remove “${title}” from the draft? The public page will change when you publish.`,
                          `초안에서 ‘${title}’ 항목을 삭제할까요? 공개 페이지에는 게시한 뒤 반영됩니다.`,
                        ),
                      )
                    )
                      update(list.filter((r) => r !== i));
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <>
      {(section === "services" || section === "products" || section === "projects") && collection(section)}
      {!selected && fields[section] && (
        <div className="panel">
          <h2>{t("Page copy", "페이지 문구")}</h2>
          <div className="fields">
            {fields[section].map((k) => {
              const multi = labels[k].en.length > 45;
              const name =
                captions[k]?.[lang] ||
                (multi
                  ? labels[k.replace("Text", "") as Key][lang] + t(" · description", " · 설명")
                  : labels[k][lang]);
              return (
                <Field
                  key={k}
                  label={name}
                  multi={multi}
                  value={data.copy[k][edit]}
                  change={(v) =>
                    set({ ...data, copy: { ...data.copy, [k]: { ...data.copy[k], [edit]: v } } })
                  }
                />
              );
            })}
          </div>
        </div>
      )}
      {section === "about" && (
        <div className="panel">
          <h2>{t("Verified company information", "확인된 회사 정보")}</h2>
          <p>
            {t(
              "Leave any unverified information blank. Empty fields are hidden on the site.",
              "확인하지 못한 정보는 비워 두세요. 빈 항목은 사이트에 표시되지 않습니다.",
            )}
          </p>
          <div className="fields">
            {(Object.keys(companyNames) as (keyof typeof companyNames)[]).map((k) => (
              <Field
                key={k}
                label={companyNames[k][lang]}
                multi={k === "clients" || k === "koreaHistory" || k === "indiaHistory"}
                value={data.company[k][edit]}
                change={(v) =>
                  set({ ...data, company: { ...data.company, [k]: { ...data.company[k], [edit]: v } } })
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
                "Show a logo beside each matching client name. Clients without a logo appear by name only.",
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
                "Show the Chennai factory on Google Maps and link to its photos",
                "첸나이 공장 위치를 Google 지도에 표시하고 현장 사진 링크 제공",
              )}
            </label>
            <h3 className="wide">{t("Company photo", "회사 소개 사진")}</h3>
            {media(data.aboutImage, data.aboutAlt, (aboutImage, aboutAlt) =>
              set({ ...data, aboutImage, aboutAlt }),
            )}
            <h3 className="wide">{t("Factory photo", "공장 내부 사진")}</h3>
            {media(data.factoryImage, data.factoryAlt, (factoryImage, factoryAlt) =>
              set({ ...data, factoryImage, factoryAlt }),
            )}
          </div>
        </div>
      )}
    </>
  );
}
