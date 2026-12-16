"use client";
import { useEffect, useState } from "react";
import { ExternalLink, Menu, X, LogOut, RefreshCw } from "lucide-react";
import { bi, url, type Lang, type Dashboard, type Content, type Text } from "@/lib/content";
import { Brand } from "@/components/Brand";
import { Editor, names, companyNames, Preview, type Section } from "./Editor";

const messages: Record<string, Text> = {
  config: bi(
    "Set ADMIN_PASSWORD to at least 12 characters and ADMIN_SECRET to at least 32 characters. Use different values.",
    "서버에서 ADMIN_PASSWORD는 12자 이상, ADMIN_SECRET은 32자 이상으로 설정하세요. 두 값은 서로 달라야 합니다.",
  ),
  session: bi(
    "Session expired. Sign in again to continue editing.",
    "로그인 시간이 만료되었습니다. 다시 로그인해 편집을 계속하세요.",
  ),
  password: bi("Incorrect password.", "비밀번호가 올바르지 않습니다."),
  rate: bi("Too many requests. Try again later.", "요청이 많습니다. 잠시 후 다시 시도하세요."),
  storage: bi(
    "The request failed. Check your connection and server storage, then try again.",
    "요청을 처리하지 못했습니다. 네트워크 연결과 서버 저장소를 확인한 뒤 다시 시도하세요.",
  ),
  conflict: bi(
    "The draft has changed since you opened it. Copy your edits before reloading the page.",
    "편집하는 동안 초안이 변경되었습니다. 작업한 내용을 복사한 뒤 페이지를 새로고침하세요.",
  ),
  missing: bi(
    "Complete the required fields in Korean and English before publishing.",
    "게시하려면 한국어와 영어 필수 항목을 모두 입력하세요.",
  ),
  used: bi(
    "Remove this image from the draft and the live site before deleting it.",
    "초안과 게시본에서 이미지 연결을 모두 해제한 뒤 삭제하세요.",
  ),
  image: bi(
    "The selected image is unavailable. Choose another file.",
    "선택한 이미지를 찾을 수 없습니다. 다른 파일을 선택하세요.",
  ),
  format: bi("Use a JPEG, PNG or WebP up to 24 MP.", "2,400만 화소 이하 JPEG, PNG, WebP 파일을 선택하세요."),
  large: bi(
    "The file or draft is too large. Reduce its size and try again.",
    "이미지나 초안의 용량을 줄인 뒤 다시 시도하세요.",
  ),
  invalid: bi("Check the input and try again.", "입력 내용을 확인하고 다시 시도하세요."),
};
const mailLabels = {
  pending: bi("Pending", "발송 대기"),
  sent: bi("Sent", "발송 완료"),
  failed: bi("Send failed", "발송 실패"),
  unconfigured: bi("SMTP not configured", "SMTP 미설정"),
};
type Problem = { error: string; key?: string; action?: string };

async function call(action: string, input?: unknown) {
  const res = await fetch(
    "/api/admin/" + action,
    input === undefined
      ? { cache: "no-store" }
      : {
          method: "POST",
          ...(input instanceof File
            ? { body: input }
            : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) }),
        },
  );
  const result = await res.json();
  if (!res.ok) throw result;
  return result;
}
function same(a: Content, b: Content) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export default function Admin() {
  const [lang, language] = useState<Lang>("ko"),
    [edit, editing] = useState<Lang>("ko");
  const [screen, show] = useState<Section>("overview");
  const [open, toggle] = useState(false);
  const [busy, wait] = useState(true);
  const [locked, lock] = useState(false);
  const [problem, report] = useState<Problem | null>(null);
  const [dashboard, load] = useState<Dashboard>();
  const [draft, set] = useState<Content>();
  const [status, message] = useState<Text>();
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  const dirty = !!(draft && dashboard && !same(draft, dashboard.draft));
  const pending = !!(dashboard && !same(dashboard.draft, dashboard.published));
  useEffect(() => {
    let active = true;
    call("dashboard")
      .then((value: Dashboard) => {
        if (active) {
          load(value);
          set(value.draft);
        }
      })
      .catch((e) => {
        if (active) {
          lock(true);
          if (e.error !== "session") report(e);
        }
      })
      .finally(() => {
        if (active) wait(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function run(action: string, work: () => Promise<void>) {
    if (busy) return;
    wait(true);
    report(null);
    message(undefined);
    try {
      await work();
    } catch (err) {
      const p = err as Problem;
      if (p.error === "session") lock(true);
      report({ ...p, error: p.error || "storage", action });
    } finally {
      wait(false);
    }
  }
  const switcher = (
    <button type="button" className="plain" onClick={() => language(lang === "ko" ? "en" : "ko")}>
      {t("한국어", "English")}
    </button>
  );
  const warning = problem && (
    <div className="warning" role="alert">
      {problem.action === "save"
        ? t("Save failed. ", "저장 실패 · ")
        : problem.action === "publish"
          ? t("Publish failed. ", "게시 실패 · ")
          : ""}
      {(messages[problem.error] || messages.storage)[lang]} {problem.key}
    </div>
  );
  // Mount the password field only after the session check. Autofill tools
  // can otherwise modify the server-rendered input before hydration.
  if (locked || !dashboard || !draft) {
    if (!locked)
      return (
        <main className="admin login" aria-busy="true">
          <span role="status">{t("Checking session…", "로그인 확인 중…")}</span>
        </main>
      );
    return (
      <main className="admin login">
        <form
          className="panel"
          method="post"
          action="/api/admin/login"
          onSubmit={(e) => {
            e.preventDefault();
            const password = new FormData(e.currentTarget).get("password");
            run("login", async () => {
              await call("login", { password });
              const next: Dashboard = await call("dashboard");
              if (!dirty) {
                load(next);
                set(next.draft);
              }
              lock(false);
            });
          }}
        >
          <div className="bar">
            <Brand lang={lang} />
            {switcher}
          </div>
          <h1>{t("Admin sign in", "관리자 로그인")}</h1>
          {warning}
          <label>
            {t("Password", "비밀번호")}
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <button className="primary w-full" disabled={busy}>
            {busy ? t("Loading…", "확인 중…") : t("Sign in", "로그인")}
          </button>
        </form>
      </main>
    );
  }
  const db = dashboard;
  const go = (s: Section) => {
    show(s);
    toggle(false);
    window.scrollTo(0, 0);
  };
  const unhandled = db.inquiries.filter((i) => !i.handled).length;
  const failed = db.inquiries.filter((i) => i.mail === "failed").length;
  const missing = (Object.keys(companyNames) as (keyof typeof companyNames)[]).filter(
    (k) => !draft.company[k].en || !draft.company[k].ko,
  );
  const confirmLoss = () =>
    !dirty || confirm(t("Discard all unsaved changes?", "저장하지 않은 변경 사항을 모두 취소할까요?"));
  const publicPath =
    screen === "products"
      ? "/projects"
      : ["about", "services", "projects", "contact"].includes(screen)
        ? "/" + screen
        : "";
  const format = (date: string) => new Date(date).toLocaleString(lang === "ko" ? "ko-KR" : "en-US");
  const save = () =>
    run("save", async () => {
      const updated = await call("save", { revision: db.revision, content: draft });
      load({ ...db, ...updated, draft });
      message(bi("Draft saved", "초안 저장 완료"));
    });
  const publish = () =>
    run("publish", async () => {
      if (
        !confirm(
          t(
            "Publish all saved changes to the Korean and English pages?",
            "저장한 변경 사항을 한국어와 영어 페이지에 모두 게시할까요?",
          ),
        )
      )
        return;
      const updated = await call("publish", { revision: db.revision });
      load({ ...db, ...updated, published: db.draft });
      message(bi("Published", "게시 완료"));
    });
  const refresh = () =>
    run("refresh", async () => {
      const fresh: Dashboard = await call("dashboard");
      load({ ...db, inquiries: fresh.inquiries, images: fresh.images });
    });
  return (
    <div
      className="admin workspace"
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <aside className={open ? "expanded" : ""}>
        <div className="bar">
          <Brand lang={lang} />
          <button
            className="nav-toggle"
            aria-expanded={open}
            aria-label={t("Menu", "메뉴")}
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav>
          {(Object.keys(names) as Section[]).map((s) => (
            <button key={s} aria-current={screen === s ? "page" : undefined} onClick={() => go(s)}>
              {names[s][lang]}
              {s === "inquiries" && unhandled > 0 && <b>{unhandled}</b>}
            </button>
          ))}
          <div className="bar">
            {switcher}
            <button
              className="plain"
              disabled={busy}
              onClick={() => {
                if (confirmLoss())
                  run("logout", async () => {
                    await call("logout", {});
                    load(undefined);
                    set(undefined);
                    lock(true);
                    show("overview");
                  });
              }}
            >
              <LogOut size={16} />
              {t("Sign out", "로그아웃")}
            </button>
          </div>
        </nav>
      </aside>
      <main>
        <header>
          <div className="bar">
            <h1>{names[screen][lang]}</h1>
            <a href={url(edit, publicPath)} target="_blank" rel="noopener noreferrer">
              {t("Live page", "공개 페이지")}
              <ExternalLink size={15} />
            </a>
          </div>
          <div className="bar">
            <label className="edit">
              {t("Content language", "편집 언어")}
              <select value={edit} onChange={(e) => editing(e.target.value as Lang)}>
                <option value="en">EN</option>
                <option value="ko">KO</option>
              </select>
            </label>
            <span role="status" className={dirty ? "changed" : ""}>
              {busy
                ? t("Working…", "처리 중…")
                : dirty
                  ? t("Unsaved changes", "저장하지 않은 변경 사항")
                  : status?.[lang] ||
                    (pending
                      ? t("Unpublished draft", "게시 전 초안")
                      : t("Matches live site", "게시본과 동일"))}
            </span>
            <div className="controls">
              <button
                disabled={!dirty || busy}
                onClick={() => {
                  if (confirmLoss()) {
                    set(db.draft);
                    report(null);
                    message(undefined);
                  }
                }}
              >
                {t("Discard", "변경 취소")}
              </button>
              <button disabled={!dirty || busy} onClick={save}>
                {t("Save draft", "초안 저장")}
              </button>
              <button className="primary" disabled={dirty || busy || !pending} onClick={publish}>
                {t("Publish", "게시")}
              </button>
            </div>
          </div>
          {warning}
        </header>
        {db.volumeWarning && (
          <div role="alert" className="warning">
            {t(
              "The Railway volume is missing or mounted at a different path. Data may be lost on redeployment. Mount the volume at /data before saving changes.",
              "Railway 볼륨이 없거나 연결 경로가 다릅니다. 재배포하면 데이터가 사라질 수 있으니 저장하기 전에 볼륨을 /data에 연결하세요.",
            )}
          </div>
        )}
        {screen === "overview" ? (
          <>
            <div className="stats">
              {(
                [
                  ["inquiries", t("Open inquiries", "미처리 문의"), unhandled],
                  ["inquiries", t("Failed notifications", "알림 메일 발송 실패"), failed],
                  ["about", t("Missing company details", "미입력 회사 정보"), missing.length],
                ] as const
              ).map(([s, title, n]) => (
                <button key={title} onClick={() => go(s)}>
                  {title}
                  <strong>{n}</strong>
                </button>
              ))}
            </div>
            <div className="panel">
              <h2>{t("Publication", "게시 현황")}</h2>
              <p>
                {db.publishedAt ? format(db.publishedAt) : t("Initial content", "초기 콘텐츠")} ·{" "}
                {pending
                  ? t("Draft changes awaiting publication", "아직 게시하지 않은 변경 사항이 있습니다.")
                  : t("The saved draft matches the live site.", "저장한 초안과 게시본이 같습니다.")}
              </p>
              <p>
                {t(
                  "Check which services Art FM offers and verify company details before publishing.",
                  "각 서비스의 제공 여부와 회사 정보를 확인한 뒤 게시하세요.",
                )}
              </p>
              <button onClick={() => go("services")}>{names.services[lang]}</button>
              {missing.length > 0 && (
                <p>
                  {t("Missing in Korean or English", "한국어 또는 영어로 입력하지 않은 항목")} ·{" "}
                  {missing.map((k) => companyNames[k][lang]).join(", ")}
                </p>
              )}
            </div>
            <div className="panel">
              <h2>{t("Operations", "운영 상태")}</h2>
              <p>SMTP · {db.smtp ? t("Configured", "설정됨") : t("Not configured", "미설정")}</p>
              <p>
                {t("Search indexing", "검색 색인")} ·{" "}
                {db.indexing ? t("Enabled", "허용") : t("Disabled", "차단")}
              </p>
              <p>
                {t("Storage", "저장소")} ·{" "}
                {db.volumeWarning
                  ? t("Check volume", "볼륨 확인 필요")
                  : t("JSON and uploads", "JSON 및 업로드")}
              </p>
            </div>
          </>
        ) : screen === "inquiries" ? (
          <div className="panel">
            <div className="bar">
              <b>
                {t(
                  `${db.inquiries.length} ${db.inquiries.length === 1 ? "inquiry" : "inquiries"}`,
                  `문의 ${db.inquiries.length}건`,
                )}
              </b>
              <button disabled={busy} onClick={refresh}>
                <RefreshCw size={16} />
                {t("Refresh", "새로고침")}
              </button>
            </div>
            {!db.inquiries.length && <p>{t("No inquiries yet.", "접수된 문의가 없습니다.")}</p>}
            {db.inquiries.map((i) => (
              <article key={i.id}>
                <div className="bar">
                  <strong>
                    {i.company} · {i.name}
                  </strong>
                  <span className={i.mail === "sent" ? "yes" : "changed"}>
                    {t("Email notification", "알림 메일")} · <span>{mailLabels[i.mail][lang]}</span>
                  </span>
                </div>
                <p>
                  {format(i.created)} · {i.lang.toUpperCase()} · {i.email} {i.phone}
                </p>
                <p className="whitespace-pre-wrap">{i.overview}</p>
                <label className="check">
                  <input
                    type="checkbox"
                    disabled={busy}
                    checked={i.handled}
                    onChange={() =>
                      run("handle", async () => {
                        await call("handle", { id: i.id, handled: !i.handled });
                        load({
                          ...db,
                          inquiries: db.inquiries.map((row) =>
                            row === i ? { ...i, handled: !i.handled } : row,
                          ),
                        });
                      })
                    }
                  />
                  {t("Handled", "처리 완료")}
                </label>
              </article>
            ))}
          </div>
        ) : screen === "images" ? (
          <div className="panel">
            <label>
              {t("Upload a JPEG, PNG or WebP file up to 5 MB", "이미지 업로드 (JPEG, PNG, WebP · 최대 5MB)")}
              <input
                type="file"
                disabled={busy}
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file)
                    run("upload", async () => {
                      const result = await call("upload", file);
                      load({ ...db, images: [result.file, ...db.images] });
                      message(bi("Uploaded", "업로드 완료"));
                    });
                }}
              />
            </label>
            <p>
              {t(
                "Select uploaded images in Company, Services, Equipment & tooling or Projects. Visitors can see images only after you publish the associated content.",
                "회사 소개, 서비스, 설비·치공구, 프로젝트 실적 메뉴에서 이미지를 선택하세요. 해당 항목을 공개로 설정하고 게시하면 사이트에 표시됩니다.",
              )}
            </p>
            <div className="gallery">
              {db.images.map((file) => (
                <div key={file}>
                  <Preview file={file} />
                  <small>{file}</small>
                  {file.startsWith("profile-") ? (
                    <small>{t("Company profile · original", "회사소개서 원본")}</small>
                  ) : (
                    <button
                      disabled={busy || dirty}
                      onClick={() => {
                        if (confirm(t(`Permanently delete “${file}”?`, `‘${file}’ 파일을 영구 삭제할까요?`)))
                          run("remove", async () => {
                            await call("remove", { file, revision: db.revision });
                            load({ ...db, images: db.images.filter((f) => f !== file) });
                          });
                      }}
                    >
                      {t("Delete", "삭제")}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Editor
            key={screen}
            section={screen}
            data={draft}
            set={(v) => {
              set(v);
              message(undefined);
            }}
            lang={lang}
            edit={edit}
            images={db.images}
          />
        )}
      </main>
    </div>
  );
}
