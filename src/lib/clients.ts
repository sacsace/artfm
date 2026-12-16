import type { Content } from "./content";

// Widths include the transparent margins of the supplied artwork.
const marks = [
  ["현대자동차", "Hyundai", "hyundai-motor-company", 174],
  ["현대모비스", "Hyundai Mobis", "hyundai-mobis", 286],
  ["현대위아", "Hyundai WIA", "hyundai-wia", 265],
  ["르노닛산", "Renault Nissan", "renault-nissan", 108],
  ["기아", "Kia", "kia", 305],
  ["현대엔지니어링", "Hyundai Engineering", "hyundai-engineering", 282],
  ["두산", "Doosan", "doosan", 113],
  ["현대트랜시스", "Hyundai Transys", "hyundai-transys", 248],
  ["광진", "Kwangjin", "kwangjin", 106],
  ["현대종합금속", "Hyundai Welding", "hyundai-welding", 112],
] as const;

export function clientList(value: string) {
  const names = value
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return [...new Set(names)].map((name) => {
    const mark = marks.find(([ko, en]) => name === ko || name.toLowerCase() === en.toLowerCase());
    return { name, logo: mark && { file: `client-${mark[2]}.png`, width: mark[3] } };
  });
}

export function publishedLogo(content: Content, file: string) {
  return (
    content.showClientLogos &&
    Object.values(content.company.clients).some((names) =>
      clientList(names).some(({ logo }) => logo?.file === file),
    )
  );
}
