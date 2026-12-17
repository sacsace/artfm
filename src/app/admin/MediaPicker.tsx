import Image from "next/image";
import { useId, useState } from "react";
import type { Lang } from "@/lib/content";
import { AdminModal } from "./AdminDialog";
import type { MediaOption } from "./mediaLibrary";

type Props = {
  lang: Lang;
  label: string;
  items: MediaOption[];
  value?: string;
  onChange: (file: string) => void;
  disabled?: boolean;
};

export function Thumbnail({ file }: { file: string }) {
  return (
    <Image
      className="media-thumb"
      src={`/uploads/${file}?thumbnail=1`}
      alt=""
      width={280}
      height={190}
      unoptimized
    />
  );
}

export function MediaPicker({ lang, label, items, value, onChange, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const [query, search] = useState("");
  const id = useId();
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  const selected = value && items.find((item) => item.file === value);
  const matches = open
    ? items.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()))
    : [];
  return (
    <div className="media-select">
      <span id={id}>{label}</span>
      <button
        type="button"
        className="media-trigger"
        aria-labelledby={id}
        aria-describedby={id + "-choice"}
        aria-haspopup="dialog"
        disabled={disabled}
        onClick={() => {
          search("");
          setOpen(true);
        }}
      >
        {selected && <Thumbnail file={selected.image} />}
        <span id={id + "-choice"}>
          {selected
            ? selected.name
            : value === undefined
              ? t("Choose a file", "파일 선택")
              : t("No image", "선택 안 함")}
        </span>
        <strong>{selected ? t("Change", "변경") : t("Browse", "불러오기")}</strong>
      </button>
      {open && (
        <AdminModal
          className="media-browser"
          titleId={id + "-title"}
          onClose={(choice) => {
            setOpen(false);
            if (choice && choice !== value) onChange(choice === "clear" ? "" : choice);
          }}
        >
          <div className="media-top">
            <h2 id={id + "-title"}>{label}</h2>
            <form method="dialog">
              <button>{t("Close", "닫기")}</button>
            </form>
          </div>
          <div className="media-search">
            <input
              type="search"
              aria-label={t("Search by name", "이름 검색")}
              placeholder={t("Search by name", "이름 검색")}
              value={query}
              onChange={(event) => search(event.target.value)}
            />
            <span role="status">
              {matches.length}
              {t(matches.length === 1 ? " file" : " files", "개")}
            </span>
          </div>
          <form method="dialog" className="media-grid" key={query}>
            {matches.map(({ file, image, name }) => (
              <button key={file} value={file} title={name} aria-current={file === value ? "true" : undefined}>
                <Thumbnail file={image} />
                {file.endsWith(".mp4") && <small>MP4</small>}
                <span>{name}</span>
              </button>
            ))}
            {!matches.length && <p>{t("No matching files.", "일치하는 파일이 없습니다.")}</p>}
          </form>
          {value && (
            <form method="dialog" className="media-clear">
              <button value="clear">{t("Remove selection", "선택 해제")}</button>
            </form>
          )}
        </AdminModal>
      )}
    </div>
  );
}
