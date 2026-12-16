import Image from "next/image";
import type { Lang } from "@/lib/content";

export function Brand({ lang }: { lang: Lang }) {
  return (
    <span className="brand">
      <span className="brand-symbol">
        <Image src="/art-fm.png" width={1919} height={2064} alt="" unoptimized priority />
      </span>
      {lang === "ko" ? "아트에프엠" : "ART FM"}
    </span>
  );
}
