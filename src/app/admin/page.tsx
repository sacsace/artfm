"use client";
import { useEffect, useState } from "react";
import { bi, type Lang, type Dashboard, type Content, type Text } from "@/lib/content";
import { minPasswordLength, minSessionKeyLength } from "@/lib/adminPolicy";
import { fillLanguages } from "@/lib/bilingual";
import { withoutItem, type Collection } from "@/lib/collections";
import { withoutFile } from "@/lib/media";
import { Brand } from "@/components/Brand";
import { Editor, names, Preview, type Section, type UploadItem } from "./Editor";
import { Overview } from "./Overview";
import { ConfirmButton, UnsavedChangesGuard } from "./AdminDialog";
import { videoPoster } from "./videoPoster";
import { mediaLibrary, removalMessage } from "./mediaLibrary";

const messages: Record<string, Text> = {
  config: bi(
    `Set ADMIN_PASSWORD to at least ${minPasswordLength} characters and ADMIN_SECRET to at least ${minSessionKeyLength} characters. Use different values.`,
    `서버에서 ADMIN_PASSWORD는 ${minPasswordLength}자 이상, ADMIN_SECRET은 ${minSessionKeyLength}자 이상으로 설정하세요. 두 값은 서로 달라야 합니다.`,
  ),
  session: bi(
    "Your session has expired. Sign in again to continue editing.",
    "로그인 세션이 만료되었습니다. 계속 편집하려면 다시 로그인하세요.",
  ),
  password: bi("Incorrect password.", "비밀번호가 올바르지 않습니다."),
  rate: bi("Too many requests. Try again later.", "요청이 많습니다. 잠시 후 다시 시도하세요."),
  storage: bi(
    "We couldn’t complete the request. Check your network connection and server storage, then try again.",
    "요청을 처리하지 못했습니다. 네트워크 연결과 서버 저장소를 확인한 뒤 다시 시도하세요.",
  ),
  conflict: bi(
    "The content has changed since you opened it. Copy your edits before reloading the page.",
    "편집 중에 다른 변경 사항이 저장되었습니다. 작성한 내용을 따로 복사한 뒤 새로고침하세요.",
  ),
  item_changed: bi(
    "This item changed in another session. Review the updated item before deleting it.",
    "다른 곳에서 이 항목을 수정했습니다. 최신 내용을 확인한 뒤 다시 삭제하세요.",
  ),
  item_missing: bi("This item no longer exists.", "이미 삭제된 항목입니다."),
  missing: bi("Complete the required field below.", "아래 필수 항목을 확인하세요."),
  used: bi(
    "Check where this file is used and confirm deletion.",
    "이 파일을 사용하는 항목을 확인한 뒤 삭제를 진행하세요.",
  ),
  file_busy: bi(
    "The file is in use. Close any preview or video player using it, then try again.",
    "현재 사용 중인 파일입니다. 미리보기나 동영상 재생 창을 닫고 다시 시도하세요.",
  ),
  file_access: bi(
    "The server cannot delete this file. Check the file and folder permissions.",
    "서버에 파일을 삭제할 권한이 없습니다. 파일과 폴더의 권한을 확인하세요.",
  ),
  file_missing: bi(
    "The file is missing from storage. Save any edits before reloading the page.",
    "저장소에 파일이 없습니다. 편집 중인 내용을 저장한 뒤 페이지를 새로고침하세요.",
  ),
  image: bi(
    "The selected image is unavailable. Choose another file.",
    "선택한 이미지를 찾을 수 없습니다. 다른 파일을 선택하세요.",
  ),
  format: bi(
    "Choose a JPEG, PNG or WebP image of up to 24 megapixels.",
    "2,400만 화소 이하의 JPEG, PNG 또는 WebP 이미지를 선택하세요.",
  ),
  video: bi(
    "Choose an H.264 MP4 file no larger than 20 MB. Make sure the video plays correctly.",
    "H.264로 인코딩한 20MB 이하의 MP4 파일을 선택하세요. 동영상이 정상적으로 재생되는지도 확인하세요.",
  ),
  large: bi(
    "The file or content is too large. Reduce its size and try again.",
    "파일이나 입력 내용의 용량을 줄인 뒤 다시 시도하세요.",
  ),
  invalid: bi("Check your entries and try again.", "입력 내용을 확인하고 다시 시도하세요."),
};
const mailLabels = {
  pending: bi("Pending", "발송 대기"),
  sent: bi("Sent", "발송 완료"),
  failed: bi("Delivery failed", "발송 실패"),
  unconfigured: bi("SMTP not configured", "SMTP 미설정"),
};
type Problem = { error: string; field?: Text; action?: string; upload?: Text };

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
  const [lang, setLang] = useState<Lang>("ko");
  const [screen, show] = useState<Section>("overview");
  const [open, toggle] = useState(false);
  const [busy, wait] = useState(true);
  const [uploadProgress, progress] = useState("");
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
          load((current) => current ?? value);
          set((current) => current ?? value.draft);
        }
      })
      .catch((e) => {
        if (active) {
          lock(true);
          if (e.error !== "session") report(e);
        }
      })
      .finally(() => {
        if (!active) return;
        try {
          if (localStorage.getItem("artfm.admin.language") === "en") setLang("en");
        } catch {
          // Storage may be disabled in the browser.
        }
        wait(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function changeLanguage(next: Lang) {
    if (busy || next === lang) return;
    if (dirty && draft && dashboard) set(fillLanguages(draft, dashboard.published));
    setLang(next);
    try {
      localStorage.setItem("artfm.admin.language", next);
    } catch {
      // The current tab can still switch languages.
    }
  }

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
    <button
      type="button"
      className="plain"
      disabled={busy}
      onClick={() => changeLanguage(lang === "ko" ? "en" : "ko")}
    >
      {t("한국어", "English")}
    </button>
  );
  const warning = problem && (
    <div className="warning" role="alert">
      {problem.action === "save"
        ? t("Save failed. ", "저장 실패 · ")
        : problem.action === "upload"
          ? t("Upload failed. ", "업로드 실패 · ")
          : problem.action === "remove"
            ? t("Deletion failed. ", "삭제 실패 · ")
            : ""}
      {(messages[problem.error] || messages.storage)[lang]}
      {problem.field && <div>{problem.field[lang]}</div>}
      {problem.upload && <div>{problem.upload[lang]}</div>}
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
        {dirty && <UnsavedChangesGuard lang={lang} />}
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
          <h1>{t("Admin sign-in", "관리자 로그인")}</h1>
          {warning}
          <label>
            {t("Password", "비밀번호")}
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              minLength={minPasswordLength}
              required
            />
          </label>
          <button className="primary w-full" disabled={busy}>
            {busy ? t("Signing in…", "확인 중…") : t("Sign in", "로그인")}
          </button>
        </form>
      </main>
    );
  }
  const db = dashboard;
  const library = mediaLibrary(draft, db.images, db.videos, lang);
  const go = (s: Section) => {
    show(s);
    toggle(false);
    window.scrollTo(0, 0);
  };
  const unhandled = db.inquiries.filter((i) => !i.handled).length;
  const publishedMembers = db.published.members.filter((member) => member.visible).length;
  const returnToListOnSave = screen === "members" || screen === "projects";
  const editingContent = screen !== "overview" && screen !== "inquiries" && screen !== "images";
  const showActions = editingContent || dirty || pending;
  const upload = (files: File[], attach?: (entries: UploadItem[]) => void, allowVideos = false) =>
    run("upload", async () => {
      const added: UploadItem[] = [];
      const clips: string[] = [];
      try {
        for (const file of files) {
          progress(`${added.length + 1} / ${files.length}`);
          if (file.type === "video/mp4") {
            if (!allowVideos) throw { error: "format" };
            const { poster, duration } = await videoPoster(file);
            const video = await call("upload", file);
            clips.push(video.file);
            const image = await call("upload", poster);
            added.push({ image: image.file, video: { file: video.file, duration } });
          } else {
            const image = await call("upload", file);
            added.push({ image: image.file });
          }
        }
        message(bi("Uploaded", "업로드 완료"));
      } catch (err) {
        const failed = files[added.length];
        const count = `${added.length} / ${files.length}`;
        throw {
          ...(err as Problem),
          upload: bi(
            `Uploaded ${count}. Upload stopped at “${failed.name}”.`,
            `${count}개 업로드 완료. ‘${failed.name}’ 파일을 업로드하는 중에 작업이 중단되었습니다.`,
          ),
        };
      } finally {
        progress("");
        if (added.length || clips.length) {
          load({
            ...db,
            images: [...added.map((i) => i.image).reverse(), ...db.images],
            videos: [...clips.reverse(), ...db.videos],
          });
          if (added.length) attach?.(added);
        }
      }
    });
  const format = (date: string) => new Date(date).toLocaleString(lang === "ko" ? "ko-KR" : "en-US");
  const save = () =>
    run("save", async () => {
      const content = fillLanguages(draft, db.published);
      const updated = await call("save", { revision: db.revision, content });
      set(content);
      load({ ...db, ...updated, draft: content, published: content });
      message(bi("Saved and published", "저장 및 게시 완료"));
      if (returnToListOnSave) window.scrollTo({ top: 0, behavior: "instant" });
    });
  const deleteItem = (section: Collection, id: string) =>
    run("remove", async () => {
      const find = (content: Content) => content[section].find((row) => row.id === id);
      const remove = (revision: number) => call("delete-item", { section, id, revision });
      let base = db;
      let working = draft;
      // An entry added since the last save only exists in this editor.
      if (find(db.draft)) {
        let result;
        try {
          result = await remove(db.revision);
        } catch (err) {
          // Retry once after an unrelated publication, never over local edits or a changed target.
          if ((err as Problem).error !== "conflict" || dirty) throw err;
          const fresh: Dashboard = await call("dashboard");
          const target = (state: Dashboard) => JSON.stringify([find(state.draft), find(state.published)]);
          if (target(db) !== target(fresh)) {
            load(fresh);
            set(fresh.draft);
            throw { error: find(fresh.draft) ? "item_changed" : "item_missing" };
          }
          base = fresh;
          working = fresh.draft;
          result = await remove(fresh.revision);
        }
        load({
          ...base,
          ...result,
          draft: withoutItem(base.draft, section, id),
          published: withoutItem(base.published, section, id),
        });
      }
      set(withoutItem(working, section, id));
      message(bi("Item deleted", "항목 삭제 완료"));
    });
  const refresh = () =>
    run("refresh", async () => {
      const fresh: Dashboard = await call("dashboard");
      load({ ...db, inquiries: fresh.inquiries, images: fresh.images, videos: fresh.videos });
    });
  function editorStatus() {
    if (uploadProgress) return t("Uploading ", "업로드 중 ") + uploadProgress;
    if (busy) return t("Working…", "처리 중…");
    if (dirty && status)
      return t(
        `${status.en} · Other changes are unsaved.`,
        `${status.ko} · 다른 변경 사항은 저장되지 않았습니다.`,
      );
    if (dirty)
      return t(
        "Unsaved changes · New text is copied to both languages. Later edits apply only to this language.",
        "미저장 · 처음 입력한 문구는 두 언어에 그대로 복사됩니다. 이후에는 선택한 언어의 문구만 바뀝니다.",
      );
    if (status) return status[lang];
    if (pending)
      return t(
        "Unpublished changes · Save to publish immediately",
        "아직 게시하지 않은 변경 사항이 있습니다. 저장하면 바로 게시됩니다.",
      );
    return t("Matches published version", "게시본과 동일");
  }
  return (
    <div
      className="admin workspace"
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      {dirty && <UnsavedChangesGuard lang={lang} />}
      <aside className={open ? "expanded" : ""}>
        <div className="bar">
          <Brand lang={lang} />
          <button className="nav-toggle" aria-expanded={open} onClick={() => toggle(!open)}>
            {open ? t("Close", "닫기") : t("Menu", "메뉴")}
          </button>
        </div>
        <nav aria-label={t("Admin menu", "관리자 메뉴")}>
          {(Object.keys(names) as Section[]).map((s) => (
            <button
              key={s}
              aria-current={screen === s ? "page" : undefined}
              className={s === "images" ? "menu-break" : undefined}
              onClick={() => go(s)}
            >
              {names[s][lang]}
              {s === "inquiries" && unhandled > 0 && <b>{unhandled}</b>}
            </button>
          ))}
          <div className="bar">
            {switcher}
            <ConfirmButton
              className="plain"
              disabled={busy}
              confirm={dirty}
              title={t("Sign out without saving?", "저장하지 않고 로그아웃할까요?")}
              message={t("You’ll lose all unsaved changes.", "저장하지 않은 변경 사항이 모두 사라집니다.")}
              cancel={t("Keep editing", "계속 편집")}
              action={t("Sign out", "로그아웃")}
              onConfirm={() => {
                run("logout", async () => {
                  await call("logout", {});
                  load(undefined);
                  set(undefined);
                  lock(true);
                  show("overview");
                });
              }}
            >
              {t("Sign out", "로그아웃")}
            </ConfirmButton>
          </div>
        </nav>
      </aside>
      <main>
        <header>
          <div className="bar page-heading">
            <h1>{names[screen][lang]}</h1>
            <div
              className="language-choice"
              role="radiogroup"
              aria-label={t("Admin and content language", "관리자 화면 및 편집 언어")}
            >
              {(["ko", "en"] as const).map((code) => (
                <label key={code} lang={code}>
                  <input
                    type="radio"
                    name="content-language"
                    value={code}
                    checked={lang === code}
                    disabled={busy}
                    onChange={() => changeLanguage(code)}
                  />
                  <span>{code === "ko" ? "한국어" : "English"}</span>
                </label>
              ))}
            </div>
          </div>
          {(showActions || busy || status) && (
            <div className="bar edit-bar">
              <span role="status" className={dirty ? "changed" : pending || busy ? "pending" : "yes"}>
                {editorStatus()}
              </span>
              {showActions && (
                <div className="controls">
                  <ConfirmButton
                    disabled={!dirty || busy}
                    title={t("Discard changes?", "변경 사항을 취소할까요?")}
                    message={t(
                      "All sections will return to the last saved version. Unsaved edits cannot be recovered.",
                      "모든 메뉴의 내용이 마지막으로 저장한 상태로 돌아갑니다. 저장하지 않은 변경 사항은 복구할 수 없습니다.",
                    )}
                    cancel={t("Keep editing", "계속 편집")}
                    action={t("Discard changes", "변경 사항 취소")}
                    onConfirm={() => {
                      set(db.draft);
                      report(null);
                      message(undefined);
                    }}
                  >
                    {t("Discard", "변경 취소")}
                  </ConfirmButton>
                  <button className="primary" disabled={(!dirty && !pending) || busy} onClick={save}>
                    {t("Save & publish", "저장 및 게시")}
                  </button>
                </div>
              )}
            </div>
          )}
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
          <Overview
            db={db}
            company={draft.company}
            lang={lang}
            unhandled={unhandled}
            synced={!dirty && !pending}
            go={go}
          />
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
                  if (file) upload([file]);
                }}
              />
            </label>
            <p>
              {t(
                "Upload videos in Projects or Gallery. Visitors can only access files used in published content.",
                "동영상은 ‘프로젝트 실적’이나 ‘갤러리’에서 업로드하세요. 방문자는 공개된 항목에 연결된 파일만 볼 수 있습니다.",
              )}
            </p>
            <div className="gallery">
              {[...library.videos, ...library.images].map(({ file, name, image }) => (
                <div key={file}>
                  <Preview file={file} poster={image} />
                  <strong title={name}>{name}</strong>
                  {file.startsWith("profile-") ? (
                    <small>{t("Company profile · original", "회사소개서 원본")}</small>
                  ) : (
                    <ConfirmButton
                      destructive
                      disabled={busy}
                      title={t("Permanently delete this file?", "파일을 영구 삭제할까요?")}
                      message={() => removalMessage(file, name, lang, [db.published, db.draft, draft])}
                      cancel={t("Cancel", "취소")}
                      action={t("Delete permanently", "영구 삭제")}
                      onConfirm={() => {
                        run("remove", async () => {
                          const { revision, publishedAt } = await call("remove", {
                            file,
                            revision: db.revision,
                            detach: true,
                          });
                          const key = file.endsWith(".mp4") ? "videos" : "images";
                          load({
                            ...db,
                            revision,
                            publishedAt,
                            published: withoutFile(db.published, file),
                            draft: withoutFile(db.draft, file),
                            [key]: db[key].filter((f) => f !== file),
                          });
                          set(withoutFile(draft, file));
                          message(bi("File deleted", "파일 삭제 완료"));
                        });
                      }}
                    >
                      {t("Delete", "삭제")}
                    </ConfirmButton>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <fieldset disabled={busy}>
            <Editor
              // A failed save keeps the same revision and the current editor open.
              key={returnToListOnSave ? `${screen}-${db.revision}` : screen}
              section={screen}
              data={draft}
              set={(v) => {
                set(v);
                if (problem?.error === "missing") report(null);
                message(undefined);
              }}
              lang={lang}
              images={library.images}
              upload={upload}
              deleteItem={deleteItem}
            >
              {screen === "about" && (
                <div className="panel bar">
                  <div>
                    <h2>{names.members[lang]}</h2>
                    {publishedMembers
                      ? t(
                          `Published profiles on the About page · ${publishedMembers}`,
                          `회사 소개에 구성원 ${publishedMembers}명이 표시됩니다.`,
                        )
                      : t(
                          "The team section appears on the About page when you publish the first profile.",
                          "구성원을 한 명 이상 공개하면 회사 소개에 구성원 목록이 표시됩니다.",
                        )}
                  </div>
                  <button type="button" onClick={() => go("members")}>
                    {t("Manage team", "구성원 관리")}
                  </button>
                </div>
              )}
            </Editor>
          </fieldset>
        )}
      </main>
    </div>
  );
}
