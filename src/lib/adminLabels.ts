import { bi, labels, type Key, type Text } from "./content";

const captions: Partial<Record<Key, Text>> = {
  greetingTitle: bi("CEO message heading", "대표 인사말 제목"),
  home: bi("Home menu label", "홈 메뉴명"),
  about: bi("About menu label", "회사 소개 메뉴명"),
  services: bi("Services menu label", "서비스 메뉴명"),
  projects: bi("Projects menu label", "프로젝트 메뉴명"),
  contact: bi("Contact menu label", "문의 메뉴명"),
  process: bi("Process list label for screen readers", "진행 절차 목록 이름 (화면 낭독기용)"),
  processTitle: bi("Process heading", "진행 절차 제목"),
  aboutTitle: bi("About page title", "회사 소개 제목"),
  gallery: bi("Gallery menu label and title", "갤러리 메뉴명 및 제목"),
  teamTitle: bi("Team heading", "구성원 제목"),
  capabilities: bi("Label above the services heading", "서비스 제목 위 문구"),
  serviceTitle: bi("Services heading", "서비스 제목"),
  allServices: bi("Link to all services", "전체 서비스 링크 문구"),
  planning: bi("Equipment and tooling heading", "설비·치공구 제목"),
  workTitle: bi("Published projects heading", "프로젝트 실적 제목"),
  projectIntro: bi("Introduction for published projects", "공개한 프로젝트가 있을 때 표시할 소개 문구"),
  contactTitle: bi("Contact page title", "문의 페이지 제목"),
  submit: bi("Send inquiry button", "문의 보내기 버튼"),
  headline: bi("Headline", "대표 문구"),
  intro: bi("Company introduction", "한 줄 회사 소개"),
  discuss: bi("Project inquiry button", "프로젝트 문의 버튼"),
  explore: bi("Services button", "서비스 보기 버튼"),
  aboutText: bi("Company profile", "회사 소개 본문"),
  serviceIntro: bi("Service overview", "서비스 소개"),
  planText: bi("Equipment overview text", "설비 소개"),
  contactText: bi("Introduction on the contact page and inquiry banner", "문의 페이지와 하단 배너 안내 문구"),
  thanks: bi("Inquiry confirmation", "문의 접수 완료 문구"),
};

export function copyCaption(key: Key): Text {
  if (captions[key]) return captions[key];
  if (!key.endsWith("Text")) return labels[key];
  const step = labels[key.slice(0, -4) as Key];
  return bi(step.en + " · description", step.ko + " · 설명");
}
