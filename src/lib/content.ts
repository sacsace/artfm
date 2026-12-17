export type Lang = "en" | "ko";
export type Text = Record<Lang, string>;
export const bi = (en = "", ko = ""): Text => ({ en, ko });
export const url = (lang: Lang, path = "") => (lang === "en" ? "/en" : "") + path || "/";
export const pages = ["home", "about", "services", "projects", "gallery", "contact"] as const;
export type Page = (typeof pages)[number];

export const labels = {
  home: bi("Home", "홈"),
  about: bi("About", "회사 소개"),
  services: bi("Services", "서비스"),
  projects: bi("Projects", "프로젝트"),
  gallery: bi("Gallery", "갤러리"),
  greetingTitle: bi("A Message from the CEO", "대표 인사말"),
  teamTitle: bi("Our Team", "구성원"),
  contact: bi("Contact Us", "문의하기"),
  headline: bi("Factory Automation Engineering", "공장 자동화 엔지니어링"),
  intro: bi(
    "Based in Chennai, Art FM India designs and builds equipment to automate the handling, assembly and inspection of automotive parts.",
    "아트에프엠 인도 법인은 첸나이에서 자동차 부품의 이송·조립·검사를 자동화하는 설비를 설계하고 제작합니다.",
  ),
  discuss: bi("Discuss Your Project", "프로젝트 문의"),
  explore: bi("Explore Our Services", "서비스 보기"),
  capabilities: bi("Engineering", "기술 분야"),
  serviceTitle: bi("Automation Services", "자동화 서비스"),
  serviceIntro: bi(
    "Our Chennai team integrates parts feeders, fastening tools and inspection equipment on engine, transmission and vehicle body assembly lines.",
    "첸나이 기술진은 엔진·변속기·차체 조립라인에 맞춰 부품 공급기와 체결 공구, 검사 설비를 연동합니다.",
  ),
  allServices: bi("View all services", "전체 서비스 보기"),
  process: bi("Project stages", "프로젝트 진행 단계"),
  processTitle: bi("How We Work", "프로젝트 진행 절차"),
  assess: bi("Site assessment & requirements", "현장·요구사항 파악"),
  assessText: bi(
    "We trace the flow of parts along your line to identify delays. Together, we review site constraints and agree on what to improve.",
    "부품의 이동 경로와 작업이 지연되는 구간을 살핍니다. 현장 담당자와 함께 설치 조건을 확인하고 개선 목표를 정합니다.",
  ),
  design: bi("Design", "설계"),
  designText: bi(
    "We plan the equipment layout and the route each part takes, then specify the signals the machines exchange.",
    "설비 배치와 부품 이송 경로를 정하고 장비끼리 주고받을 제어 신호를 설계합니다.",
  ),
  build: bi("Fabrication & integration", "제작·통합"),
  buildText: bi(
    "We build and connect the machines, then test the full operating sequence.",
    "설비를 제작하고 각 장치를 연결한 뒤 정해진 순서대로 작동하는지 시험합니다.",
  ),
  install: bi("Installation & commissioning", "설치·시운전"),
  installText: bi(
    "We install the equipment on site and run trials with your production parts.",
    "현장에 설비를 설치하고 실제 생산 부품으로 시운전합니다.",
  ),
  support: bi("Handover & support", "인수·지원"),
  supportText: bi(
    "We verify that the equipment meets your acceptance criteria and review operating procedures with your team.",
    "설비가 인수 기준을 충족하는지 확인하고 현장 담당자와 함께 운전 절차를 점검합니다.",
  ),
  aboutTitle: bi("About Art FM India", "아트에프엠 인도 법인 소개"),
  aboutText: bi(
    "ART FM AUTOTECH INDIA PVT. LTD. was established in Chennai, Tamil Nadu, on 21 November 2008. At our Chennai factory, we design and build special-purpose machines, conveyors, jigs and pallets for automotive assembly lines.\n\nOur engineers trace the path of each part through your plant and plan how to integrate new equipment with your existing machines. After installation, we run trials on site with your production parts. Our parent company, Art FM, is based in Siheung, South Korea.",
    "아트에프엠 인도 법인(ART FM AUTOTECH INDIA PVT. LTD.)은 2008년 11월 21일 인도 타밀나두주 첸나이에 설립됐습니다. 첸나이 공장에서는 자동차 조립라인에 쓰이는 전용기와 컨베이어, 지그, 팔레트를 설계하고 제작합니다.\n\n기술진은 고객사 공장에서 부품의 이동 경로를 살펴보고 새 설비를 기존 장비와 어떻게 연동할지 정합니다. 설치를 마치면 현장에서 실제 생산 부품으로 시운전합니다. 한국 본사는 경기도 시흥시에 있습니다.",
  ),
  workTitle: bi("Selected Projects", "주요 프로젝트"),
  projectIntro: bi(
    "For each project, we describe the conditions on site, the equipment used and the work our team carried out.",
    "각 프로젝트의 현장 여건과 적용 설비, 아트에프엠 인도 법인이 맡은 작업을 소개합니다.",
  ),
  planning: bi("Equipment & Tooling", "설비·치공구"),
  planText: bi(
    "On an engine assembly line, pallets hold engines in position while nutrunners tighten the bolts. Leak testers check the engines after assembly.",
    "엔진 조립라인에서는 팔레트가 엔진을 고정하고 너트러너가 볼트를 조입니다. 조립을 마친 엔진은 누설 시험기로 검사합니다.",
  ),
  contactTitle: bi("Discuss Your Project", "프로젝트 문의"),
  contactText: bi(
    "Tell our Chennai team what you’d like to automate and how you do it today.",
    "자동화하려는 공정과 현재 작업 방식을 첸나이 기술진에게 알려 주세요.",
  ),
  submit: bi("Send Inquiry", "문의 보내기"),
  thanks: bi("Thank you. We’ve received your project inquiry.", "프로젝트 문의를 접수했습니다. 감사합니다."),
};
export type Key = keyof typeof labels;
export const storyLabels = {
  products: {
    title: bi("Equipment name", "설비·치공구명"),
    summary: bi("Equipment overview", "설비·치공구 개요"),
    detail: bi("Equipment details", "설비·치공구 설명"),
  },
  projects: {
    title: bi("Project name", "프로젝트명"),
    summary: bi("Project overview", "프로젝트 개요"),
    detail: bi("Project details", "프로젝트 내용"),
  },
};
export const steps = ["assess", "design", "build", "install", "support"] as const;
const chennai = "Plot No. 99, Kuppusamy Nagar, Seeneerkuppam, Poonamallee, Chennai, Tamil Nadu, India";
export const company = {
  address: bi(chennai, chennai),
  phone: bi("+91 97907 13039", "+91 97907 13039"),
  email: bi("artfmindia@gmail.com", "artfmindia@gmail.com"),
  certifications: bi(),
  koreaHistory: bi(
    "1993 Art System founded\n2005 Incorporated as Art FM\n2006 Headquarters moved to Siheung, Gyeonggi Province\n2007 In-house research institute registered\n2010 Cylinder head leak testers supplied\n2013 Factory at headquarters expanded\n2014 Headquarters relocated within the Sihwa Industrial Complex\n2015 Servo press supplied for a transmission assembly line",
    "1993 아트시스템 창업\n2005 주식회사 아트에프엠으로 법인 전환\n2006 경기도 시흥시로 본사 이전\n2007 기업부설연구소 등록\n2010 실린더 헤드 누설 시험기 납품\n2013 본사 공장 증축\n2014 시화공단 내 본사 이전\n2015 변속기 조립라인용 서보 프레스 납품",
  ),
  indiaHistory: bi(
    "2008 Established Art FM India in Chennai\n2011 Began working with Hyundai WIA\n2012 Began working with Renault Nissan\n2019 Began working with Kia\n2020 Began working with Doosan\n2021 Began working with Hyundai Transys\n2024 Began working with Kwangjin\n2025 Began working with Hyundai Welding",
    "2008 첸나이에 인도 법인 설립\n2011 현대위아와 거래 시작\n2012 르노닛산과 거래 시작\n2019 기아와 거래 시작\n2020 두산과 거래 시작\n2021 현대트랜시스와 거래 시작\n2024 광진과 거래 시작\n2025 현대종합금속과 거래 시작",
  ),
  clientsNote: bi("Art FM India · As of 2025", "인도 법인 · 2025년 기준"),
  clients: bi(
    "Hyundai, Hyundai Mobis, Hyundai WIA, Renault Nissan, Kia, Hyundai Engineering, Doosan, Hyundai Transys, Kwangjin, Hyundai Welding",
    "현대자동차, 현대모비스, 현대위아, 르노닛산, 기아, 현대엔지니어링, 두산, 현대트랜시스, 광진, 현대종합금속",
  ),
};
export type Seo = { title: Text; description: Text };
export const siteName = "Art FM India";
export function searchText(base: Seo, lang: Lang, entry?: Item) {
  const meta = entry ? entry.seo : base;
  const title = meta?.title[lang].trim() || entry?.title[lang].trim() || "";
  const description = meta?.description[lang].trim() || entry?.summary[lang].trim() || "";
  return {
    title: [title.replace(/\s+/g, " "), siteName].filter(Boolean).join(" | "),
    description: description.replace(/\s+/g, " "),
  };
}
function seo(koTitle: string, koDescription: string, enTitle: string, enDescription: string): Seo {
  return { title: bi(enTitle, koTitle), description: bi(enDescription, koDescription) };
}
export type Item = {
  id: string;
  title: Text;
  summary: Text;
  detail: Text;
  image: string;
  alt: Text;
  visible: boolean;
  seo?: Seo;
};
export type GalleryItem = Item & { video?: { file: string; duration: number } };
export type ProjectAsset = Pick<GalleryItem, "image" | "alt" | "video">;
export type Project = Item & ProjectAsset & { attachments?: ProjectAsset[] };

// The first asset stays in the original cover fields so old projects and list views still work.
export function projectAssets({ image, alt, video, attachments = [] }: Project): ProjectAsset[] {
  return image ? [{ image, alt, video }, ...attachments] : [];
}
export const item = (id: string, title = bi(), summary = bi(), detail = bi()): Item => ({
  id,
  title,
  summary,
  detail,
  image: "",
  alt: bi(),
  visible: false,
});
const services: Item[] = [
  {
    ...item(
      "production-line",
      bi("Production Line Automation", "생산라인 자동화"),
      bi(
        "Conveyors and carriers deliver parts to each assembly station.",
        "컨베이어와 캐리어로 각 조립 작업대에 부품을 공급합니다.",
      ),
      bi(
        "On an engine assembly line, a lift moves parts between a feeder and a workstation at different heights. Where the line branches, a diverter directs each pallet to the right station. Pallet dimensions and the space needed for parts to queue between stations determine the conveyor’s width and length.",
        "엔진 조립라인에서 부품 공급기와 작업대의 높이가 다르면 리프트로 부품을 옮깁니다. 라인이 갈라지는 곳에서는 분기 장치가 팔레트를 지정된 작업대로 보냅니다. 팔레트 규격과 공정 사이에 부품이 대기할 공간을 고려해 컨베이어의 폭과 길이를 정합니다.",
      ),
    ),
    seo: seo(
      "생산라인 자동화 · 엔진 조립용 컨베이어와 리프트",
      "엔진 조립라인의 작업대 높이와 팔레트 규격에 맞춰 컨베이어와 리프트를 설계합니다. 라인이 갈라지는 지점에는 분기 장치를 배치해 부품을 지정된 작업대로 보냅니다.",
      "Conveyors and Lifts for Engine Assembly Lines",
      "We design conveyors and lifts to suit pallet sizes and workstation heights on engine assembly lines. Diverters route each pallet to the right station.",
    ),
    image: "profile-carrier.jpg",
    alt: bi(
      "Carrier delivering an engine and front suspension on a vehicle assembly line",
      "자동차 조립라인에서 엔진과 전륜 서스펜션을 이송하는 캐리어",
    ),
    visible: true,
  },
  {
    ...item(
      "material-infeed-outfeed",
      bi("Material Infeed & Outfeed Systems", "자재 투입 및 산출 시스템"),
      bi(
        "Conveyors feed materials into a machine in sequence and carry processed parts to the next station.",
        "컨베이어로 자재를 설비에 순서대로 투입하고 작업이 끝난 부품을 다음 공정으로 보냅니다.",
      ),
      bi(
        "The size of the material and the location of the machine’s infeed and outfeed points determine the conveyor height and direction. When the machine signals the end of a cycle, the conveyor moves the finished part to the next station and feeds in the next piece.",
        "자재 크기와 설비의 투입구·배출구 위치에 맞춰 컨베이어 높이와 이송 방향을 정합니다. 설비가 작업 완료 신호를 보내면 컨베이어가 부품을 다음 공정으로 옮기고 새 자재를 투입합니다.",
      ),
    ),
    seo: seo(
      "자재 투입 및 산출 시스템 · 설비 연동 컨베이어",
      "가공 설비의 투입구와 배출구 위치에 맞춰 컨베이어 높이와 이송 방향을 정합니다. 작업 완료 신호에 맞춰 가공한 부품을 내보내고 다음 자재를 투입합니다.",
      "Material Infeed and Outfeed Conveyor Systems",
      "Conveyors feed materials into the machine and carry finished parts to the next station. A signal from the machine triggers each transfer.",
    ),
    image: "profile-supply.jpg",
    alt: bi(
      "Conveyor and support frame for material infeed and outfeed on an engine line",
      "엔진 생산라인의 자재 투입·산출용 컨베이어와 지지 프레임",
    ),
    visible: true,
  },
  {
    ...item(
      "plc-hmi",
      bi("PLC & HMI Controls", "PLC·HMI 제어"),
      bi(
        "The PLC controls the sequence of assembly and inspection operations. The HMI displays the status of each machine.",
        "PLC로 조립기와 검사기의 동작 순서를 제어하고 HMI 화면에 각 설비의 운전 상태를 표시합니다.",
      ),
      bi(
        "At a fastening station, the PLC starts the tool only after it receives signals that the part is in position and the clamps are locked. The HMI shows operators the current step and the signal needed for the next one.",
        "PLC는 부품 위치와 클램프 잠금 상태를 신호로 확인한 뒤 체결 공구를 작동시킵니다. 작업자는 HMI 화면에서 현재 작업 단계와 다음 동작에 필요한 신호를 확인할 수 있습니다.",
      ),
    ),
    seo: seo(
      "조립·검사 설비의 PLC·HMI 제어와 운전 상태 표시",
      "PLC는 부품 위치와 클램프 잠금 상태를 확인한 뒤 체결 공구를 작동시킵니다. HMI 화면에는 현재 작업 단계와 다음 동작에 필요한 신호가 표시됩니다.",
      "PLC and HMI Controls for Assembly and Inspection",
      "The PLC checks part position and clamp status before fastening. The HMI shows the current step and the signal the machine needs next.",
    ),
    image: "profile-controls.jpg",
    alt: bi(
      "Assembly and inspection stations with operator displays",
      "작업자용 조작 화면이 설치된 조립·검사 설비",
    ),
    visible: true,
  },
  {
    ...item(
      "vision-inspection",
      bi("Vision Inspection", "비전 검사"),
      bi(
        "We use sample assemblies to check whether a camera can detect missing parts or parts fitted in the wrong orientation.",
        "조립 샘플을 촬영해 카메라로 부품 누락이나 조립 방향 오류를 구별할 수 있는지 확인합니다.",
      ),
      bi(
        "We photograph good and faulty assemblies from several angles to see where the differences are clearest. We position the camera to avoid glare and make sure the fixture doesn’t block the view. Together with your team, we decide how the line should respond to each inspection result.",
        "양품과 불량품을 여러 각도에서 촬영해 차이가 가장 뚜렷한 위치를 찾습니다. 지그가 검사 부위를 가리거나 빛이 반사되는 곳을 피해 카메라를 배치합니다. 검사 결과에 따라 설비가 어떻게 동작할지는 현장 담당자와 협의합니다.",
      ),
    ),
    seo: seo(
      "자동차 부품 비전 검사 · 부품 누락과 조립 방향 확인",
      "양품과 불량품을 여러 각도에서 촬영해 부품 누락과 조립 방향 오류를 구별할 수 있는지 검토합니다. 빛이 반사되거나 지그가 검사 부위를 가리는 곳을 피해 카메라 위치를 정합니다.",
      "Machine Vision for Missing and Misoriented Parts",
      "We compare images of good and faulty assemblies to check for missing or incorrectly fitted parts and find a camera position clear of glare and obstructions.",
    ),
    image: "profile-fixture.jpg",
    alt: bi(
      "Assembly fixture that holds a component in a repeatable position",
      "부품을 일정한 위치에 고정하는 조립용 지그",
    ),
    visible: true,
  },
  {
    ...item(
      "commissioning",
      bi("Commissioning & Maintenance", "시운전·유지보수"),
      bi(
        "We use production parts to test the transfer and fastening operations, then specify the maintenance checks for each machine.",
        "실제 생산 부품으로 이송과 체결을 시험하고 설비별 점검 항목을 정합니다.",
      ),
      bi(
        "During commissioning, we check transfer heights, stopping positions and the order in which bolts are tightened. We also inspect and service fastening tools on existing lines, including GIKEN and DAIICHI nutrunners.",
        "시운전할 때는 부품 이송 높이와 정지 위치, 볼트 체결 순서를 확인합니다. 기존 생산라인에서는 GIKEN과 DAIICHI 너트러너를 비롯한 체결 장비를 점검하고 정비합니다.",
      ),
    ),
    seo: seo(
      "조립라인 시운전·유지보수 · 이송 장치와 너트러너 점검",
      "실제 생산 부품으로 이송 높이와 정지 위치, 볼트 체결 순서를 확인합니다. 기존 조립라인의 GIKEN과 DAIICHI 너트러너도 점검하고 정비합니다.",
      "Assembly Line Commissioning and Nutrunner Service",
      "Art FM India checks transfer heights, stopping positions and bolt tightening sequences using production parts. We also service GIKEN and DAIICHI nutrunners.",
    ),
    image: "profile-installation.jpg",
    alt: bi(
      "Technicians assembling and checking a conveyor mechanism",
      "컨베이어 이송 장치를 조립하고 점검하는 기술자",
    ),
    visible: true,
  },
];

// Product descriptions are independent of client project approvals.
const products: Item[] = [
  {
    ...item(
      "jig",
      bi("Assembly jigs and fixtures", "조립 지그·고정구"),
      bi(
        "Locating pins position the part, and clamps hold it in place during assembly.",
        "위치 결정 핀에 부품을 맞추고 조립하는 동안 움직이지 않도록 클램프로 고정합니다.",
      ),
      bi(
        "We arrange the pins and clamps so operators can load the part, reach each bolt with a tool and remove the finished assembly.",
        "작업자가 부품을 쉽게 싣고 내릴 수 있도록 핀과 클램프를 배치하고, 체결 공구가 각 볼트에 닿을 공간을 확보합니다.",
      ),
    ),
    seo: seo(
      "자동차 부품 조립 지그·고정구 설계와 제작",
      "부품의 기준 위치에 맞춰 핀을 배치하고 조립 중에 부품이 움직이지 않도록 클램프로 고정합니다. 작업자가 부품을 꺼내는 방향과 체결 공구가 들어갈 공간까지 고려합니다.",
      "Custom Assembly Jigs and Fixtures for Auto Parts",
      "Art FM India designs locating pins and clamps to hold automotive parts during assembly while leaving room to load each part and reach the bolts.",
    ),
    image: "profile-jig.jpg",
    alt: bi(
      "Axle assemblies on dedicated fixtures along a conveyor",
      "컨베이어를 따라 배치된 전용 고정구와 차축 조립품",
    ),
    visible: true,
  },
  {
    ...item(
      "nutrunner",
      bi("Multi-spindle nutrunners", "다축 너트러너 체결 설비"),
      bi(
        "A fixture holds the assembly in place. Each nutrunner spindle aligns with the position and angle of its bolt.",
        "조립품을 지그에 고정하고 각 볼트의 위치와 각도에 맞춰 너트러너의 체결축을 배치합니다.",
      ),
      bi(
        "We check the bolt spacing and the clearance around each bolt. We design the fixture so that the supports and clamps stay clear of the spindles.\n\nWe also inspect and service GIKEN and DAIICHI nutrunners on existing lines.",
        "볼트 간격과 공구가 들어갈 공간을 확인한 뒤 받침이나 클램프가 체결축의 움직임을 방해하지 않도록 지그를 설계합니다.\n\n기존 생산라인에서는 GIKEN과 DAIICHI 너트러너를 점검하고 정비합니다.",
      ),
    ),
    seo: seo(
      "다축 너트러너 체결 설비 · 볼트 위치에 맞춘 지그 설계",
      "볼트 간격과 체결 각도에 맞춰 너트러너의 축을 배치하고 클램프와 공구가 서로 간섭하지 않도록 지그를 설계합니다. 기존 라인의 GIKEN·DAIICHI 너트러너도 정비합니다.",
      "Multi-Spindle Nutrunners for Automotive Assembly",
      "Our engineers align each spindle with its bolt and keep clamps clear of the tools. Art FM India also services GIKEN and DAIICHI nutrunners.",
    ),
    image: "profile-fastening.jpg",
    alt: bi(
      "Technicians positioning a fastening system under a vehicle on the assembly line",
      "조립라인에서 차체 아래에 체결 장치를 맞추는 작업자들",
    ),
    visible: true,
  },
  {
    ...item(
      "body-line",
      bi("Vehicle body trolleys", "차체 이송 대차"),
      bi(
        "Trolleys carry vehicle bodies along floor rails from one assembly station to the next.",
        "대차가 바닥 레일을 따라 차체를 다음 조립 공정으로 옮깁니다.",
      ),
      bi(
        "We design the supports to match the contact points beneath the vehicle body and the required working height. We also check where the trolley’s path crosses the operators’ routes as it enters and leaves each station.",
        "차체 하부의 지지점과 작업 높이에 맞춰 받침을 설계합니다. 대차가 각 작업대에 진입하거나 빠져나갈 때 작업자의 동선과 겹치는 구간이 있는지도 확인합니다.",
      ),
    ),
    seo: seo(
      "자동차 조립라인용 차체 이송 대차와 바닥 레일",
      "차체를 다음 작업대로 옮기는 레일식 이송 대차의 구조를 소개합니다. 차체 하부의 지지점에 맞춰 받침 높이를 정하고 대차의 이동 경로와 작업자 동선이 겹치는 지점을 확인합니다.",
      "Rail-Guided Trolleys for Vehicle Body Assembly",
      "Rail-guided trolleys move vehicle bodies between assembly stations. We set the support height and check where the trolley’s route crosses walkways.",
    ),
    image: "profile-body-line.jpg",
    alt: bi(
      "Vehicle body trolley and floor guide rail in the assembly area",
      "차체 이송 대차가 놓인 조립라인과 바닥 레일",
    ),
    visible: true,
  },
  {
    ...item(
      "leak-test",
      bi("Leak testers with three-axis robots", "3축 로봇 누설 시험기"),
      bi(
        "A three-axis robot positions the test head at each inspection point.",
        "3축 로봇이 검사 위치에 맞춰 시험 헤드를 움직입니다.",
      ),
      bi(
        "We design the fixture to fit the part and choose the angle at which the test head approaches each inspection point. We also build dedicated machines for measuring shim height.",
        "부품 형상에 맞춰 고정 지그를 설계하고 시험 헤드가 검사 부위에 접근할 방향을 정합니다. 심(shim)의 높이를 측정하는 전용기도 제작합니다.",
      ),
    ),
    seo: seo(
      "자동차 부품 누설 시험기 · 3축 로봇과 검사 지그",
      "3축 로봇이 시험 헤드를 각 검사 위치로 옮기는 누설 시험기입니다. 검사할 부품의 형상에 맞춰 고정 지그를 제작하고 시험 헤드가 접근할 방향과 각도를 정합니다.",
      "Three-Axis Robotic Leak Testers for Auto Parts",
      "A three-axis robot moves the test head between inspection points. The shape of the part determines the fixture design and the angle of approach.",
    ),
    image: "profile-leak-test.jpg",
    alt: bi("Leak test tooling aligned with a metal housing", "금속 하우징에 맞춰 놓은 누설 시험 장치"),
    visible: true,
  },
  {
    ...item(
      "pallet",
      bi("Engine assembly pallets", "엔진 조립 팔레트"),
      bi(
        "The pallet keeps the engine in the correct orientation as it moves between assembly stations.",
        "팔레트가 엔진을 받쳐 공정 사이를 이동할 때도 엔진의 방향이 바뀌지 않습니다.",
      ),
      bi(
        "We position the pins and supports to match the engine’s reference surfaces and mounting points. If several engine models share a line, we check whether the same supports can be used for each model.",
        "엔진의 기준면과 체결 위치에 맞춰 핀과 받침을 배치합니다. 한 라인에서 여러 엔진 모델을 조립할 때는 받침을 공용으로 쓸 수 있는지 검토합니다.",
      ),
    ),
    seo: seo(
      "엔진 조립 팔레트 · 모델별 위치 결정 핀과 받침 설계",
      "조립 공정 사이를 이동할 때 엔진 방향이 일정하도록 기준면에 맞춰 핀과 받침을 배치합니다. 여러 엔진 모델을 한 라인에서 조립할 때 공용으로 쓸 수 있는 받침도 검토합니다.",
      "Engine Assembly Pallets for Mixed-Model Lines",
      "Art FM India positions pins and supports to keep engines aligned between stations and checks which supports different engine models can share.",
    ),
    image: "profile-pallet.jpg",
    alt: bi(
      "Engines mounted on pallets along the assembly conveyor",
      "조립 팔레트에 고정된 엔진이 나란히 놓인 생산라인",
    ),
    visible: true,
  },
  {
    ...item(
      "door-pad",
      bi("Polyurethane pads for body panels and doors", "차체·도어용 우레탄 패드"),
      bi(
        "Polyurethane pads cushion body panels and doors where they touch the handling equipment.",
        "차체 패널과 도어가 이송 장치에 닿는 부분을 우레탄 패드로 받칩니다.",
      ),
      bi(
        "We fit these pads to body loading equipment and door handling fixtures. We shape and mount each pad to suit the curve of the panel and the points where the pad bears the load.",
        "차체 적재 장치와 도어 이송 지그에 사용하는 패드입니다. 패널의 곡면과 하중이 실리는 위치에 맞춰 패드의 모양과 고정 방식을 정합니다.",
      ),
    ),
    seo: seo(
      "차체 패널·도어 이송 지그용 우레탄 패드",
      "자동차 도어와 차체 패널이 이송 지그에 닿는 지점을 우레탄 패드로 받칩니다. 패널의 곡면과 하중이 실리는 위치를 기준으로 패드의 형태와 고정 방식을 정합니다.",
      "Polyurethane Pads for Door and Body Fixtures",
      "See how polyurethane pads support doors and body panels during handling. Panel curvature and load points determine each pad’s shape and mounting position.",
    ),
    image: "profile-door-pad.jpg",
    alt: bi(
      "Padded handling fixture supporting a door on the assembly line",
      "도어를 받치는 패드가 장착된 조립라인 이송 장치",
    ),
    visible: true,
  },
  {
    ...item(
      "carrier",
      bi("Engine and transmission assembly carriers", "엔진·변속기 조립 캐리어"),
      bi(
        "The carrier positions the engine and transmission beneath the vehicle body for assembly.",
        "캐리어가 엔진과 변속기를 차체 아래로 옮겨 조립 위치에 맞춥니다.",
      ),
      bi(
        "For each vehicle model, we position the engine and transmission supports and leave room for fastening tools. If the carrier also transports the front suspension, we provide separate supports for it.",
        "차종별로 엔진과 변속기를 받칠 위치를 정하고 체결 공구가 들어갈 공간을 확보합니다. 전륜 서스펜션을 함께 옮기는 경우에는 서스펜션용 받침을 추가합니다.",
      ),
    ),
    seo: seo(
      "엔진·변속기 조립 캐리어 · 차체 하부 이송 장치",
      "엔진과 변속기를 차체 아래 조립 위치로 옮기는 캐리어입니다. 차종마다 다른 지지점과 공구 작업 공간을 검토하고 전륜 서스펜션을 함께 옮길 때는 별도 받침을 설치합니다.",
      "Engine and Transmission Assembly Carriers",
      "Carriers position the engine and transmission beneath the vehicle body. We tailor the supports to each model and leave room for fastening tools.",
    ),
    image: "profile-carrier.jpg",
    alt: bi(
      "Carrier positioning the engine and front suspension beneath a vehicle body",
      "차체 아래에서 엔진과 전륜 서스펜션을 조립 위치에 맞추는 캐리어",
    ),
    visible: true,
  },
  {
    ...item(
      "trolley",
      bi("Parts trolleys", "부품 적재 대차"),
      bi(
        "Separate compartments keep parts from touching and let operators unload them in assembly order.",
        "대차에 칸을 나눠 부품이 서로 닿지 않도록 하고, 작업대에서 조립 순서대로 꺼낼 수 있게 합니다.",
      ),
      bi(
        "We space the shelves and supports to suit the size and number of parts per load. We position the handles and openings on the sides operators use for loading and unloading.",
        "부품의 크기와 한 번에 싣는 수량에 맞춰 선반 간격과 받침 위치를 정합니다. 작업자가 부품을 싣고 꺼내는 방향에 맞춰 손잡이와 개구부를 배치합니다.",
      ),
    ),
    seo: seo(
      "자동차 부품 적재 대차 · 조립 순서에 맞춘 선반 설계",
      "부품이 서로 닿지 않도록 적재 공간을 나누고 조립 순서대로 꺼낼 수 있게 선반을 배치합니다. 부품 크기와 운반 수량, 작업자가 싣고 내리는 방향에 맞춰 대차를 제작합니다.",
      "Parts Trolleys for Automotive Assembly Lines",
      "Art FM India designs shelves and dividers to keep parts separate in transit and let operators unload them in the order they need for assembly.",
    ),
    image: "profile-trolley.jpg",
    alt: bi(
      "Wheeled rack with curved parts separated on individual levels",
      "곡면 부품을 층별로 분리해 적재한 전용 대차",
    ),
    visible: true,
  },
  {
    ...item(
      "oil",
      bi("Oil filling and draining stations", "오일 주입·배출 전용기"),
      bi(
        "The station adds or removes oil through connectors on the assembly’s fill and drain ports.",
        "조립품의 주입구와 배출구에 커넥터를 연결해 오일을 넣거나 빼냅니다.",
      ),
      bi(
        "With the part in its fixture, we locate the fill and drain ports, position the connectors and route the hoses. We leave enough room to disconnect the fittings after each operation.",
        "부품을 고정한 상태에서 주입구와 배출구의 위치를 확인한 뒤 커넥터와 호스를 배치합니다. 작업을 마친 뒤 커넥터를 분리할 공간도 확보합니다.",
      ),
    ),
    seo: seo(
      "자동차 조립 공정용 오일 주입·배출 전용기",
      "조립품의 주입구와 배출구에 커넥터를 연결해 오일을 넣거나 빼는 전용기입니다. 지그에 고정한 부품을 기준으로 호스 경로를 정하고 작업 후 커넥터를 분리할 공간을 확보합니다.",
      "Oil Filling and Draining Stations for Assembly",
      "We position the connectors and route the hoses to match the oil fill and drain ports on the clamped assembly, leaving room to disconnect the fittings.",
    ),
    image: "profile-oil.jpg",
    alt: bi(
      "Oil filling connector and hoses attached to an assembly",
      "조립품에 연결된 오일 주입 장치의 커넥터와 호스",
    ),
    visible: true,
  },
  {
    ...item(
      "rail",
      bi("Assembly rails and mobile work supports", "조립 레일과 작업 보조대"),
      bi(
        "We build floor rails and mobile work supports to fit the layout of each assembly line.",
        "조립라인 배치에 맞춰 바닥 레일과 레일 위를 이동하는 작업 보조대를 제작합니다.",
      ),
      bi(
        "We set the rail length and stopping points to match the distance between workstations. On site, we check the clearance between the moving supports and nearby equipment.",
        "작업대 사이의 거리에 맞춰 레일 길이와 정지 위치를 정합니다. 현장에서는 보조대가 이동할 때 주변 설비와 간격이 충분한지 확인합니다.",
      ),
    ),
    seo: seo(
      "자동차 조립라인 바닥 레일과 이동식 작업 보조대",
      "작업대 사이의 거리에 맞춰 레일 길이와 작업 보조대가 멈출 위치를 정합니다. 현장에서는 보조대가 레일을 따라 움직일 때 주변 설비와 충분한 간격을 유지하는지 점검합니다.",
      "Floor Rails and Mobile Assembly Supports",
      "Our Chennai team builds rail-mounted work supports to suit the spacing between assembly stations and checks clearance along the full travel path.",
    ),
    image: "profile-rail.jpg",
    alt: bi("Mobile assembly supports on floor rails", "조립 현장의 바닥 레일과 이동식 작업 보조대"),
    visible: true,
  },
  {
    ...item(
      "machining",
      bi("CNC-machined components", "CNC 가공 부품"),
      bi(
        "We use CNC machining to produce metal components for assembly jigs and special-purpose machines.",
        "조립 지그와 전용기에 쓰이는 금속 부품을 CNC로 가공합니다.",
      ),
      bi(
        "We identify the mating surfaces and fastening points on the drawing, then check the dimensions and hole positions that determine how the parts fit together.",
        "도면에서 부품끼리 맞닿는 면과 체결 지점을 확인한 뒤 조립 위치를 결정하는 기준 치수와 구멍 위치를 점검합니다.",
      ),
    ),
    seo: seo(
      "첸나이 CNC 가공 · 조립 지그와 전용기용 금속 부품",
      "아트에프엠 인도 법인은 조립 지그와 전용기에 들어가는 금속 부품을 CNC로 가공합니다. 도면에서 부품이 맞닿는 면과 체결 위치를 파악하고 기준 치수와 구멍 위치를 확인합니다.",
      "CNC Machining for Jigs and Special-Purpose Machines",
      "Art FM India machines metal parts for fixtures and special-purpose machines in Chennai. We check mating faces, dimensions and hole positions against drawings.",
    ),
    image: "profile-locators.jpg",
    alt: bi(
      "Machined locating blocks and pins on an engine component pallet",
      "엔진 소재 운반용 팔레트의 가공 블록과 위치 결정 핀",
    ),
    visible: true,
  },
  {
    ...item(
      "storage",
      bi("Engine and transmission storage pallets", "엔진·변속기 보관 팔레트"),
      bi(
        "Dedicated pallets support machined engine and transmission housings during storage and transport.",
        "가공을 마친 엔진과 변속기 하우징을 보관하거나 운반할 때 쓰는 전용 팔레트입니다.",
      ),
      bi(
        "Polyurethane supports sit where the housing meets the pallet. We set their height and spacing to suit the housing’s centre of gravity and the direction of lift.",
        "하우징이 팔레트에 닿는 곳에 우레탄 받침을 설치합니다. 하우징의 무게중심과 들어 올리는 방향을 고려해 받침의 높이와 간격을 정합니다.",
      ),
    ),
    seo: seo(
      "엔진·변속기 하우징 보관 및 운반용 팔레트",
      "가공한 엔진과 변속기 하우징을 보관하고 운반할 때 쓰는 전용 팔레트입니다. 하우징의 무게중심과 들어 올리는 방향에 맞춰 우레탄 받침의 높이와 간격을 정합니다.",
      "Storage Pallets for Engine and Transmission Housings",
      "We set the height and spacing of each pallet’s polyurethane supports to suit the housing’s centre of gravity and the direction of lift.",
    ),
    image: "profile-storage.jpg",
    alt: bi(
      "Storage pallet fitted with green polyurethane rests",
      "초록색 우레탄 받침이 부착된 보관용 팔레트",
    ),
    visible: true,
  },
];

export const emptyGreeting = () => ({ visible: false, name: bi(), message: bi(), image: "" });
export type Content = {
  copy: typeof labels;
  company: typeof company;
  services: Item[];
  products: Item[];
  projects: Project[];
  greeting: ReturnType<typeof emptyGreeting>;
  members: Item[];
  gallery: GalleryItem[];
  aboutImage: string;
  aboutAlt: Text;
  factoryImage: string;
  factoryAlt: Text;
  showChennaiMap: boolean;
  showClientLogos: boolean;
  seo: Record<Page, Seo>;
};
export const initial: Content = {
  copy: labels,
  company,
  services,
  products,
  projects: [],
  greeting: {
    ...emptyGreeting(),
    visible: true,
    message: bi(
      "Thank you for visiting Art FM India.\n\nIf operators have to turn every part by hand as it comes off a conveyor, I start by looking at the previous station. Could the part arrive facing the right way for assembly?\n\nAt our Chennai factory, we start each design by listening to the people who work on the line. We ask operators which areas are hard to reach with their tools. We ask maintenance technicians what gets in the way when they replace a part. Their answers help us decide where to place the supports and clamps, and where the conveyor should stop.\n\nTell us which task takes the most effort on your line. Our team in Chennai will review the process with you and suggest where to start.",
      "아트에프엠 인도 법인을 찾아주셔서 감사합니다.\n\n작업자가 컨베이어에서 꺼낸 부품을 매번 손으로 돌려야 한다면, 저는 앞 공정부터 살펴봅니다. 처음부터 조립하기 좋은 방향으로 부품을 보내면 어떨까요?\n\n첸나이 공장에서 설비를 설계할 때는 현장에서 일하는 분들의 이야기를 먼저 듣습니다. 작업자에게는 공구가 어디에 잘 닿지 않는지, 정비 담당자에게는 부품을 교체할 때 무엇이 걸리는지 묻습니다. 그 답을 바탕으로 받침과 클램프를 놓을 자리, 컨베이어가 멈출 위치를 정합니다.\n\n생산라인에서 유독 손이 많이 가는 작업이 있다면 알려 주세요. 첸나이 기술진이 함께 공정을 살펴보고 어디부터 개선하면 좋을지 제안드리겠습니다.",
    ),
  },
  members: [],
  gallery: ["body-line", "pallet", "door-pad", "carrier", "rail", "trolley"].map((id) => {
    const source = products.find((p) => p.id === id)!;
    return { ...item("photo-" + id, source.title), image: source.image, alt: source.alt, visible: true };
  }),
  aboutImage: "profile-chennai.jpg",
  aboutAlt: bi(
    "Exterior of the Art FM Autotech India factory in Chennai",
    "아트에프엠 인도 법인의 첸나이 공장 외관",
  ),
  factoryImage: "profile-assembly.jpg",
  factoryAlt: bi(
    "Conveyor rails and drive shafts being assembled at the Chennai factory",
    "첸나이 공장에서 조립 중인 컨베이어의 레일과 구동축",
  ),
  showChennaiMap: true,
  showClientLogos: true,
  seo: {
    home: seo(
      "인도 첸나이 공장 자동화 · 자동차 생산설비 설계·제작",
      "아트에프엠 인도 법인은 첸나이에서 자동차 부품 이송·조립·검사 설비를 설계하고 제작합니다. 컨베이어와 전용기를 고객사 공장에 설치하고 실제 생산 부품으로 시운전합니다.",
      "Factory Automation for Automotive Plants in India",
      "Art FM India builds conveyors, assembly machines and inspection equipment in Chennai. We install and commission the equipment at your plant.",
    ),
    about: seo(
      "아트에프엠 인도 법인 소개 · 첸나이 공장과 주요 고객사",
      "아트에프엠 인도 법인은 2008년 인도 타밀나두주 첸나이에 설립됐습니다. 첸나이 공장에서 제작하는 자동차 조립용 전용기와 치공구, 인도 법인의 연혁과 주요 고객사를 소개합니다.",
      "Chennai Factory, Company History and Customers",
      "ART FM AUTOTECH INDIA PVT. LTD. was founded in Chennai, Tamil Nadu, in 2008. Learn about our history, assembly equipment and automotive customers.",
    ),
    services: seo(
      "자동차 생산라인 자동화 서비스 · 이송·체결·검사",
      "첸나이 기술진은 엔진·변속기·차체 조립라인의 부품 공급기와 체결 공구, 검사 설비를 연동합니다. 설비 배치와 제어 신호 설계부터 현장 설치와 시운전까지 담당합니다.",
      "Automation Services for Automotive Assembly Lines",
      "Our Chennai team designs and commissions systems for parts feeding, fastening and inspection on engine, transmission and vehicle body assembly lines.",
    ),
    projects: seo(
      "자동차 조립라인 프로젝트 · 자동화 설비와 치공구",
      "엔진 조립 팔레트와 다축 너트러너, 누설 시험기가 각 공정에서 어떤 역할을 하는지 살펴보세요. 부품 형상과 공구가 들어갈 공간에 맞춰 치공구를 설계하는 방법도 소개합니다.",
      "Automotive Assembly Equipment, Jigs and Fixtures",
      "Explore Art FM India’s engine pallets, multi-spindle nutrunners and leak testers. See how part geometry and tool access shape the design of each fixture.",
    ),
    gallery: seo(
      "자동차 생산라인 현장 갤러리 · 이송 장치와 조립 설비",
      "바닥 레일을 따라 움직이는 차체 이송 대차, 엔진 조립 팔레트, 도어 이송 지그 등 자동차 공장에서 사용하는 설비와 치공구를 살펴보세요.",
      "Automotive Assembly Line and Equipment Gallery",
      "See Art FM India’s assembly equipment in use, including rail-guided vehicle body trolleys, engine assembly pallets and padded door fixtures.",
    ),
    contact: seo(
      "공장 자동화 프로젝트 문의 · 인도 첸나이 공장 연락처",
      "자동차 부품 이송·조립·검사 설비를 새로 도입하거나 기존 라인을 개조할 계획이신가요? 대상 부품과 현재 작업 방식, 개선할 점을 남기거나 첸나이 공장으로 연락하세요.",
      "Contact Our Chennai Team About Factory Automation",
      "Contact Art FM India in Chennai about a new assembly station or a retrofit. Tell us which parts you handle, how the line runs and what you want to change.",
    ),
  },
};
export type Model = { draft: Content; published: Content; revision: number; publishedAt: string | null };
export type Inquiry = {
  id: string;
  created: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  overview: string;
  lang: Lang;
  handled: boolean;
  mail: "pending" | "failed" | "sent" | "unconfigured";
};
export type Dashboard = Model & {
  inquiries: Inquiry[];
  images: string[];
  videos: string[];
  volumeWarning: boolean;
  smtp: boolean;
  indexing: boolean;
};
