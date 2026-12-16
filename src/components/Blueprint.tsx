import { FactoryLine, frontFace, rightFace, ink, red, shade } from "./FactoryLine";
import { PackingLine, ReceivingStation } from "./PackingLine";
import { shoulderA, shoulderB, shoulderC, type frame } from "./cellGeometry";
type Pose = ReturnType<typeof frame>;

function Symbols() {
  return (
    <defs>
      <clipPath id="fm-bay">
        <rect x="0" y="-114" width="114" height="114" />
      </clipPath>
      <clipPath id="fm-receive">
        <path d="M0-10H530V310H1040V700H0Z" />
      </clipPath>
      <clipPath id="fm-dispatch">
        <path d="M713 0H1040V700H0V420H713Z" />
      </clipPath>
      <g id="fm-box">
        <path d="M-32-36L0-52L32-36L0-20Z" fill="white" />
        <path d="M-32-36L0-20V16L-32 0Z" fill="#f8fafb" />
        <path d="M0-20L32-36V0L0 16Z" fill={shade} />
        <path d="M-19-42.5L-14-45L18-29V-23L13-20.5V-26.5Z" fill={red} stroke="none" />
        <path d="M-28-29L-18-24V-17L-28-22Z" fill="#a7bfca" stroke="none" />
      </g>
      <g id="fm-cart">
        <path d="M-68 1L0 35L68 1L0-33Z" fill="#c8dce6" stroke="none" />
        <path d="M-55-4L0 23.5L55-4V-13L0 14.5L-55-13Z" fill={ink} />
        <path
          d="M-57-16L-7-41Q0-45 7-41L57-16Q63-13 57-10L7 15Q0 18-7 15L-57-10Q-63-13-57-16Z"
          transform="translate(0 -12)"
          fill="white"
        />
        <path d="M-60-25L0 5L60-25V-11L0 19L-60-11Z" fill="white" />
        <path d="M0 5L60-25V-11L0 19Z" fill={shade} />
        <path d="M-59-17L0 12L59-17" strokeWidth="1.7" stroke={red} fill="none" />
        <path d="M-43-26L0-47.5L43-26L0-4.5Z" fill="#bed3dd" strokeWidth="0.64" />
        <path d="M-39-26L0-45.5L39-26L0-6.5Z" fill="white" strokeWidth="0.5" />
        <g transform={frontFace(-53, -20)}>
          <rect width="11" height="6" rx="2" fill="#007c7b" />
          <rect x="25" width="14" height="6" rx="2" fill={ink} />
        </g>
        <path d="M12 4L23-1M41-10L52-15" stroke={ink} strokeWidth="2" strokeLinecap="round" />
      </g>
      <g id="fm-base">
        <path d="M-63 1L0 33L63 1L0-30Z" stroke="none" fill="#cedee7" />
        <path d="M-54-7L0-34L54-7L0 20Z" fill="#fff" />
        <path d="M-54-7L0 20V27L-54 0Z" fill="white" />
        <path d="M0 20L54-7V0L0 27Z" fill={shade} />
        <path d="M-32-17V-10A32 15 0 0 0 32-10V-17Z" fill={shade} />
        <ellipse cy="-17" rx="32" ry="15" fill="white" />
        <path d="M-25-18L-18-43H18L25-18A25 12 0 0 1-25-18Z" fill="#fff" />
        <path d="M-21-40V-46H21V-40A21 9 0 0 1-21-40Z" fill={red} />
        <ellipse cy="-46" rx="21" ry="9" fill="white" />
        <path d="M-15-44L-18-65L16-68L15-44Q0-34-15-44Z" fill={shade} />
      </g>
      <g id="fm-hub">
        <circle r="16.5" cx="3" cy="2" fill={shade} />
        <circle r="16" fill="white" />
        <circle r="10" fill="#ecf2f5" />
        <circle r="5" fill={red} stroke="none" />
      </g>
    </defs>
  );
}

const bases = { plan: shoulderA, pack: shoulderB, transfer: shoulderC };
function Manipulator({ pose, station }: { pose: Pose["first"]; station: keyof typeof bases }) {
  const id = station + "-";
  const [x, y] = bases[station];
  return (
    <g>
      {station !== "plan" && <use href="#fm-base" x={x} y={y + 70} />}
      <g id={id + "upper"} transform={pose.upper}>
        <path d="M-3-16L103-12L121-6V12L3 22L-6 13Z" fill={shade} />
        <path d="M0-18L116-12V10L0 17Z" fill="white" />
        <path d="M23-5L93-3.5V-0.5L23 1Z" fill={red} stroke="none" />
        <path d="M23 11L85 7" stroke="#96aebb" />
      </g>
      <use href="#fm-hub" x={x} y={y} />
      <g id={id + "lower"} transform={pose.lower}>
        <path d="M-3-9L105-15V16L-3 12Z" fill={shade} />
        <path d="M0-9L108-16V10L0 8Z" fill="white" />
        <path d="M21-10L28-11V9L21 8Z" fill={red} stroke="none" />
        <path d="M41-4L82-7M41 1L82-1" stroke="#9aafbb" />
      </g>
      <use id={id + "elbow"} href="#fm-hub" transform={pose.elbow} />
      <g id={id + "wrist"} transform={pose.wrist}>
        <path d="M-7 3V19H7V3Z" fill={shade} />
        <circle r="11" fill="white" />
        <circle r="5" fill={red} />
        <path d="M-35 19L-26 14H30L35 19V24H-35Z" fill="white" />
        <path d="M-34 22H34" stroke={ink} strokeWidth="1.3" />
        <g id={id + "left"} transform={pose.left}>
          <path d="M-35 22H-30V44H-35Z" fill={ink} />
          <path d="M-34.5 25H-30.5V31H-34.5Z" stroke="none" fill={red} />
        </g>
        <g id={id + "right"} transform={pose.right}>
          <path d="M30 22H35V44H30Z" fill={ink} />
          <path d="M30.5 25H34.5V31H30.5Z" stroke="none" fill={red} />
        </g>
      </g>
    </g>
  );
}

function Inspection({ pose }: { pose: Pose }) {
  return (
    <>
      <g transform="translate(563 460)">
        <path d="M-14 0L0-7L14 0L0 7Z" fill={shade} />
        <path d="M-5 0V-158H5V0L0 3Z" fill="white" />
        <path d="M0 0V-157" stroke="#a2bac7" />
        <path d="M-55-141L-1-168L8-163L-46-136Z" fill="white" />
        <path d="M-46-136L8-163V-154L-46-127Z" fill={shade} />
        <path d="M-67-137L-50-146L-34-138L-51-129Z" fill="white" />
        <path d="M-67-137L-51-129V-107L-67-115Z" fill="white" />
        <path d="M-51-129L-34-138V-116L-51-107Z" fill={shade} />
        <ellipse cx="-53" cy="-110" rx="9" ry="5" fill={ink} />
        <path d="M-63-129L-55-125" strokeWidth="1.3" stroke={red} />
      </g>
      <g transform={rightFace(585, 364)}>
        <rect x="-6" y="-47" width="70" height="46" fill={shade} rx="3" />
        <rect x="-2" y="-43" width="62" height="38" rx="2" fill="#254652" />
        <g id="plan-monitor" opacity={1 - pose.ok} stroke="#a0cddd" fill="none">
          <path d="M6-30V-36H16M42-36H51V-30M51-18V-12H42M16-12H6V-18" />
          <circle cx="29" cy="-24" r="8" />
          <path d="M15-24H43" stroke={red} />
        </g>
        <g id="plan-ok" opacity={pose.ok}>
          <path d="M5-23L11-17L21-31" stroke="#83e8c5" strokeWidth="1.7" fill="none" />
          <text fill="white" stroke="none" x="25" y="-17" fontWeight="750" fontSize="20">
            OK
          </text>
        </g>
      </g>
      <path d="M586 363V408L562 420" fill="none" strokeWidth="2" />
    </>
  );
}

function Pallet() {
  return (
    <g transform="translate(885 640) scale(.92)">
      <path d="M-89 3L3 49L90 5L2-41Z" fill="#cadee8" stroke="none" />
      <path d="M-80-8L0-48L80-8L0 32Z" fill="white" />
      <path d="M-80-8L0 32V41L-80 1Z" fill={shade} />
      <path d="M0 32L80-8V1L0 41Z" fill="white" />
      <path d="M12 32L32 22M52 12L72 2M-12 32L-32 22M-52 12L-72 2" strokeWidth="2" />
      {[-8, -44].map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <use href="#fm-box" y="-19" />
          <use href="#fm-box" x="-37" />
          <use href="#fm-box" x="37" />
          {y === -8 && <use href="#fm-box" y="19" />}
        </g>
      ))}
    </g>
  );
}

function Operator() {
  return (
    <g transform="translate(166 550) scale(.9)">
      <ellipse cx="2" cy="-1" rx="38" ry="11" stroke="none" fill="#cbdee7" />
      <path d="M-21-12L-8-12L3-7Q6-2 2 0L-15 2L-22-2ZM5-8L18-9L28-5Q32 1 28 3L10 6L5 3Z" fill={ink} />
      <path d="M-18-76L16-78L19-42L18-9Q13-4 3-7L0-38L-4-55L-7-12Q-14-8-23-13Z" fill="#ecf4f7" />
      <path d="M-14-54L-15-16M12-43V-14M-21-23L-8-21M3-17L18-19" fill="none" stroke="#a4bac5" />
      <path d="M-18-118L-10-125L6-125L17-117L24-95L36-104L43-92L23-78L15-82L19-68Q0-60-22-70L-23-107Q-23-115-18-118Z" />
      <path d="M-21-102Q-12-95 3-98L3-94Q-10-92-21-98Z" fill={red} stroke="none" />
      <path d="M-20-79Q-8-72 15-77M-8-117L-5-104" fill="none" stroke="#a4bac5" />
      <path d="M-10-139L-10-124L1-119L7-125L13-127L14-138Z" fill="#e0edf3" />
      <path d="M-12-142L-10-130L-5-126L-2-133L6-134L9-140Z" fill={ink} />
      <path d="M-15-141Q-15-155-1-156Q11-157 14-144L19-141Q20-138 14-137L-13-136Z" fill="#ffc443" />
      <path d="M-14-141H14M-4-155Q1-153 1-145" stroke="#bd7916" fill="none" />
      <path d="M20-91L32-116L52-110L38-85Z" fill="#426779" />
      <path d="M26-95L33-110L46-106L37-91Z" fill="#b4dce7" stroke="none" />
      <path d="M7-115Q17-119 20-109L23-93L34-96L38-85L19-79Q12-78 10-88L5-103" fill="#fff" />
      <path d="M33-96L37-100L41-99L42-90L37-85Z" fill={shade} />
    </g>
  );
}

export function Blueprint({ pose }: { pose: Pose }) {
  return (
    <g
      id="cell-drawing"
      fill="white"
      stroke={ink}
      strokeWidth="0.74"
      strokeLinecap="round"
      strokeLinejoin="round"
      pointerEvents="none"
    >
      <Symbols />
      <FactoryLine pose={pose} />
      <Inspection pose={pose} />
      <g clipPath="url(#fm-receive)">
        <use id="plan-stock" href="#fm-cart" transform={pose.transforms.stock} />
      </g>
      <g clipPath="url(#fm-dispatch)">
        <use id="plan-dispatch" href="#fm-cart" transform={pose.transforms.dispatch} />
        <use id="plan-packed" href="#fm-box" transform={pose.transforms.packed} opacity={pose.packed} />
      </g>
      <g clipPath="url(#fm-receive)">
        <use id="plan-piece" href="#fm-box" transform={pose.transforms.piece} />
      </g>
      <g id="plan-scan" opacity={pose.scan} transform="translate(509 396.5)">
        <path d="M0-47L-32 0L0 16L32 0Z" stroke="none" fill="#17adc2" opacity=".27" />
        <path
          id="plan-stripe"
          transform={pose.transforms.stripe}
          d="M-16 8L16-8"
          strokeWidth="2.1"
          stroke="#007e88"
        />
      </g>
      <Manipulator station="plan" pose={pose.first} />
      <Manipulator station="pack" pose={pose.second} />
      <g transform="translate(342 402)">
        <path d="M-4 0V-59H4V0L0 2Z" fill={shade} />
        <rect x="-9" y="-72" width="18" height="22" rx="3" fill="white" />
        <circle id="plan-sensor" fill={pose.sensor} cy="-61" r="5.5" />
      </g>
      <Pallet />
      <g transform="translate(-94 0)">
        <PackingLine pose={pose} />
        <Manipulator station="transfer" pose={pose.third} />
        <ReceivingStation pose={pose} />
      </g>
      <Operator />
    </g>
  );
}
