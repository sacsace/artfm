"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Globe2, Menu, X, Check } from "lucide-react";
import { url, type Lang, type Text, type Page } from "@/lib/content";
import { Brand } from "./Brand";
import { lowPower } from "./Cell";

export function Header({
  lang,
  page,
  path,
  links,
  contact,
}: {
  lang: Lang;
  page: Page;
  path: string;
  links: [Page, string][];
  contact: string;
}) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const ko = lang === "ko";
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    const desktop = matchMedia("(min-width: 961px)");
    const close = () => setOpen(false);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    desktop.addEventListener("change", close);
    header.current?.querySelector<HTMLElement>("nav a")?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      desktop.removeEventListener("change", close);
    };
  }, [open]);
  return (
    <header
      ref={header}
      className={page === "home" ? "mast mast-home" : "mast"}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          menu.current?.focus();
        }
      }}
    >
      <div className="wrap flex items-center justify-between">
        <Link href={url(lang)} onClick={() => setOpen(false)} aria-label={ko ? "Art FM 홈" : "Art FM home"}>
          <Brand lang={lang} />
        </Link>
        <nav id="nav" className={open ? "opened" : ""} aria-label={ko ? "주 메뉴" : "Main menu"}>
          {[...links, ["contact", contact] as const].map(([key, title], index) => (
            <Link
              key={key}
              onClick={() => setOpen(false)}
              href={url(lang, key === "home" ? "" : "/" + key)}
              aria-current={page === key ? "page" : undefined}
            >
              <span className="nav-index" aria-hidden="true">
                0{index + 1}
              </span>
              {title} <ChevronRight aria-hidden="true" size={17} strokeWidth={1.55} />
            </Link>
          ))}
        </nav>
        <div className="tools flex items-center">
          <div className="langs flex items-center">
            <Globe2 size={15} strokeWidth={1.6} aria-hidden="true" />
            {(["ko", "en"] as const).map((l) => (
              <Link
                lang={l}
                key={l}
                onClick={() => setOpen(false)}
                aria-current={l === lang ? "true" : undefined}
                href={url(l, path)}
                scroll={false}
                aria-label={l === "en" ? "English" : "한국어"}
              >
                {l === "ko" ? "한국어" : "EN"}
              </Link>
            ))}
          </div>
          <button
            ref={menu}
            className="hamburger"
            aria-label={open ? (ko ? "메뉴 닫기" : "Close menu") : ko ? "메뉴" : "Menu"}
            aria-controls="nav"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X strokeWidth={1.6} /> : <Menu strokeWidth={1.6} />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function Reveal({ children, className = "cards" }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (lowPower() || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (items) =>
        items.forEach((item) => {
          if (item.isIntersecting) {
            item.target.classList.add("enter");
            observer.unobserve(item.target);
          }
        }),
      { threshold: 0.08 },
    );
    Array.from(root.current!.children).forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}

export function Form({ lang, submit, thanks }: { lang: Lang; submit: Text; thanks: Text }) {
  const ko = lang === "ko";
  const [state, set] = useState<"ready" | "saving" | "success" | "failed" | "invalid" | "rate">("ready");
  const [invalid, mark] = useState<string[]>([]);
  const fields = [
    ["name", ko ? "이름" : "Name", "name", ko ? "이름을 입력해 주세요." : "Enter your name."],
    [
      "company",
      ko ? "회사명" : "Company name",
      "organization",
      ko ? "회사명을 입력해 주세요." : "Enter your company name.",
    ],
    [
      "email",
      ko ? "이메일" : "Email",
      "email",
      ko ? "회신받을 이메일 주소를 정확히 입력해 주세요." : "Enter a valid email address so we can reply.",
    ],
    [
      "phone",
      ko ? "전화번호 (선택)" : "Phone (optional)",
      "tel",
      ko ? "전화번호는 숫자로 입력하거나 비워 두세요." : "Enter a phone number or leave this field blank.",
    ],
    [
      "overview",
      ko ? "프로젝트 개요" : "Project overview",
      "off",
      ko ? "자동화하려는 작업을 간단히 설명해 주세요." : "Describe the task you want to automate.",
    ],
  ];
  if (state === "success")
    return (
      <div className="success" role="status">
        <Check size={28} />
        {thanks[lang]}
      </div>
    );
  return (
    <form
      className="inquiry"
      method="post"
      action="/api/inquiries"
      onInvalid={(e) => {
        const field = e.target;
        if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
        field.setCustomValidity(fields.find(([name]) => name === field.name)?.[3] ?? "");
      }}
      onInput={(e) => {
        const field = e.target;
        if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
        field.setCustomValidity("");
        if (invalid.includes(field.name)) mark(invalid.filter((name) => name !== field.name));
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (state === "saving") return;
        const form = e.currentTarget;
        mark([]);
        set("saving");
        try {
          const res = await fetch("/api/inquiries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), lang }),
          });
          if (res.status === 422) {
            const data = await res.json();
            mark(data.fields);
            set("invalid");
            (form.elements.namedItem(data.fields[0]) as HTMLElement)?.focus();
          } else if (res.status === 429) set("rate");
          else set(res.ok ? "success" : "failed");
        } catch {
          set("failed");
        }
      }}
    >
      {fields.map(([name, title, auto, errorText]) => (
        <label key={name}>
          {title}
          {name !== "phone" && <span> *</span>}
          {name === "overview" ? (
            <>
              <small id="overview-hint" className="hint">
                {ko
                  ? "현재 작업 방식과 개선하고 싶은 점을 알려 주세요."
                  : "Tell us how you do the work now and what you want to change."}
              </small>
              <textarea
                aria-describedby="overview-hint"
                required
                name={name}
                rows={5}
                maxLength={5000}
                aria-invalid={invalid.includes(name)}
                placeholder={
                  ko
                    ? "조립 후 작업자가 볼트 누락을 눈으로 확인합니다. 이 검사를 자동화하고 싶습니다."
                    : "Our operators visually check each assembly for missing bolts. We’d like to automate this check."
                }
              />
            </>
          ) : (
            <input
              name={name}
              required={name !== "phone"}
              type={name === "email" ? "email" : name === "phone" ? "tel" : "text"}
              autoComplete={auto}
              maxLength={name === "phone" ? 40 : name === "email" ? 254 : 120}
              aria-invalid={invalid.includes(name)}
            />
          )}
          {invalid.includes(name) && <small role="alert">{errorText}</small>}
        </label>
      ))}
      <button disabled={state === "saving"} className="btn primary">
        {state === "saving" ? (ko ? "문의 접수 중…" : "Sending inquiry…") : submit[lang]}
        <ArrowRight size={18} />
      </button>
      {state === "failed" && (
        <p role="alert">
          {ko
            ? "문의 접수를 확인할 수 없습니다. 연결 상태를 확인한 뒤 다시 시도해 주세요."
            : "We couldn’t confirm receipt of your inquiry. Check your connection and try again."}
        </p>
      )}
      {state === "rate" && (
        <p role="alert">
          {ko
            ? "문의 요청이 많습니다. 잠시 후 다시 시도해 주세요."
            : "Too many inquiries in a short time. Please try again in a few minutes."}
        </p>
      )}
    </form>
  );
}
