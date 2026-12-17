import { bi, projectAssets, type Content, type Lang, type ProjectAsset, type Text } from "@/lib/content";

const profileNames: Record<string, Text> = {
  assembly: bi("Assembly area", "조립 현장"),
  "body-line": bi("Vehicle body trolley", "차체 이송 대차"),
  carrier: bi("Assembly carrier", "조립 캐리어"),
  chennai: bi("Factory exterior", "공장 외관"),
  controls: bi("Operator panel", "조작 화면"),
  conveyor: bi("Conveyor", "컨베이어"),
  "door-pad": bi("Door pads", "도어 패드"),
  fastening: bi("Fastening station", "체결 설비"),
  fixture: bi("Assembly fixture", "조립 고정구"),
  installation: bi("Installation", "설치 현장"),
  jig: bi("Assembly jig", "조립 지그"),
  "leak-test": bi("Leak tester", "누설 시험기"),
  locators: bi("Locating pins", "위치 결정 핀"),
  machining: bi("Machined parts", "가공 부품"),
  nutrunner: bi("Nutrunner", "너트러너"),
  oil: bi("Oil filling station", "오일 주입기"),
  pallet: bi("Engine pallet", "엔진 팔레트"),
  rail: bi("Assembly rail", "조립 레일"),
  storage: bi("Storage pallet", "보관 팔레트"),
  supply: bi("Material infeed", "자재 투입 장치"),
  trolley: bi("Parts trolley", "부품 대차"),
};

export type MediaOption = { file: string; image: string; name: string };

export function removalMessage(file: string, name: string, lang: Lang, versions: Content[]) {
  const t = (en: string, ko: string) => (lang === "ko" ? ko : en);
  const uses = new Map<string, string>();
  let gallery = false;
  let poster = false;
  const sections = {
    members: t("Team", "구성원"),
    services: t("Services", "서비스"),
    products: t("Equipment & tooling", "설비·치공구"),
    gallery: t("Gallery", "갤러리"),
    projects: t("Projects", "프로젝트 실적"),
  };
  for (const content of versions) {
    if (content.aboutImage === file) uses.set("about", t("Company photo", "회사 소개 사진"));
    if (content.factoryImage === file) uses.set("factory", t("Factory photo", "공장 내부 사진"));
    if (content.greeting.image === file) uses.set("greeting", t("CEO message", "대표 인사말"));
    for (const key of Object.keys(sections) as (keyof typeof sections)[]) {
      for (const row of content[key]) {
        const assets: ProjectAsset[] = key === "projects" ? projectAssets(row) : [row];
        const linked = assets.filter((asset) => asset.image === file || asset.video?.file === file);
        if (!linked.length) continue;
        gallery ||= key === "gallery";
        poster ||= linked.some((asset) => asset.video && asset.image === file);
        const title = row.title[lang] || row.title.ko || row.title.en || t("Untitled", "제목 없음");
        uses.set(key + "/" + row.id, sections[key] + " · " + title);
      }
    }
  }
  const message = [
    t(`“${name}” cannot be recovered after deletion.`, `‘${name}’ 파일은 삭제 후 복구할 수 없습니다.`),
  ];
  if (uses.size) {
    message.push(
      t(
        "It will be removed immediately from the following items.",
        "다음 항목에서 파일 연결이 즉시 해제됩니다.",
      ),
    );
    message.push([...uses.values()].join("\n"));
    if (gallery)
      message.push(
        t(
          "The affected gallery items will be hidden. Their titles and captions will be kept.",
          "해당 갤러리 항목은 비공개로 바뀌며 제목과 설명은 유지됩니다.",
        ),
      );
    if (poster)
      message.push(
        t(
          "Videos that use this thumbnail will no longer appear in the affected items. The original MP4 files will be kept.",
          "이 이미지를 미리보기로 쓰는 동영상은 해당 항목에서 더 이상 표시되지 않습니다. 동영상 원본은 유지됩니다.",
        ),
      );
  }
  return message.join("\n\n");
}

// Files keep their storage keys. Use these labels only inside the admin interface.
export function mediaLibrary(data: Content, images: string[], videos: string[], lang: Lang) {
  const names = new Map<string, string>();
  const posters = new Map<string, string>();
  function nameFile(file: string, title: Text, index = 0) {
    const name = title[lang].trim() || title.ko.trim() || title.en.trim();
    if (file && name && !names.has(file)) names.set(file, index ? `${name} ${index + 1}` : name);
  }
  for (const row of [...data.gallery, ...data.members, ...data.products, ...data.services]) {
    nameFile(row.image, row.title);
  }
  for (const row of data.gallery) {
    if (row.video) {
      nameFile(row.video.file, row.title);
      posters.set(row.video.file, row.image);
    }
  }
  for (const project of data.projects) {
    projectAssets(project).forEach(({ image, video }, index) => {
      nameFile(image, project.title, index);
      if (video) {
        nameFile(video.file, project.title, index);
        if (!posters.has(video.file)) posters.set(video.file, image);
      }
    });
  }
  nameFile(data.greeting.image, bi("CEO photo", "대표 사진"));
  nameFile(data.aboutImage, bi("Company photo", "회사 소개 사진"));
  nameFile(data.factoryImage, bi("Factory photo", "공장 내부 사진"));

  function options(files: string[], video: boolean): MediaOption[] {
    const kind = video ? bi("Video", "동영상") : bi("Photo", "사진");
    const uploads = files.filter((file) => !file.startsWith("profile-")).length;
    const seen = new Set<string>();
    return files.map((file, index) => {
      const profile = file.match(/^profile-(.+)\.jpg$/)?.[1];
      const label = profile ? profileNames[profile]?.[lang] : names.get(file);
      const number = profile ? index + 1 : uploads - index;
      const base = label || `${kind[lang]} ${String(number).padStart(3, "0")}`;
      let name = base;
      for (let n = 2; seen.has(name); n++) name = `${base} (${n})`;
      seen.add(name);
      return { file, name, image: video ? posters.get(file) || "" : file };
    });
  }
  return { images: options(images, false), videos: options(videos, true) };
}
