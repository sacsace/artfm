import { MapPin, Images, ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/content";

// Use Maps' public place and owner gallery pages, not temporary image delivery links.
const place = "https://maps.app.goo.gl/knte9JDEnBgaFE2u7";
const photos =
  "https://www.google.com/maps/place/ART+FM+AUTOTECH+INDIA+PVT+LTD/@13.0627606,80.1123746,3a,75y,90t/data=!3m8!1e2!3m6!1sCIHM0ogKEICAgIDm7fes0gE!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FALf8eb6d9Ok2nPLU4-bMJk434z6ofDMYnFLAh5AFsryqSTShkLyD5yHzSdak9la3wmPUZRMdasyVW5DurEuhSb6ylS0ir6tK2533gQkdAo4DeVXC_TAbD-Ek2o5urmHSHGoVw75YH-Fnfg%3Dw203-h114-k-no!7i4032!8i2268!4m9!3m8!1s0x3a5261a6607a2f2d:0xbea0734c67845a38!8m2!3d13.0627003!4d80.1123705!10e5!14m1!1BCgIgARICEAE!16s%2Fg%2F11h18k9bfl";

export function MapLinks({ lang }: { lang: Lang }) {
  const ko = lang === "ko";
  return (
    <div className="map-links">
      <a href={place} target="_blank" rel="noopener noreferrer">
        <MapPin size={16} aria-hidden />
        {ko ? "Google 지도에서 열기" : "Open in Google Maps"}
        <ArrowUpRight size={14} aria-hidden />
      </a>
      <a href={photos} target="_blank" rel="noopener noreferrer">
        <Images size={16} aria-hidden />
        {ko ? "공장 사진 보기" : "View factory photos"}
        <ArrowUpRight size={14} aria-hidden />
      </a>
    </div>
  );
}

export function FactoryMap({ lang }: { lang: Lang }) {
  const src = `https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7172.114855358531!2d80.10730617692215!3d13.062760599999999!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5261a6607a2f2d%3A0xbea0734c67845a38!2sART%20FM%20AUTOTECH%20INDIA%20PVT%20LTD!5e1!3m2!1s${lang}!2sin!4v1797357113939!5m2!1s${lang}!2sin`;
  return (
    <iframe
      className="factory-map"
      title={lang === "ko" ? "아트에프엠 첸나이 공장 위치" : "Art FM factory in Chennai"}
      src={src}
      loading="lazy"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
