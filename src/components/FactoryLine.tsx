import { iso, translate, shoulderA, type frame } from "./cellGeometry";

type Pose = ReturnType<typeof frame>;
export const ink = "#526b78";
export const red = "#ed5932";
export const shade = "#e6f0f5";
const dark = "#597785";
const seq = (count: number) => Array.from({ length: count }, (_, i) => i);

// Coordinates on the two vertical faces of the isometric drawing.
export const rightFace = (x: number, y: number) => `matrix(1 -.5 0 1 ${x} ${y})`;
export const frontFace = (x: number, y: number) => `matrix(1 .5 0 1 ${x} ${y})`;
function Bay({ side = false, pose }: { side?: boolean; pose: Pose }) {
  return (
    <g transform={side ? rightFace(713, 390.5) : frontFace(416, 252)}>
      <path d="M-5 0V-119H119V0" fill="#fff" />
      <path d="M0 0V-114H114V0" fill="#abc2ce" />
      <path d="M5 0V-110H109V0" fill="#728f9c" />
      <path d="M5 0V-110H109V-102H13V0" fill={ink} />
      <g clipPath="url(#fm-bay)">
        <g
          id={side ? "plan-shutter" : "plan-gate"}
          transform={side ? pose.transforms.shutter : pose.transforms.gate}
        >
          <path d="M0-115H114V-3H0Z" fill="#f4f9fc" />
          {seq(11).map((i) => (
            <path key={i} d={`M0 ${-104 + i * 9}h114`} stroke="#98aeb8" strokeWidth="0.5" />
          ))}
          <path d="M0-7H114V-4H0Z" fill={red} stroke="none" />
        </g>
      </g>
      <path d="M-9-119V-127H122V-119Z" fill="white" />
      <path d="M-9-122H122" stroke={red} strokeWidth="1.7" />
      {[0, 114].map((x) => (
        <g key={x} transform={translate(x, 0)}>
          <path d="M-4 1V-36H4V1Z" fill="white" />
          <path d="M-3-29H3 M-3-17H3" stroke={red} strokeWidth="2.3" />
        </g>
      ))}
    </g>
  );
}
function Warehouse({ pose }: { pose: Pose }) {
  return (
    <g id="warehouse">
      <path d="M374 246L704 414 887 322 562 166Z" fill="#ccdee8" stroke="none" />
      <g transform={frontFace(398, 243)}>
        <path d="M0 0V-165H305V0Z" fill="white" />
        <path d="M0-165H305V-155H0Z" fill={shade} />
        <path d="M144-8H305V0H144Z" fill="#bbd0da" />
        {seq(9).map((i) => (
          <path key={i} d={`M${151 + i * 18}-154V-9`} stroke="#e1ebef" />
        ))}
        <text x="162" y="-105" fontWeight="750" fontSize="32" fill="#095777" letterSpacing="-1" stroke="none">
          ART FM
        </text>
        <path d="M164-91H282" stroke={red} strokeWidth="1.3" />
        <rect x="164" y="-76" width="117" height="31" fill={shade} />
        {seq(5).map((i) => (
          <g key={i} transform={translate(167 + i * 23, -73)}>
            <rect width="19" height="25" fill="#bad3df" strokeWidth="0.54" />
            <path d="M3 19L13 3M9 20L17 7" stroke="white" strokeWidth="0.64" />
          </g>
        ))}
        <rect x="138" y="-85" width="10" height="19" fill={red} />
      </g>
      <g transform={rightFace(703, 395.5)}>
        <path d="M0 0V-165L76-188L152-165V0Z" fill={shade} />
        <path d="M0-158L76-182L152-158" fill="none" stroke="#b2cbd6" strokeWidth="2.3" />
        <rect x="43" y="-157" width="52" height="16" fill="#fff" />
        <path d="M48-152H90M48-147H90" stroke={dark} />
      </g>
      <Bay pose={pose} />
      <Bay pose={pose} side />
      <path d="M389 74L465 13L541-2L862 158.5L786 173.5L710 234.5Z" fill="white" />
      <path d="M389 74L710 234.5V242L389 81Z" fill={shade} />
      <path d="M710 234.5L786 173.5L862 158.5V165L786 180L710 242Z" fill="#fff" />
      {seq(11).map((i) => (
        <path
          key={i}
          transform={translate(26.75 * (i + 1), 13.375 * (i + 1))}
          d="M389 74L465 13L541-2"
          stroke="#a7bbc4"
          strokeWidth="0.54"
          fill="none"
        />
      ))}
      <path d="M465 13L786 173.5" stroke={ink} />
    </g>
  );
}

function Rack() {
  return (
    <g id="storage-rack" transform="translate(-210 260) scale(.82)">
      <path d="M-7 1L169-87L231-58L53 33Z" stroke="none" fill="#c0d6e1" />
      {[0, 84, 168].map((x) => (
        <path key={x} transform={translate(x, -x / 2)} d="M0 0V-159H5V0Z" fill={shade} />
      ))}
      {[0, -52, -104].map((level) => (
        <g key={level} transform={translate(0, level)}>
          <path d="M0-9L168-93L220-67L52 17Z" fill="#eff6fa" />
          <path d="M52 17L220-67V-61L52 23ZM52 17L0-9V-3L52 23Z" fill="white" />
          <path d="M52 20L220-64" fill="none" stroke={red} strokeWidth="1.3" />
          {seq(4).map((i) =>
            level === -52 && i === 2 ? null : (
              <use key={i} href="#fm-box" transform={translate(47 + 42 * i, -6.5 - 21 * i)} />
            ),
          )}
        </g>
      ))}
      {[0, 84, 168].map((x) => (
        <g key={x} transform={translate(x, -x / 2)}>
          <path d="M0-159L5-161L57-135L52-133Z" fill="white" />
          <path d="M52 26V-133L57-135V23Z" fill="white" />
          <path d="M47 23V-135L52-133V26Z" fill={shade} />
          <path d="M46 23H57" strokeWidth="1.7" />
        </g>
      ))}
      <path
        d="M0 0V-159M0-159L52-133L220-217M0-159L168-243L220-217M1-148L47 16M1-6L47-123"
        strokeWidth="0.74"
        fill="none"
      />
    </g>
  );
}

function Conveyor() {
  return (
    <g id="conveyor">
      <path d="M333 429L609 567L692 526L416 388Z" fill="#d4e5ee" stroke="none" />
      {[225, 338, 468].map((x) => (
        <g key={x}>
          {[326, 374].map((y) => (
            <g key={y} transform={iso(x, y)}>
              <path d="M-7 0L0 4L7 0L0-4Z" fill={dark} />
              <path d="M-4-1V-58H4V-1L0 1Z" fill="white" />
              <path d="M0 0V-56" strokeWidth="0.5" />
            </g>
          ))}
        </g>
      ))}
      <g transform={iso(207, 350, 59)}>
        <path d="M-32 16L32-16L310 123L246 155Z" fill={shade} />
        <path d="M-32 16L246 155V168L-32 29Z" fill="white" />
        <path d="M246 155L310 123V136L246 168Z" fill="#c6d9e2" />
        {seq(25).map((i) => (
          <g key={i} transform={translate(8 + 10.85 * i, 4 + 5.425 * i)}>
            <path d="M-27 13.5L27-13.5" strokeWidth="6" stroke="#a3b6c0" strokeLinecap="round" />
            <path d="M-27 13.15L27-13.85" strokeWidth="5" stroke="white" strokeLinecap="round" />
          </g>
        ))}
        <path d="M-26 27L212 146" strokeWidth="0.74" stroke="#a7beca" />
        <path d="M228 152L242 159" strokeWidth="1.7" stroke={red} />
        {[0, 112, 241].map((n) => (
          <circle key={n} cx={n - 13} cy={32 + n * 0.5} r="2.5" fill={ink} />
        ))}
      </g>
    </g>
  );
}
export function FactoryLine({ pose }: { pose: Pose }) {
  return (
    <>
      <path
        d="M473 281L305 364.5 M706 590L966 460L770 362"
        stroke="#ce603d"
        strokeWidth="1.1"
        strokeDasharray="9 9"
        fill="none"
      />
      <path
        d="M305 364.5L268 383L388 443M621 547L706 590"
        stroke="#a0bcca"
        strokeWidth="0.7"
        strokeDasharray="5 6"
        fill="none"
      />
      <Rack />
      <Warehouse pose={pose} />
      <use href="#fm-base" x={shoulderA[0]} y={shoulderA[1] + 70} />
      <Conveyor />
    </>
  );
}
