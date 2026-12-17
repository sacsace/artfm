import { useEffect, useState } from "react";
import { bi, type Lang, type Text } from "@/lib/content";
import type { Report, Source } from "@/lib/traffic";

const sources: Record<Source, Text> = {
  direct: bi("Direct or unknown", "직접 방문 또는 경로 미상"),
  google: bi("Google", "구글"),
  naver: bi("Naver", "네이버"),
  search: bi("Other search engines", "기타 검색 엔진"),
  social: bi("Social media", "소셜 미디어"),
  ads: bi("Ads", "광고"),
  email: bi("Email", "이메일"),
  referral: bi("Other websites", "외부 사이트"),
};
const periods = {
  today: bi("Today", "오늘"),
  week: bi("Last 7 days", "최근 7일"),
  month: bi("Last 30 days", "최근 30일"),
  total: bi("All time", "누적"),
};
type Period = keyof typeof periods;

export function Traffic({ lang }: { lang: Lang }) {
  const [report, setReport] = useState<Report>();
  const [period, select] = useState<Period>("week");
  const [refresh, reload] = useState(0);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  const format = new Intl.NumberFormat(t("en-IN", "ko-KR"));
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/traffic", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const data: Report = await response.json();
        if (!controller.signal.aborted) {
          setReport(data);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [refresh]);

  const current = report?.[period];
  const rows = Object.entries(current?.sources ?? {}).sort((a, b) => b[1] - a[1]);
  return (
    <section className="traffic" aria-busy={status === "loading"}>
      <div className="bar">
        <h2>{t("Site visits", "방문 현황")}</h2>
        <span>{t("India Standard Time", "인도 시간 기준")}</span>
        <button
          type="button"
          className="plain"
          disabled={status === "loading"}
          onClick={() => {
            setStatus("loading");
            reload((v) => v + 1);
          }}
        >
          {status === "loading" ? t("Loading…", "조회 중…") : t("Refresh", "새로고침")}
        </button>
      </div>
      {status === "error" && (
        <p role="alert">{t("Could not load visit statistics.", "방문 통계를 불러오지 못했습니다.")}</p>
      )}
      {report && current && (
        <>
          <div className="traffic-periods" role="group" aria-label={t("Reporting period", "집계 기간")}>
            {(Object.keys(periods) as Period[]).map((key) => (
              <button type="button" key={key} aria-pressed={key === period} onClick={() => select(key)}>
                <span>{periods[key][lang]}</span>
                <strong>
                  {format.format(report[key].visits)}
                  <small>{t(report[key].visits === 1 ? " visit" : " visits", "회 방문")}</small>
                </strong>
                <span>
                  {t("Page views", "페이지 조회수")} {format.format(report[key].views)}
                </span>
              </button>
            ))}
          </div>
          <div className="traffic-breakdown" aria-live="polite">
            <h3>{t("Traffic sources", "유입 경로")}</h3>
            {rows.length === 0 ? (
              <p>{t("No visits recorded for this period.", "이 기간에 집계된 내역이 없습니다.")}</p>
            ) : (
              <dl>
                {rows.map(([key, count]) => (
                  <div key={key}>
                    <dt>{sources[key as Source][lang]}</dt>
                    <dd>
                      <span aria-hidden="true">
                        <i style={{ width: (count / current.visits) * 100 + "%" }} />
                      </span>
                      {format.format(count)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <p>
            {report.since && t(`Since ${report.since} · `, `${report.since}부터 집계 · `)}
            {t(
              "After 30 minutes without a page view, the next page view counts as a new visit. Visits by signed-in administrators are excluded.",
              "30분 동안 페이지를 조회하지 않으면 다음 접속을 새 방문으로 집계합니다. 관리자로 로그인한 동안의 방문은 제외합니다.",
            )}
          </p>
        </>
      )}
    </section>
  );
}
