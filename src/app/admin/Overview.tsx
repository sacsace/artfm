import type { Content, Dashboard, Lang } from "@/lib/content";
import { collections } from "@/lib/collections";
import { companyNames, names, type Section } from "./Editor";
import { Traffic } from "./Traffic";

type Props = {
  db: Dashboard;
  company: Content["company"];
  lang: Lang;
  unhandled: number;
  synced: boolean;
  go: (section: Section) => void;
};

export function Overview({ db, company, lang, unhandled, synced, go }: Props) {
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  const failed = db.inquiries.filter((i) => i.mail === "failed").length;
  const missing = (Object.keys(companyNames) as (keyof typeof companyNames)[]).filter(
    (key) => !company[key].en.trim() && !company[key].ko.trim(),
  );
  const stats = [
    ["inquiries", t("Pending inquiries", "미처리 문의"), unhandled, false],
    ["inquiries", t("Failed email notifications", "알림 메일 발송 실패"), failed, failed > 0],
    ["about", t("Missing company details", "입력하지 않은 회사 정보"), missing.length, false],
  ] as const;

  return (
    <div className="overview">
      <Traffic lang={lang} />
      <section className="publication">
        <div className="bar">
          <h2 id="publication-title">{t("Publishing status", "게시 현황")}</h2>
          {synced && <span>{t("Matches published version", "게시본과 동일")}</span>}
        </div>
        <table aria-labelledby="publication-title">
          <thead>
            <tr>
              <th scope="col">{t("Section", "항목")}</th>
              <th scope="col">{t("Visible", "공개")}</th>
              <th scope="col">{t("Hidden", "비공개")}</th>
              <th scope="col">{t("Total", "전체")}</th>
            </tr>
          </thead>
          <tbody>
            {collections.map((key) => {
              const rows = db.published[key];
              const visible = rows.filter((entry) => entry.visible).length;
              return (
                <tr key={key}>
                  <th scope="row">
                    <button
                      onClick={() => go(key)}
                      aria-label={t(`Manage ${names[key].en}`, `${names[key].ko} 관리`)}
                    >
                      {names[key][lang]}
                    </button>
                  </th>
                  <td>{visible}</td>
                  <td>{rows.length - visible}</td>
                  <td>{rows.length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p>
          {db.publishedAt ? (
            <>
              {t("Last published", "최근 게시")}{" "}
              <time dateTime={db.publishedAt}>
                {new Date(db.publishedAt).toLocaleString(lang === "ko" ? "ko-KR" : "en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </time>
            </>
          ) : (
            t("Initial content", "초기 콘텐츠")
          )}
        </p>
      </section>
      <section className="stats">
        <h2>{t("Items to review", "확인할 항목")}</h2>
        {stats.map(([section, title, count, alert]) => (
          <button key={title} onClick={() => go(section)}>
            <span>{title}</span>
            <strong className={alert ? "changed" : undefined}>
              {count}
              {lang === "ko" && (section === "about" ? "개" : "건")}
            </strong>
          </button>
        ))}
        {missing.length > 0 && (
          <p>
            {t("Missing fields", "미입력 항목")} · {missing.map((key) => companyNames[key][lang]).join(", ")}
          </p>
        )}
      </section>
      <section className="operations">
        <h2>{t("System status", "운영 상태")}</h2>
        <dl>
          <div>
            <dt>{t("Email (SMTP)", "메일 발송 (SMTP)")}</dt>
            <dd className={db.smtp ? "yes" : "pending"}>
              {db.smtp ? t("Configured", "설정됨") : t("Not configured", "미설정")}
            </dd>
          </div>
          <div>
            <dt>{t("Search indexing", "검색 색인")}</dt>
            <dd>{db.indexing ? t("Enabled", "허용") : t("Disabled", "차단")}</dd>
          </div>
          <div>
            <dt>{t("Storage", "저장소")}</dt>
            <dd className={db.volumeWarning ? "changed" : undefined}>
              {db.volumeWarning
                ? t("Check volume", "볼륨 확인 필요")
                : t("JSON and uploaded files", "JSON 및 업로드 파일")}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
