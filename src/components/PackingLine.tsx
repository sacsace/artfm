import { frontFace, rightFace, ink, red, shade } from "./FactoryLine";
import { translate, type frame } from "./cellGeometry";

type Pose = ReturnType<typeof frame>;

// The side line runs down the other isometric axis. Its belt sits 59 units
// above the floor, at the same height as the inspection conveyor.
function Belt() {
  return (
    <g transform="translate(-77 453.5)">
      <path d="M-34 59L264-90L308-68L10 81Z" fill="#d5e6ef" stroke="none" />
      {[0, 123, 240].map((x) => (
        <g key={x} transform={translate(x, -x / 2)}>
          {[-24, 24].map((side) => (
            <g key={side} transform={translate(side, side / 2)}>
              <ellipse cy="59" rx="8" ry="3.5" fill={shade} />
              <path d="M-4 0V58L0 60L4 58V0Z" fill="white" />
              <path d="M0 12V59" stroke="#9cb0ba" />
            </g>
          ))}
        </g>
      ))}
      <path d="M-34-17L243-155.5L311-121.5L34 17Z" fill="white" />
      <path d="M-34-17L34 17V32L-34-2Z" fill="white" />
      <path d="M34 17L311-121.5V-106.5L34 32Z" fill={shade} />
      <path d="M-28-17L244-153L305-122.5L33 13.5Z" fill="#f1f6fa" stroke="#99afbb" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <path
          key={i}
          transform={translate(i * 26, -13 * i)}
          d="M-10-26L51 4.5"
          stroke="#adc1cb"
          strokeWidth="0.56"
        />
      ))}
      <path d="M39 22L270-93.5M-26-6L22 18" fill="none" stroke="#98b4c3" />
      <path d="M49 21L73 9M83 4L89 1" stroke={red} strokeWidth="1.8" />
    </g>
  );
}

function Feeder() {
  return (
    <g transform="translate(194 318)">
      <path d="M-56-28L-56-107L56-51V28L43 21.5V-43L-43-86V-21.5Z" fill="white" />
      <path d="M-56-107L10-140L122-84L56-51Z" fill="white" />
      <path d="M56-51L122-84V54L56 87Z" fill={shade} />
      <path d="M-45-88L44-43.5V19L37 15.5V-40L-45-81Z" fill="#b3c9d4" />
      <path d="M-51-98L50-47" stroke={red} strokeWidth="1.6" />
      <g transform={rightFace(56, 87)}>
        <rect x="8" y="-120" width="50" height="52" rx="2" fill="white" />
        <rect x="14" y="-114" width="38" height="27" fill="#325b6c" />
        <path d="M19-107H44M19-100H34M19-94H38" stroke="#acf0ef" />
        <circle cx="19" cy="-77" r="4" fill={red} />
        <circle cx="32" cy="-77" r="3" fill="#22a085" />
        <path d="M8-21H43M8-16H43M8-11H43" stroke="#95adbb" />
      </g>
      <path d="M32-110V-138" strokeWidth="1.5" />
      <rect x="27" y="-160" width="10" height="23" rx="2" fill="white" />
      <path d="M28-156H36M28-149H36" stroke="#ccdae1" strokeWidth="4" />
      <path d="M28-142H36" stroke="#009b86" strokeWidth="4" />
    </g>
  );
}

export function PackingLine({ pose }: { pose: Pose }) {
  return (
    <g id="packing-line">
      <path d="M-28 565L300 729" strokeDasharray="8 9" stroke="#c86c4c" strokeWidth="1.05" />
      <path d="M130 348L252 409L327 372L205 311Z" fill="#cbdfe9" stroke="none" />
      <path d="M138 290L250 346V405L138 349Z" fill="white" />
      <path d="M138 290L250 346V301L138 245Z" fill="#9cb4c1" />
      <Belt />
      <clipPath id="fm-feeder">
        <path d="M0 225H237V420H0Z" />
      </clipPath>
      <g clipPath="url(#fm-feeder)">
        <g id="plan-queue" transform={pose.transforms.queue}>
          <use href="#fm-box" x="272" y="279" />
          <use href="#fm-box" x="194" y="318" />
          <use href="#fm-box" x="116" y="357" />
        </g>
      </g>
      <Feeder />
      <use id="plan-shuttle" href="#fm-cart" transform={pose.transforms.shuttle} />
      <use id="plan-load" href="#fm-box" transform={pose.transforms.load} opacity={pose.loaded} />
      <use id="plan-carton" href="#fm-box" transform={pose.transforms.carton} />
    </g>
  );
}

export function ReceivingStation({ pose }: { pose: Pose }) {
  return (
    <g transform="translate(210 748)">
      <path d="M-14 0L106 60L248-11L122-74Z" fill="#cadfe9" stroke="none" />
      <path d="M0-117L124-179L234-124L110-62Z" fill="white" />
      <g transform={frontFace(0, 0)}>
        <rect y="-117" width="110" height="116" fill="white" />
        <path d="M0-9H110V0H0Z" fill="#b3cad6" />
        <rect x="10" y="-101" width="90" height="60" rx="2" fill={shade} />
        <rect x="15" y="-96" width="80" height="50" fill={ink} />
        <path d="M19-51H92M36-95V-54M75-95V-54" stroke="#bdd7e2" fill="none" strokeWidth="1.5" />
        <path d="M25-56L47-94H66L44-56ZM50-56L72-94H79L57-56Z" stroke="none" fill="#648596" />
        <path d="M8-110H101" stroke={red} strokeWidth="1.7" />
        <path d="M12-21H38M12-26H38M12-31H38" stroke="#9bb2bf" />
        <circle id="plan-dock" cx="89" cy="-26" r="5" fill={pose.dock} />
      </g>
      <g transform={rightFace(110, 55)}>
        <rect y="-117" width="124" height="116" fill={shade} />
        <path d="M0-9H124V0H0Z" fill="#abbfc9" />
        <path d="M9-9V-105H114V-9M61-105V-9" stroke="#8ea6b3" fill="none" />
        <path d="M54-60V-46M68-60V-46" strokeWidth="1.5" />
        <path d="M79-96H106M79-91H106M79-86H106" stroke="#94aebc" />
      </g>
      <path d="M48-119L111-150L142-135L79-104Z" fill={shade} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} transform={translate(5 * i, i * 2.5)} d="M57-118L110-144" stroke="#91adba" />
      ))}
    </g>
  );
}
