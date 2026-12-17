import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Lang } from "@/lib/content";

type DialogProps = {
  title: string;
  message: string;
  action: string;
  cancel?: string;
  destructive?: boolean;
  onClose: (accepted: boolean) => void;
};

export function AdminModal({
  titleId,
  descriptionId,
  className = "",
  children,
  onClose,
}: {
  titleId: string;
  descriptionId?: string;
  className?: string;
  children: ReactNode;
  onClose: (value: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      className={`admin-dialog ${className}`}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onKeyDown={(event) => {
        if (event.key === "Escape") event.stopPropagation();
      }}
      onClose={(event) => onClose(event.currentTarget.returnValue)}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {children}
    </dialog>,
    document.body,
  );
}

export function AdminDialog({ title, message, action, cancel, destructive, onClose }: DialogProps) {
  const id = useId();
  return (
    <AdminModal titleId={id} descriptionId={id + "-message"} onClose={(value) => onClose(value === "accept")}>
      <form method="dialog">
        <div className="dialog-copy">
          <h2 id={id}>{title}</h2>
          <p id={id + "-message"}>{message}</p>
        </div>
        <div className="dialog-actions">
          {cancel && <button value="cancel">{cancel}</button>}
          <button className={destructive ? "destructive" : "primary"} value="accept">
            {action}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}

type ConfirmProps = Omit<DialogProps, "onClose" | "message"> & {
  message: string | (() => string);
  children: ReactNode;
  onConfirm: () => void;
  disabled?: boolean;
  className?: string;
  confirm?: boolean;
};

export function ConfirmButton({
  children,
  message,
  onConfirm,
  disabled,
  className,
  confirm = true,
  ...dialog
}: ConfirmProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={className}
        disabled={disabled}
        aria-haspopup={confirm ? "dialog" : undefined}
        onClick={() => (confirm ? setOpen(true) : onConfirm())}
      >
        {children}
      </button>
      {open && (
        <AdminDialog
          {...dialog}
          message={typeof message === "function" ? message() : message}
          onClose={(accepted) => {
            setOpen(false);
            if (accepted) onConfirm();
          }}
        />
      )}
    </>
  );
}

// Mounted only while there are unsaved changes. Browser-owned actions (e.g.
// closing the tab) still need beforeunload. Never add entries to the history.
export function UnsavedChangesGuard({ lang }: { lang: Lang }) {
  const [pending, setPending] = useState<"back" | "reload" | null>(null);
  const confirmed = useRef(false);
  useEffect(() => {
    function warn(event: BeforeUnloadEvent) {
      if (confirmed.current) {
        confirmed.current = false;
        return;
      }
      event.preventDefault();
      event.returnValue = true;
    }
    function onShortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.shiftKey) return;
      const reload =
        !event.altKey &&
        ((!event.ctrlKey && !event.metaKey && event.key === "F5") ||
          ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "r"));
      const back =
        !event.ctrlKey &&
        ((event.altKey && event.key === "ArrowLeft") || (event.metaKey && event.key === "["));
      const navigation = (window as Window & { navigation?: { canGoBack: boolean } }).navigation;
      if (!reload && !(back && navigation?.canGoBack)) return;
      if (!event.cancelable) return;
      event.preventDefault();
      if (!event.repeat && !document.querySelector("dialog[open]")) setPending(reload ? "reload" : "back");
    }
    function resetConfirmation() {
      confirmed.current = false;
    }
    window.addEventListener("beforeunload", warn);
    window.addEventListener("keydown", onShortcut);
    window.addEventListener("popstate", resetConfirmation);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("keydown", onShortcut);
      window.removeEventListener("popstate", resetConfirmation);
    };
  }, []);

  if (!pending) return null;
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  const reload = pending === "reload";
  return (
    <AdminDialog
      title={
        reload
          ? t("Reload without saving?", "저장하지 않고 새로고침할까요?")
          : t("Leave without saving?", "저장하지 않고 나갈까요?")
      }
      message={t(
        "You’ll lose unsaved changes in all sections.",
        "모든 메뉴에서 저장하지 않은 변경 사항이 사라집니다.",
      )}
      cancel={t("Keep editing", "계속 편집")}
      action={reload ? t("Reload", "새로고침") : t("Leave", "나가기")}
      onClose={(accepted) => {
        setPending(null);
        if (!accepted) return;
        confirmed.current = true;
        if (reload) window.location.reload();
        else window.history.back();
      }}
    />
  );
}
