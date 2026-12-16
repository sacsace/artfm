import { galleryPose as final, svgNumber, translate as posRail } from "./cellGeometry";

// Orthographic front and side faces share the two conveyor axes.
const count = (n: number) => Array.from({ length: n }, (_, i) => i);
const swatches = {
  steel: ["#858c8f", "#f7f8f8", "#c0c5c8", "#8c949a", "#d5d8da"],
  edge: ["#515b61", "#34393d", "#15191d", "#4b5257"],
  aluminum: ["#e0e5e7", "#fafafa", "#a9afb2"],
  dark: ["#20252a", "#4e5559", "#24282c", "#111418", "#373e44"],
  paint: ["#ff9048", "#ff6915", "#ff5504", "#d54203", "#b43300"],
  band: ["#38949c", "#007e87", "#006971", "#005967", "#004854"],
  ceramic: ["#b6bbc0", "#fcfdff", "#eceff1", "#d2d6db", "#9aa0a7", "#686e77", "#a3a8ab"],
  shell: ["#bec4c7", "#ffffff", "#f1f2f4", "#e2e5ea", "#c8cdd2", "#a3a7ae", "#838b91"],
  shadow: ["#3c4047", "#777d83", "#b0b5bb", "#83878d", "#505862"],
  joint: ["#5e6469", "#34393d", "#23272b", "#12161a"],
  frame: ["#a8afb4", "#f0f1f2", "#c7cdd2"],
  optics: ["#0e151c", "#87949f", "#141b21", "#323c42", "#0b0c10"],
};
function Parts() {
  return (
    <defs>
      {Object.entries(swatches).map(([id, colors]) => (
        <linearGradient
          key={id}
          id={id}
          x2={["shell", "joint", "aluminum", "frame"].includes(id) ? "25%" : "100%"}
          y2={["shell", "joint", "aluminum", "frame"].includes(id) ? "100%" : "0%"}
        >
          {colors.map((color, i) => (
            <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />
          ))}
        </linearGradient>
      ))}
      <radialGradient id="hub" cx="30%" cy="15%" r="88%">
        <stop stopColor="#888e93" />
        <stop offset=".45" stopColor="#3d4248" />
        <stop offset="1" stopColor="#181b20" />
      </radialGradient>
      <filter id="blur" x="-40%" y="-100%" width="190%" height="300%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
      <g id="bolt">
        <circle r="3.1" fill="#f7f8f8" />
        <circle cy="-.65" r="3" fill="url(#edge)" />
        <path d="m-1 0 2-1" stroke="#a8acaf" />
      </g>
      <g id="leg" strokeLinejoin="round" stroke="#383c41" strokeWidth=".8">
        <ellipse cx="0" cy="119" rx="23" ry="9" opacity=".22" stroke="none" />
        <path d="M-16 112v5a16 6 0 1 0 32 0v-5" fill="url(#dark)" />
        <ellipse cy="112" rx="16" ry="6" fill="#555b60" />
        <path d="M-5 100v11q4 5 10 0v-11" fill="url(#steel)" />
        <path d="M-16 14v85l20 7V19" fill="url(#frame)" />
        <path d="M4 19v87l13-8V14" fill="#878f97" />
        <path d="M-13 24v74" stroke="#fff" strokeWidth="2" />
        <path d="M-13 93l14 5 13-7v8l-13 7-14-5Z" fill="#252a2d" />
        <path d="M-14 31l16 6v24L-14 54Z" fill="#969da1" />
        <use href="#bolt" x="-6" y="48" />
      </g>
      <g id="workpiece" strokeLinejoin="round">
        <path d="M-61 4l51 20 72-33-51-17Z" fill="#101314" opacity=".55" />
        <g stroke="#373b3f" strokeWidth="1">
          <path fill="url(#steel)" d="M-53-34V-3L1 17v-31Z" />
          <path fill="#757d83" d="M1 17l51-26v-30L1-14Z" />
          <path fill="url(#aluminum)" d="M-53-34-2-59 52-39 1-14Z" />
          <path fill="url(#steel)" d="M-34-40v6l33 13 34-17v-7" />
          <path fill="#e8eaeb" d="M-34-40-2-56 33-45-1-27Z" />
          <ellipse cy="-42" rx="14" ry="6" fill="url(#edge)" strokeWidth="2" />
          <path d="M-14-40a14 5 0 0 0 28 0" fill="#a9afb2" />
          <path d="M-52-12 1 8l51-26M-52-8 1 12l51-26" fill="none" />
        </g>
        {[-37, -16, 15, 36].map((x, i) => (
          <circle key={i} cx={x} cy={x < 0 ? -12 + x * 0.36 : -13 - x * 0.5} r="3.2" fill="#262c30" />
        ))}
        <path d="M-51-31 0-12" stroke="white" strokeWidth="2" />
      </g>
      <g id="axle">
        <circle r="40" fill="url(#shadow)" stroke="#50565f" />
        <circle cx="-6" cy="-2" r="40" fill="url(#shell)" stroke="#afb4b9" />
        <circle cx="-6" cy="-2" r="33" fill="url(#hub)" stroke="var(--brand-blue)" strokeWidth="4" />
        {count(10).map((i) => (
          <use
            key={i}
            href="#bolt"
            transform={`translate(-6 -2) rotate(${i * 36}) translate(0 -27) scale(.8)`}
          />
        ))}
        <circle cx="-6" cy="-2" r="21" stroke="#101719" fill="url(#steel)" />
        <circle cx="-6" cy="-2" r="17" fill="url(#hub)" stroke="#73767b" />
        <circle cx="-6" cy="-2" r="8" fill="#282d32" stroke="#444b53" />
      </g>
    </defs>
  );
}

function Pedestal() {
  return (
    <g transform="translate(426 236)" strokeLinejoin="round" strokeWidth="1.2" stroke="#3d4142">
      <path d="M-101 70-10 21 106 64 15 115Z" fill="#141b1e" opacity=".25" filter="url(#blur)" />
      <path d="M-100 57v17L14 117 104 69V53" fill="url(#dark)" />
      <path d="M-100 57-8 9 104 53 14 101Z" fill="url(#joint)" />
      {[
        [11, 90],
        [86, 54],
        [-80, 57],
      ].map(([x, y]) => (
        <use key={x} href="#bolt" transform={`translate(${x} ${y}) scale(2 1.6)`} />
      ))}
      <path d="M-69 40v16a69 26 0 0 0 138 0V40" fill="url(#ceramic)" stroke="#8a8e92" />
      <path d="M-66 34v11a66 25 0 0 0 132 0V34" fill="url(#dark)" />
      <path d="M-65 25v11a65 24 0 0 0 130 0V25" fill="url(#band)" stroke="#005060" />
      <ellipse cy="25" rx="65" ry="23" fill="#d1d6db" stroke="white" />
      <path d="M-56 19v8a56 20 0 0 0 112 0V12" fill="url(#shadow)" stroke="#686d75" />
      <path
        d="M-52 21l1-58c0-56 80-75 99-23l11 73c-5 21-69 37-111 8Z"
        fill="url(#ceramic)"
        stroke="#9eabb2"
      />
      <path d="M25-72Q41-65 44-40l9 53-18 11" stroke="#eceff1" fill="none" strokeWidth="2" />
      <path d="M59-27c18 7 13 32 11 52s16 22 24 25" stroke="#22262a" strokeWidth="9" fill="none" />
      <rect x="24" y="-18" width="22" height="22" rx="3" fill="#252b2e" />
      <path d="m28-3 7-12 7 12Z" fill="#ffa117" />
      <path d="M35-11v5" strokeWidth="2" />
      {count(6).map((i) => (
        <use key={i} href="#bolt" x={i * 21 - 53} y={svgNumber(62 + 11 * Math.sin(i * 0.628))} />
      ))}
    </g>
  );
}

function Conveyor() {
  return (
    <>
      <defs>
        <g id="pallet" stroke="#39424a" strokeWidth="1" strokeLinejoin="round">
          <path d="M-84 17v8l88 32 80-44V5" fill="url(#edge)" transform="translate(0 -11)" />
          <path d="m-84 6 80-44 88 32-80 44Z" fill="url(#frame)" />
          <path d="m-65 6 62-34 67 24-62 34Z" fill="url(#aluminum)" />
          {[
            [0, 30],
            [68, -5],
            [-69, 6],
            [0, -30],
          ].map(([x, y]) => (
            <use key={y} href="#bolt" x={x} y={y} />
          ))}
          <path d="m-49 9 15 6m27 9 12 4M22 21l17-10" strokeWidth="3" />
        </g>
        <g id="rail" stroke="#373e42" strokeWidth="1">
          <path d="M0 0h510v31H0Z" fill="url(#aluminum)" />
          <path d="M0 4h510M0 24h510" stroke="#353c41" strokeWidth="3" />
          <path d="M0 8h510M0 28h510" stroke="#fff" />
          <path d="M0 0l22-20h510L510 0Z" fill="#e2e6e7" />
          <path d="M11-10h510" stroke="#2a3033" strokeWidth="9" />
          <path className="chain" d="M11-10h510" stroke="#8e979c" strokeWidth="6" strokeDasharray="7 3" />
          <path d="M11-10h510" stroke="#25292c" strokeWidth="2" strokeDasharray="2 8" className="chain" />
          {count(14).map((i) => (
            <use key={i} href="#bolt" x={i * 35 + 26} y="15" />
          ))}
          {[0, 469].map((x) => (
            <g key={x} transform={posRail(x, 0)}>
              <rect y="-3" width="41" height="41" rx="3" fill="url(#joint)" />
              {[
                [5, 2],
                [36, 2],
                [5, 33],
                [36, 33],
              ].map(([x, y]) => (
                <use key={`${x},${y}`} href="#bolt" x={x} y={y} />
              ))}
              <circle cx="20" cy="17" r="15" fill="url(#dark)" />
              <circle cx="20" cy="17" r="11" fill="url(#steel)" />
              <g transform="translate(20 17)">
                <g className="bearing">
                  <circle r="7" fill="#24282d" />
                  <path d="M0 0v-7" stroke="#f5eee3" strokeWidth="2.7" />
                </g>
              </g>
            </g>
          ))}
        </g>
      </defs>
      <path d="M40 407 539 593 701 511 165 331Z" filter="url(#blur)" opacity=".13" fill="#18202a" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(-108 60)" : ""}>
          <path
            d="m183 298 431 155v21L183 319Z"
            stroke="#8c9198"
            fill="url(#frame)"
            transform="translate(-2 12)"
          />
          {[0, 214, 430].map((x) => (
            <use key={x} href="#leg" x={183 + x} y={245 + x * 0.36} />
          ))}
        </g>
      ))}
      <g transform="matrix(1 .36 0 1 49 296)" strokeLinejoin="round">
        <path d="M0 4 108-94h510L510 4Z" fill="#716f65" />
        <path d="M0 3h510v44H0Z" fill="url(#frame)" stroke="#82868a" />
        {count(7).map((i) => (
          <path key={i} d={`M${i * 68 + 12} 2l98-88h24L${i * 68 + 36} 2Z`} fill="#b4bac2" stroke="#717981" />
        ))}
        <path d="M52-43h500" stroke="#225267" strokeWidth="10" />
        <path d="M52-45h500" stroke="#66aeb4" strokeWidth="2" />
        <use href="#rail" x="88" y="-80" />
        <path d="M27-21h480M75-68h480" stroke="#c3c8cb" strokeWidth="5" />
        <path d="M27-19h480M75-66h480" stroke="#252a2e" strokeWidth="2" />
        {[20, 489].map((x) => (
          <g key={x} transform={posRail(x, 17)}>
            <path d="M0 0 105-95" stroke="#14191c" strokeWidth="17" />
            <path d="M0 0 105-95" stroke="#949da2" strokeWidth="13" />
            <path d="M0-4 105-99" stroke="#f6f8f8" strokeWidth="3" />
            {[26, 78].map((v) => (
              <g key={v} transform={posRail(v, -v * 0.91)}>
                <path d="M-9-11 4-23Q25-24 18 10L6 22Z" fill="url(#dark)" stroke="#23292c" />
                <ellipse rx="15" ry="21" fill="url(#steel)" stroke="#32383c" />
                <ellipse rx="10" ry="15" fill="url(#edge)" stroke="#32383c" />
              </g>
            ))}
          </g>
        ))}
        <use href="#rail" />
      </g>
    </>
  );
}

function Inspection() {
  return (
    <>
      <g transform="translate(609 145)" stroke="#282d31" strokeWidth="1.2">
        <path d="M-5 0v-27H5V0Z" fill="url(#steel)" />
        <path d="M-12-27v-60h24v60Q0-21-12-27Z" fill="url(#dark)" />
        <ellipse cy="-87" rx="12" ry="4" fill="#343a40" />
        <rect x="-11.8" y="-83" width="23.6" height="13" rx="3" fill="#80403a" />
        <rect x="-11.8" y="-66" width="23.6" height="15" rx="3" fill="#866543" />
        <rect x="-11.8" y="-47" width="23.6" height="15" rx="3" fill="#55cd91" />
        <path d="M-6-83v50" stroke="#ffffff" strokeWidth="3" opacity=".4" />
      </g>
      <g transform="matrix(1 .17 0 1 571 245)">
        <path d="M0 0l9-6h110v79l-10 7Z" fill="url(#edge)" stroke="#171b1e" />
        <rect width="110" height="80" rx="3" fill="#353c41" stroke="#12181a" strokeWidth="2" />
        <rect x="6" y="6" width="98" height="60" rx="2" fill="#122228" stroke="#838d92" />
        <g transform="translate(12 18)" stroke="#96aeb6" fill="none">
          <rect width="39" height="35" rx="3" />
          <circle cx="19.5" cy="17" r="10" />
          <path d="M-4 17h46M20-3v41" strokeDasharray="3 2" />
        </g>
        <path d="M60 18h34M60 24h21" stroke="#a5b9be" strokeWidth="2.5" />
        <rect x="60" y="52" width="34" height="4" fill="#7be2b0" />
        <g fill="#84e9b8">
          <text x="60" y="46" fontSize="19" fontWeight="720">
            OK
          </text>
        </g>
        <path d="M8 73h15m3 0h9" stroke="#909899" strokeWidth="3" />
        <circle cx="100" cy="73" r="2" fill="#74cca0" />
      </g>
    </>
  );
}

function Camera() {
  return (
    <g strokeLinejoin="round" stroke="#252a2e" strokeWidth="1.2">
      <g id="cell-post" strokeLinejoin="round" stroke="#252a2e" strokeWidth="1.2">
        <path d="M596 144l16 6 14-8v19l-14 9-16-6Z" fill="url(#steel)" />
        <path d="M596 144l14-7 16 5-14 8Z" fill="url(#aluminum)" />
        <ellipse cx="610" cy="143" rx="7" ry="3" fill="url(#dark)" />
        <path d="M596 346v48l16 6 14-8v-48Z" fill="url(#steel)" />
        <path d="M612 355v41m-9-44v42m16-43v43" strokeWidth="2.4" />
        <path d="m584 381 29 10 24-13v16l-24 14-29-11Z" fill="url(#joint)" />
        <use href="#bolt" x="596" y="393" />
        <use href="#bolt" x="623" y="393" />
        <path d="m596 359 16 6V168l-16-6Z" fill="url(#aluminum)" />
        <path d="m612 365 14-8V160l-14 8Z" fill="#81878c" />
        <path d="M602 166v195m5 2V167m10 0v193m5-197v193" strokeWidth="2.4" />
        <path d="m584 334 29 10 24-13v30l-24 14-29-11Z" fill="url(#edge)" />
        <use href="#bolt" x="596" y="350" />
        <use href="#bolt" x="623" y="350" />
        <path d="m584 334 12-6v10Zm42-8 11 5-11 6" fill="#757b7e" />
      </g>
      <path d="M530 213 626 161v-16l-96 52Z" fill="#838a91" />
      <path d="M510 190 606 138 626 145 530 197Z" fill="url(#aluminum)" />
      <path d="M530 205 625 153m-109 38 96-51m-89 54 96-51" strokeWidth="2.4" />
      <path d="M514 173c20-36 108-72 119 8v115q0 24-8 36" stroke="#292e32" strokeWidth="5" fill="none" />
      <path d="M514 173c20-36 108-72 119 8v115q0 24-8 36" stroke="#85898b" strokeWidth="1.3" fill="none" />
      <g transform="translate(516 212)">
        <path d="M-28-33v49l35 13 27-16v-49L0-48Z" fill="url(#joint)" />
        <path d="M-28-33 7-20l27-16L0-48Z" fill="#686e72" />
        <path d="M7-20v48l27-15v-49Z" fill="#202428" />
        <rect x="-8" y="-48" width="14" height="13" rx="2" fill="url(#dark)" />
        <path d="M-26-28 4-17V20L-26 9Z" fill="#42484d" />
        <path d="M-24-22 2-13" stroke="#ff6312" strokeWidth="4" />
        <path d="m-22-9 18 6m-18-2 18 6" stroke="#a5a9aa" />
        <path d="m13-10 13-7m-13 13 13-7M13 2 26-5m-13 13 13-7" stroke="#464d53" strokeWidth="3" />
        <path d="M-16 20v33a16 6 0 0 0 32 0V20" fill="url(#dark)" />
        {[26, 31, 37, 48, 53].map((y, i) => (
          <path
            key={i}
            d={`M-17 ${y}a17 5 0 0 0 34 0`}
            stroke={i === 2 ? "#fd6510" : "#111518"}
            strokeWidth="3"
            fill="none"
          />
        ))}
        <ellipse cy="55" rx="16" ry="6" fill="url(#optics)" />
        <ellipse cy="55" rx="9" ry="3" fill="#161a1b" />
      </g>
    </g>
  );
}

function Arm() {
  return (
    <>
      <g transform={final.upper}>
        <path d="M-12-46 154-37 179 32 5 50Z" fill="url(#shadow)" stroke="#596069" />
        <path
          d="M-14-38Q19-49 118-41L179-33 170 29 126 34Q64 40-5 39Z"
          fill="url(#shell)"
          stroke="#a9afb3"
          strokeWidth="1.4"
        />
        <path d="m38-23 89 1 13 12-5 23-11 7-85 4Z" fill="url(#shell)" stroke="#a5abb2" strokeWidth="1" />
        <path d="M46 33 126 28" stroke="#f7f9fb" strokeWidth="2" />
        <path d="M62-10h38v19H62Z" fill="#21262b" />
        <path d="M68-5h25M68 0h25m-25 4h15" stroke="#bfc3c5" strokeWidth="2" />
        <path d="M79 36v10h60V32" fill="url(#dark)" stroke="#15181a" />
      </g>
      <use href="#axle" transform="translate(417 209) scale(1.11)" />
      <g transform={final.lower}>
        <path d="M-4-23 111-39 168-38 185 22 143 38 0 29Z" fill="url(#shadow)" stroke="#596069" />
        <path
          d="M-8-24 117-39 168-34 169 28 118 31-4 21Z"
          fill="url(#shell)"
          stroke="#a9afb3"
          strokeWidth="1.5"
        />
        <path d="M21-23 126-35" stroke="#ffffff" strokeWidth="2" />
        <path d="M21 18 121 25" stroke="#9caaaf" strokeWidth="1" />
        <path d="M44-26v46" stroke="var(--brand-blue)" strokeWidth="6" />
        <path d="M51-27v48" stroke="var(--brand-teal)" strokeWidth="4" />
        <text x="63" y="4" fontWeight="780" letterSpacing="-.55" fontSize="13" fill="var(--brand-type)">
          ART FM
        </text>
        <use href="#bolt" x="60" y="14" />
        <use href="#bolt" x="60" y="-21" />
      </g>
      <g transform={final.elbow}>
        <use href="#axle" transform="scale(.97)" />
      </g>
      <g fill="none" strokeLinecap="round">
        <path d={final.cable} stroke="#191c20" strokeWidth="12" />
        <path d={final.cable} stroke="#4c5054" strokeWidth="9" strokeDasharray="1.1 2" />
        <path d={final.cable} transform="translate(-2 -3)" stroke="#a7acb1" strokeWidth="1.5" opacity=".65" />
      </g>
      <g transform={final.wrist}>
        <path d="M-20 0v35a20 7 0 0 0 40 0V0" fill="url(#paint)" stroke="#aa3000" />
        <use href="#axle" transform="scale(.64)" />
        <path d="M-17 32v12a17 6 0 0 0 34 0V32a17 6 0 0 1-34 0" fill="url(#dark)" />
        <path d="M-11 45v17h22V45a11 4 0 0 1-22 0" fill="url(#steel)" stroke="#414345" />
        <g stroke="#16191c">
          <path d="m-35 48 19-8 53 19-19 9Z" fill="#656c70" transform="translate(8 8)" />
          <path d="M-27 56v14l53 20V76ZM26 76l19-9v14L26 90Z" fill="url(#edge)" />
          <path d="M-26 68v20l7 3V74l9-1v-6Z" fill="url(#steel)" />
          <path d="M29 86v18l7-4V80l-12-2v8Z" fill="url(#steel)" />
        </g>
      </g>
    </>
  );
}

export function GalleryArt() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <Parts />
      <defs>
        <g id="cell-equipment">
          <g id="cell-base">
            <Pedestal />
          </g>
          <g id="cell-line">
            <Conveyor />
            <use transform={final.supply} href="#pallet" />
            <use transform={final.carrier} href="#pallet" />
            <g transform="translate(238 380)">
              <g>
                <path d="M-7 0v-29h14V0" fill="url(#steel)" stroke="#24292d" />
                <rect x="-12" y="-32" width="24" height="8" fill="#35404a" rx="2" />
              </g>
              <rect x="-11" y="-19" width="22" height="32" fill="url(#edge)" rx="3" />
              <use href="#bolt" y="4" />
            </g>
            <ellipse
              transform={final.piece}
              opacity=".23"
              rx="56"
              ry="17"
              fill="#101519"
              filter="url(#blur)"
            />
            <use transform={final.piece} href="#workpiece" />
            <g transform="translate(182 337)">
              <path d="M-7 20v-76l18 7v76Z" fill="url(#dark)" />
              <path d="M11 27l7-5v-75l-7 4" fill="#595d61" />
              <rect x="-9" y="-60" width="24" height="21" rx="3" fill="#24292d" />
              <rect x="-6" y="-57" width="18" height="8" rx="2" fill="#272c2f" />
              <circle cx="3" cy="-44" r="3" fill="#fc681a" />
              <use href="#bolt" x="3" y="13" />
            </g>
          </g>
          <g id="cell-arm">
            <Arm />
          </g>
          <g id="cell-camera">
            <Camera />
          </g>
          <g id="cell-display">
            <Inspection />
          </g>
        </g>
      </defs>
    </svg>
  );
}
