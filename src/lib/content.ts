export type Lang = "en" | "ko";
export type Text = Record<Lang, string>;
export const bi = (en = "", ko = ""): Text => ({ en, ko });
export const url = (lang: Lang, path = "") => (lang === "en" ? "/en" : "") + path || "/";
export const pages = ["home", "about", "services", "projects", "contact"] as const;
export type Page = (typeof pages)[number];

export const labels = {
  home: bi("Home", "홈"),
  about: bi("About", "회사 소개"),
  services: bi("Services", "서비스"),
  projects: bi("Projects", "프로젝트"),
  contact: bi("Contact Us", "문의하기"),
  headline: bi("Factory Automation Engineering", "공장 자동화 엔지니어링"),
  intro: bi(
    "Art FM designs and builds equipment to move, assemble and inspect parts on automotive production lines.",
    "아트에프엠은 자동차 생산라인에 필요한 부품 이송·조립·검사 설비를 설계하고 제작합니다.",
  ),
  discuss: bi("Discuss Your Project", "프로젝트 문의"),
  explore: bi("Explore Our Services", "서비스 보기"),
  capabilities: bi("Engineering", "기술 분야"),
  serviceTitle: bi("Automation Services", "자동화 서비스"),
  serviceIntro: bi(
    "We connect parts feeders, fastening tools and inspection equipment on engine, transmission and vehicle body assembly lines.",
    "엔진·변속기·차체 조립라인에서 부품 공급부터 체결, 검사까지 각 공정의 설비를 연동합니다.",
  ),
  allServices: bi("View all services", "전체 서비스 보기"),
  process: bi("Our process", "프로젝트 절차"),
  processTitle: bi("How We Work", "프로젝트 진행 절차"),
  assess: bi("Site assessment", "현장·요구사항 파악"),
  assessText: bi(
    "We review the line with your team to identify bottlenecks, site constraints and project goals.",
    "현장에서 부품의 이동 경로와 작업이 지연되는 구간을 살피고, 설치 조건과 개선 목표를 정리합니다.",
  ),
  design: bi("Design", "설계"),
  designText: bi(
    "We plan the layout and specify how machines exchange signals and transfer parts.",
    "설비 배치와 부품 이송 경로를 정하고 장비 간 제어 신호를 설계합니다.",
  ),
  build: bi("Build & integration", "제작·통합"),
  buildText: bi(
    "We build the equipment and test the full operating sequence.",
    "설비를 제작한 뒤 각 장치가 정해진 순서대로 작동하는지 시험합니다.",
  ),
  install: bi("Installation & commissioning", "설치·시운전"),
  installText: bi(
    "After installation, we run trials on site with your production parts.",
    "현장에 설비를 설치하고 실제 생산 부품으로 시운전합니다.",
  ),
  support: bi("Handover & support", "인수·지원"),
  supportText: bi(
    "We check the equipment against your acceptance criteria and review operating procedures with your team.",
    "설비가 인수 기준을 충족하는지 확인하고 현장 담당자와 운전 절차를 점검합니다.",
  ),
  aboutTitle: bi("About Art FM", "아트에프엠 소개"),
  aboutText: bi(
    "Art FM is a factory automation engineering company based in Siheung, South Korea. Our team in Korea builds conveyors, fastening systems and leak testers for engine and transmission lines. We also modify existing equipment so manufacturers can build new vehicle models on the same line.\n\nWe established ART FM AUTOTECH INDIA PVT. LTD. in Chennai, Tamil Nadu, on 21 November 2008. Our Chennai team designs and builds special-purpose machines, conveyors, jigs and pallets for automotive assembly lines.",
    "아트에프엠은 경기도 시흥에 본사를 둔 공장 자동화 엔지니어링 회사입니다. 한국 본사에서는 엔진과 변속기 생산라인에 쓰이는 컨베이어, 체결 장치, 누설 시험기를 제작합니다. 새 차종을 기존 라인에서 생산할 수 있도록 설비도 개조합니다.\n\n2008년 11월 21일 인도 타밀나두주 첸나이에 현지 법인 ART FM AUTOTECH INDIA PVT. LTD.를 설립했습니다. 첸나이 공장에서는 자동차 조립라인용 전용기와 컨베이어, 지그, 팔레트를 설계하고 제작합니다.",
  ),
  workTitle: bi("Selected Projects", "주요 프로젝트"),
  planning: bi("Equipment & Tooling", "설비·치공구"),
  planText: bi(
    "Assembly pallets hold engines in position, nutrunners tighten bolts and leak testers check finished assemblies. Explore the equipment and tooling used at each station.",
    "엔진을 고정하는 조립 팔레트부터 볼트를 조이는 너트러너, 조립 후 누설 여부를 확인하는 시험기까지 공정별 설비와 치공구를 소개합니다.",
  ),
  contactTitle: bi("Discuss Your Project", "프로젝트 문의"),
  contactText: bi("Which process would you like to automate?", "어떤 공정을 자동화하고 싶으신가요?"),
  submit: bi("Send Inquiry", "문의 보내기"),
  thanks: bi("Thank you. We’ve received your project inquiry.", "프로젝트 문의를 접수했습니다. 감사합니다."),
};
export type Key = keyof typeof labels;
export const steps = ["assess", "design", "build", "install", "support"] as const;
const chennai = "Plot No. 99, Kuppusamy Nagar, Seeneerkuppam, Poonamallee, Chennai, Tamil Nadu, India";
export const company = {
  address: bi(chennai, chennai),
  phone: bi("+91 97907 13039", "+91 97907 13039"),
  email: bi("artfmindia@gmail.com", "artfmindia@gmail.com"),
  certifications: bi(),
  koreaHistory: bi(
    "1993 Founded Art System\n2005 Incorporated as Art FM\n2006 Moved the head office to Siheung\n2007 Registered an in-house research institute\n2010 Supplied cylinder head leak testers\n2013 Expanded the factory at our head office\n2014 Relocated the head office within the Sihwa Industrial Complex\n2015 Supplied a servo press for a transmission assembly line",
    "1993 아트시스템 창업\n2005 주식회사 아트에프엠으로 법인 전환\n2006 경기도 시흥시로 본사 이전\n2007 기업부설연구소 등록\n2010 실린더 헤드 누설 시험기 납품\n2013 본사 공장 증축\n2014 시화공단 내 본사 이전\n2015 변속기 조립라인용 서보 프레스 납품",
  ),
  indiaHistory: bi(
    "2008 Established Art FM India in Chennai\n2011 Began working with Hyundai WIA\n2012 Began working with Renault Nissan\n2019 Began working with Kia\n2020 Began working with Doosan\n2021 Began working with Hyundai Transys\n2024 Began working with Kwangjin\n2025 Began working with Hyundai Welding",
    "2008 첸나이에 인도 법인 설립\n2011 현대위아와 거래 시작\n2012 르노닛산과 거래 시작\n2019 기아와 거래 시작\n2020 두산과 거래 시작\n2021 현대트랜시스와 거래 시작\n2024 광진과 거래 시작\n2025 현대종합금속과 거래 시작",
  ),
  clientsNote: bi("Art FM India · 2025", "인도 법인 · 2025년 기준"),
  clients: bi(
    "Hyundai, Hyundai Mobis, Hyundai WIA, Renault Nissan, Kia, Hyundai Engineering, Doosan, Hyundai Transys, Kwangjin, Hyundai Welding",
    "현대자동차, 현대모비스, 현대위아, 르노닛산, 기아, 현대엔지니어링, 두산, 현대트랜시스, 광진, 현대종합금속",
  ),
};
export type Item = {
  id: string;
  title: Text;
  summary: Text;
  detail: Text;
  image: string;
  alt: Text;
  visible: boolean;
};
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
        "Conveyors and carriers move parts to each assembly station.",
        "컨베이어와 캐리어로 부품을 각 조립 작업대까지 옮깁니다.",
      ),
      bi(
        "On an engine line, a lift transfers parts between a feeder and a workbench at different heights. Where the line branches, a diverter directs each pallet to the right station. We size the conveyor to fit the pallets and allow space for parts waiting between stations.",
        "엔진 조립라인에서 부품 공급기와 작업대의 높이가 다르면 리프트로 부품을 옮깁니다. 라인이 갈라지는 곳에서는 분기 장치가 팔레트를 각 작업대로 보냅니다. 컨베이어의 폭과 길이는 팔레트 규격과 공정 사이에 필요한 대기 공간에 맞춥니다.",
      ),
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
        "Conveyors feed materials into the machine in sequence and move processed parts to the next station.",
        "설비에 자재를 순서대로 투입하고 작업이 끝난 부품을 다음 공정으로 이송합니다.",
      ),
      bi(
        "We set the conveyor height and direction to suit the part size and the machine’s infeed and outfeed points. When the machine signals the end of a cycle, the conveyors move the finished part to the next station and feed in new material.",
        "자재 크기와 설비의 투입구·배출구 위치에 맞춰 컨베이어 높이와 이송 방향을 정합니다. 컨베이어는 설비에서 작업 완료 신호를 받으면 부품을 다음 공정으로 보내고 새 자재를 투입합니다.",
      ),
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
        "The PLC controls the assembly and inspection sequence. The HMI shows operators what each machine is doing.",
        "PLC로 조립기와 검사기의 동작 순서를 제어하고 HMI 화면에 운전 상태를 표시합니다.",
      ),
      bi(
        "At a fastening station, the PLC checks that the part is in place and the clamps are closed before the tools start. The HMI shows the current step and the signal the machine needs to proceed.",
        "체결 설비에서는 부품이 제자리에 놓이고 클램프가 잠겼다는 신호를 PLC가 확인한 뒤 공구가 작동합니다. 작업자는 HMI 화면에서 현재 작업 단계와 다음 동작에 필요한 신호를 확인할 수 있습니다.",
      ),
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
        "We use sample parts to assess whether a camera can detect missing or incorrectly fitted components.",
        "샘플을 촬영해 부품 누락이나 조립 방향 오류를 카메라로 구별할 수 있는지 확인합니다.",
      ),
      bi(
        "We compare correctly assembled parts with faulty samples from several angles. With the part held in its fixture, we check for glare and obstructions before choosing a camera position. We then agree with your team on what the line should do after each inspection result.",
        "양품과 불량품을 여러 각도에서 촬영해 차이가 가장 뚜렷한 위치를 찾습니다. 지그가 검사 부위를 가리거나 조명이 반사되는지 확인한 뒤 카메라를 배치합니다. 검사 결과에 따른 후속 동작은 현장 담당자와 협의합니다.",
      ),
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
        "We test the transfer and fastening systems with production parts and define checks for each machine.",
        "실제 부품으로 이송과 체결을 시험하고 설비별 점검 항목을 정합니다.",
      ),
      bi(
        "During commissioning, we check the transfer height, stopping positions and tightening sequence. We also inspect and service fastening tools on existing lines, including GIKEN and DAIICHI nutrunners.",
        "시운전 단계에서 부품 이송 높이와 정지 위치, 볼트 체결 순서를 확인합니다. 기존 생산라인에서는 GIKEN과 DAIICHI 너트러너를 비롯한 체결 장비를 점검하고 정비합니다.",
      ),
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
        "Locating pins position the part. Clamps hold it in place during assembly.",
        "위치 결정 핀으로 부품의 위치를 잡고 클램프로 고정합니다.",
      ),
      bi(
        "We place the pins and clamps so operators can load the part, reach each bolt with a tool and lift out the finished assembly.",
        "부품을 넣는 방향과 체결 공구의 이동 경로를 고려해 핀과 클램프를 배치합니다. 조립을 마친 부품을 꺼낼 공간도 확보합니다.",
      ),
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
      bi("Multi-spindle nutrunners", "너트러너 체결 설비"),
      bi(
        "We position each tightening spindle to match the bolt pattern on the assembly.",
        "조립품의 볼트 위치와 간격에 맞춰 너트러너의 체결축을 배치합니다.",
      ),
      bi(
        "We design the fixture to hold the part while each spindle reaches its bolt at the required angle. We also inspect and service GIKEN and DAIICHI nutrunners on existing lines.",
        "각 체결축이 볼트에 맞는 각도로 접근할 수 있도록 부품 고정 방식을 정합니다. 기존 라인에 설치된 GIKEN과 DAIICHI 너트러너도 점검하고 정비합니다.",
      ),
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
        "대차가 차체를 받치고 바닥 레일을 따라 다음 조립 공정으로 이동합니다.",
      ),
      bi(
        "We position the supports under the body to hold it at the required working height. We also check where operators stand and walk as the trolley enters and leaves each station.",
        "차체 하부의 지지점과 작업 높이에 맞춰 받침을 설계합니다. 대차가 작업대에 들어오고 나갈 때 작업자의 동선과 겹치는 구간이 있는지도 확인합니다.",
      ),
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
        "A three-axis robot moves the test head into position for each leak check.",
        "3축 로봇이 누설을 검사할 위치에 시험 헤드를 맞춥니다.",
      ),
      bi(
        "We match the fixture to the shape of the part and plan how the test head will reach the inspection point. We also build dedicated machines to measure shim height.",
        "부품 형상에 맞춰 고정 지그를 설계하고 시험 헤드가 검사 부위에 접근할 방향을 정합니다. 누설 시험기 외에 시임(shim)의 높이를 측정하는 전용기도 제작합니다.",
      ),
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
        "팔레트가 엔진을 일정한 자세로 받쳐 다음 조립 공정까지 운반합니다.",
      ),
      bi(
        "We position the pins and supports to match the engine’s reference surfaces and mounting points. When several models share a line, we check which supports can accommodate more than one model.",
        "엔진의 기준면과 체결 위치에 맞춰 핀과 받침을 배치합니다. 한 라인에서 여러 모델을 조립할 때는 같은 받침을 쓸 수 있는지 검토합니다.",
      ),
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
        "Shaped polyurethane pads support body panels and doors where they rest on handling equipment.",
        "차체와 도어가 운반 장치에 닿는 부분을 우레탄 패드로 받칩니다.",
      ),
      bi(
        "We shape and mount each pad to match the panel’s curvature and the points that bear the load. These pads fit body loading equipment and door handling fixtures.",
        "차체 적재 장치와 도어 이송 지그에 사용하는 패드입니다. 차체나 도어의 곡면과 하중이 실리는 위치에 따라 패드의 모양과 고정 방식을 정합니다.",
      ),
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
        "For each vehicle model, we plan where the carrier supports the assembly and how tools reach the fasteners. If the front suspension travels with the engine and transmission, we add supports for it as well.",
        "차종별로 엔진과 변속기를 받칠 위치를 정하고 체결 공구가 들어갈 공간을 확보합니다. 전륜 서스펜션을 함께 이송하는 라인에서는 서스펜션을 받칠 위치도 정합니다.",
      ),
    ),
    image: "profile-carrier.jpg",
    alt: bi(
      "Carrier aligning the powertrain and front suspension beneath a vehicle",
      "차체 하부에 엔진과 전륜 서스펜션을 정렬하는 조립 캐리어",
    ),
    visible: true,
  },
  {
    ...item(
      "trolley",
      bi("Parts trolleys", "부품 적재 대차"),
      bi(
        "Separate compartments keep parts in assembly order as the trolley moves to the workstation.",
        "부품이 서로 닿지 않도록 나눠 싣고 조립 순서에 맞춰 작업대에 공급합니다.",
      ),
      bi(
        "We set shelf spacing and support positions to suit the size and number of parts per load. We place handles and openings on the sides operators use to load and unload parts.",
        "부품 크기와 한 번에 싣는 수량에 맞춰 선반 간격과 받침 위치를 정합니다. 손잡이와 개구부는 작업자가 부품을 싣고 꺼내는 방향에 맞춰 배치합니다.",
      ),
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
        "The station fills or drains oil through connectors fitted to the assembly’s ports.",
        "조립품의 주입구와 배출구에 장치를 연결해 오일을 넣거나 빼냅니다.",
      ),
      bi(
        "We route the hoses and position the connectors to suit the orientation of the part and the location of the ports. We leave enough clearance to disconnect the fittings after filling.",
        "부품을 고정한 상태에서 주입구와 배출구의 위치를 확인한 뒤 커넥터와 호스를 배치합니다. 작업을 마친 뒤 커넥터를 분리할 공간도 확보합니다.",
      ),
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
        "Mobile work supports travel on rails that follow the layout of the assembly line.",
        "조립라인에 맞춰 이동식 작업 보조대와 전용 레일을 제작합니다.",
      ),
      bi(
        "We set the rail length and stopping points to match the distance between workstations. On site, we check the clearance between the moving supports and nearby equipment.",
        "작업대 사이의 거리에 맞춰 레일 길이와 정지 위치를 정합니다. 현장에서는 보조대가 이동할 때 주변 설비와 간격이 충분한지 확인합니다.",
      ),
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
        "We machine metal parts for assembly jigs and special-purpose machines.",
        "조립 지그와 전용기에 쓰이는 금속 부품을 CNC로 가공합니다.",
      ),
      bi(
        "We review the drawing to identify mating surfaces and fastener locations. We then check the dimensions and hole positions that determine how the parts line up during assembly.",
        "도면에서 부품끼리 맞닿는 면과 체결 위치를 확인합니다. 조립할 때 부품의 위치를 결정하는 기준 치수와 구멍 위치를 점검합니다.",
      ),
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
        "가공한 엔진·변속기 하우징을 보관하거나 운반할 때 쓰는 전용 팔레트입니다.",
      ),
      bi(
        "Polyurethane rests support the housing at specific contact points. We set their height and spacing to suit the housing’s centre of gravity and the direction of lift.",
        "하우징이 팔레트에 닿는 곳에 우레탄 받침을 설치합니다. 하우징의 무게중심과 들어 올리는 방향을 고려해 받침의 높이와 간격을 정합니다.",
      ),
    ),
    image: "profile-storage.jpg",
    alt: bi(
      "Storage pallet fitted with green polyurethane rests",
      "초록색 우레탄 받침이 부착된 보관용 팔레트",
    ),
    visible: true,
  },
];

export type Seo = { title: Text; description: Text };
export type Content = {
  copy: typeof labels;
  company: typeof company;
  services: Item[];
  products: Item[];
  projects: Item[];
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
  aboutImage: "profile-chennai.jpg",
  aboutAlt: bi("Art FM Autotech India factory in Chennai", "아트에프엠 인도 첸나이 공장 외관"),
  factoryImage: "profile-assembly.jpg",
  factoryAlt: bi(
    "Conveyor rails and drive shafts being assembled at the Chennai factory",
    "첸나이 공장에서 조립 중인 컨베이어의 레일과 구동축",
  ),
  showChennaiMap: true,
  showClientLogos: true,
  seo: {
    home: { title: labels.headline, description: labels.intro },
    about: {
      title: labels.aboutTitle,
      description: bi(
        "Learn about Art FM’s head office in Siheung, South Korea, our factory in Chennai, India, and the equipment we build for automotive production lines.",
        "아트에프엠의 경기도 시흥 본사와 인도 첸나이 공장을 소개합니다. 회사 연혁과 주요 고객사, 첸나이 공장 위치를 확인하세요.",
      ),
    },
    services: { title: labels.serviceTitle, description: labels.serviceIntro },
    projects: {
      title: labels.planning,
      description: bi(
        "Explore assembly jigs, engine pallets, nutrunners, leak testers and other equipment for automotive production lines.",
        "자동차 생산라인에서 사용하는 조립 지그, 엔진 팔레트, 너트러너, 누설 시험기 등 설비와 치공구의 용도를 확인하세요.",
      ),
    },
    contact: {
      title: labels.contactTitle,
      description: bi(
        "Contact Art FM about automating parts handling, assembly or inspection on your production line. Include the parts you work with and what you want to change.",
        "부품 이송, 조립, 검사 공정의 자동화를 아트에프엠에 문의하세요. 현재 작업 방식과 개선하고 싶은 점을 알려 주세요.",
      ),
    },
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
  volumeWarning: boolean;
  smtp: boolean;
  indexing: boolean;
};
