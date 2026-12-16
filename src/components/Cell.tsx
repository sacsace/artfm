"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Blueprint } from "./Blueprint";
import { duration, final, frame, stillTime } from "./cellGeometry";
import type { Lang } from "@/lib/content";

export function lowPower() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !!device.connection?.saveData ||
    (device.deviceMemory ?? 8) <= 2 ||
    (navigator.hardwareConcurrency || 8) <= 2
  );
}
function renderer(svg: SVGSVGElement) {
  // Keep DOM lookup and React reconciliation out of the frame loop.
  const nodes = new Map(Array.from(svg.querySelectorAll("[id]"), (n) => [n.id, n]));
  const set = (id: string, key: string, value: string | number) => {
    const el = nodes.get(id);
    if (el && el.getAttribute(key) !== String(value)) el.setAttribute(key, String(value));
  };
  return (t: number) => {
    const f = frame(t);
    for (const [key, transform] of Object.entries(f.transforms)) set("plan-" + key, "transform", transform);
    for (const [key, transform] of Object.entries(f.first)) set("plan-" + key, "transform", transform);
    for (const [key, transform] of Object.entries(f.second)) set("pack-" + key, "transform", transform);
    for (const [key, transform] of Object.entries(f.third)) set("transfer-" + key, "transform", transform);
    set("plan-load", "opacity", f.loaded);
    set("plan-dock", "fill", f.dock);
    set("plan-sensor", "fill", f.sensor);
    set("plan-ok", "opacity", f.ok);
    set("plan-monitor", "opacity", 1 - f.ok);
    set("plan-scan", "opacity", f.scan);
    set("plan-packed", "opacity", f.packed);
  };
}

export default function Cell({ lang }: { lang: Lang }) {
  const ko = lang === "ko";
  const ref = useRef<SVGSVGElement>(null);
  // Begin at the exact frame already visible in the server-rendered SVG.
  const time = useRef(stillTime);
  const [state, setState] = useState<"still" | "running" | "paused">("still");
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      time.current = stillTime;
      if (lowPower()) {
        renderer(ref.current!)(stillTime);
        setState("still");
      } else setState("running");
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (state !== "running") return;
    const svg = ref.current!;
    const draw = renderer(svg);
    let id = 0;
    let previous: number | undefined;
    const tick = (now: number) => {
      // Skip elapsed time from inactive tabs rather than jumping ahead on resume.
      if (previous !== undefined) time.current = (time.current + Math.min(80, now - previous)) % duration;
      previous = now;
      draw(time.current);
      id = requestAnimationFrame(tick);
    };
    // Avoid updating invisible SVGs as visitors browse the rest of the site.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(id);
      previous = undefined;
      if (entry.isIntersecting) id = requestAnimationFrame(tick);
    });
    observer.observe(svg);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(id);
    };
  }, [state]);
  const playing = state === "running";
  const playback = playing ? (ko ? "일시정지" : "Pause") : ko ? "계속 재생" : "Resume";
  return (
    <figure className="cell" data-state={state}>
      <div className="stage">
        <svg
          viewBox="-250 -35 1320 885"
          ref={ref}
          role="img"
          aria-label={
            ko
              ? "두 생산라인에서 로봇팔과 무인 운반차가 상자를 옮기고 카메라가 검사하는 과정"
              : "Robotic arms and mobile robots move boxes along two production lines for camera inspection and dispatch."
          }
        >
          <Blueprint pose={final} />
        </svg>
      </div>
      <figcaption>
        <div className="playback">
          {state !== "still" && (
            <button
              type="button"
              aria-label={playback}
              title={playback}
              onClick={() => setState(playing ? "paused" : "running")}
            >
              {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
            </button>
          )}
          <span>{ko ? "공장 자동화 개념도" : "Factory automation concept"}</span>
        </div>
      </figcaption>
    </figure>
  );
}
