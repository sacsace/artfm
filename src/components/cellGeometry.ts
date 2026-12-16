// Round only at the SVG boundary. Node and browsers can differ in the last digits of trig results.
export const svgNumber = (value: number) => Math.round(value * 1000) / 1000;
export const point = (x: number, y: number) => `${svgNumber(x)} ${svgNumber(y)}`;
export const translate = (x: number, y: number) => `translate(${point(x, y)})`;

const clamp = (n: number) => Math.min(1, Math.max(n, 0));
const ease = (time: number) => {
  const t = clamp(time);
  return t * t * t * (10 + t * (6 * t - 15));
};
const degrees = (y: number, x: number) => svgNumber((Math.atan2(y, x) * 180) / Math.PI);

// The shoulder and wrist define two circles. The upper intersection is the elbow.
function arm(sx: number, sy: number, upper: number, lower: number, x: number, y: number) {
  const dx = x - sx,
    dy = y - sy,
    d = Math.hypot(dx, dy);
  const a = (upper ** 2 - lower ** 2 + d * d) / (2 * d);
  const h = (dx > 0 ? -1 : 1) * Math.sqrt(Math.max(0, upper ** 2 - a * a));
  const ex = sx + (dx * a - dy * h) / d,
    ey = sy + (dy * a + dx * h) / d;
  return {
    upper: translate(sx, sy) + ` rotate(${degrees(ey - sy, ex - sx)})`,
    lower: translate(x, y) + ` rotate(${degrees(ey - y, ex - x)})`,
    wrist: translate(x, y),
    elbow: translate(ex, ey),
    ex,
    ey,
  };
}

// Factory floor coordinates. X and Y follow the two conveyor/aisle axes and Z is height.
export const iso = (x: number, y: number, z = 0) => translate(510 + x - y, 142 + (x + y) / 2 - z);
export const duration = 7800;
export const shoulderA = [483, 303.5] as const;
export const shoulderB = [544, 529] as const;
export const shoulderC = [105, 458] as const;

function robot(base: readonly [number, number], x: number, y: number, open: number) {
  const pose = arm(base[0], base[1], 117, 109, x, y - 64);
  return {
    upper: pose.upper,
    lower: pose.lower,
    wrist: pose.wrist,
    elbow: pose.elbow,
    left: translate(-7 * open, 0),
    right: translate(7 * open, 0),
  };
}

function packingFrame(t: number) {
  const step = (start: number, end: number) => ease((t - start) / (end - start));
  // On the second line the queue indexes by one box. The shuttle brings
  // the last box to the receiving station while the next one is fed in.
  const travel = 357 * (step(80, 2200) - step(2470, 4590));
  const advance = 78 * step(980, 4220);
  const handoff = step(5570, 6310);
  const gripX = -40 + 12 * handoff;
  const gripY = 435 + 104 * handoff - 68 * (step(5170, 5690) - step(6170, 6610));
  const returnC = 1 - step(800, 2580);
  const hover = 1 - step(4130, 4840) + step(6800, 7430);
  return {
    transforms: {
      shuttle: translate(-28 + travel, 565 + travel / 2),
      load: translate(-28 + travel, 539 + travel / 2),
      queue: translate(-advance, advance / 2),
      carton: t < 4220 ? translate(38 - advance, 396 + advance / 2) : translate(gripX, gripY),
    },
    third: robot(
      shoulderC,
      gripX + 12 * returnC,
      gripY + 104 * returnC - 55 * hover,
      1 - step(4840, 5120) + step(6620, 6790),
    ),
    loaded: t < 2340 ? 1 : 0,
    dock: t >= 1760 && t < 2850 ? "#16a185" : "#a1b8c3",
  };
}

export function frame(t: number) {
  const step = (start: number, end: number) => ease((t - start) / (end - start));
  // The first cart returns empty. The second heads for the side loading bay
  // with the previous cycle's package and returns before its next pick.
  const feed = 26 + 299 * (step(0, 1370) - step(2570, 4700));
  const outY = 350 - 260 * (step(160, 1960) - step(4670, 6210));
  const outX = 546 - 334 * (step(1960, 3310) - step(3400, 4670));
  const a = step(2200, 3040);
  const liftA = 78 * (step(1830, 2420) - step(2890, 3400));
  const firstX = 305 + 91 * a;
  const firstY = 338.5 + 37.5 * a - liftA;
  const belt = 113 * step(3550, 4350) + 100 * step(5080, 5820);
  const b = step(6360, 6980);
  const liftB = 56 * (step(6030, 6520) - step(6800, 7220));
  const secondX = 609 + 97 * b;
  const secondY = 482.5 + 81.5 * b - liftB;
  const scan = step(4360, 5000);
  const moveBack = step(3670, 4740);
  // Match the outgoing pose at t=duration to the incoming pose at t=0.
  const wrap = t < 940 ? t + duration : t;
  const standby = 1 - step(4990, 5850);
  const returnB = (t < 940 ? 1 : b + 0.8 * standby) - 0.2 * ease((wrap - 7500) / 1240);
  const aHeight =
    firstY -
    37.5 * moveBack -
    38 * (1 - step(1240, 1700) + step(3500, 3960)) -
    49 * moveBack * (1 - moveBack);
  const bHeight = 482.5 + 81.5 * returnB - liftB - 50 * (1 - step(5480, 5910) + step(7340, 7800));
  // Stagger the two lines so a transfer is in progress at either loop boundary.
  const packing = packingFrame((t + 3800) % duration);
  const transforms = {
    ...packing.transforms,
    stock: iso(120, feed),
    dispatch: iso(outX, outY),
    packed: iso(outX, outY, 26),
    piece:
      t < 1370
        ? iso(120, feed, 26)
        : t < 3400
          ? translate(firstX, firstY)
          : t < 5820
            ? iso(236 + belt, 350, 59)
            : translate(secondX, secondY),
    stripe: translate(32 * scan - 16, 16 * scan - 8),
    gate: translate(0, -92 * (1 - step(800, 1510) + step(3300, 3900) - step(4600, 5370) + step(6940, 7770))),
    shutter: translate(0, -92 * (step(1350, 2320) - step(4700, 5540))),
  };
  return {
    transforms,
    first: robot(shoulderA, firstX - 91 * moveBack, aHeight, 1 - step(1690, 1820) + step(3400, 3500)),
    second: robot(shoulderB, 609 + 97 * returnB, bHeight, 1 - step(5900, 6010) + step(7220, 7350)),
    third: packing.third,
    loaded: packing.loaded,
    dock: packing.dock,
    sensor: t >= 1260 && t < 2220 ? "#ff5b00" : "#9bb5c3",
    scan: scan > 0 && scan < 1 ? 1 : 0,
    ok: t >= 5000 && t < 7350 ? 1 : 0,
    packed: t < 3330 ? 1 : 0,
  };
}
export const stillTime = 5080;
export const final = frame(stillTime);

// The separate service thumbnails are drawn at a steeper angle.
function servicePose() {
  const { ex, ey, ...links } = arm(417, 209, 178, 168, 222, 174);
  const rail = (x: number) => translate(x, 265 + (x - 103) * 0.36);
  return {
    ...links,
    cable: `M465 197 C510 74 ${point(ex + 60, ey - 61)} ${point(ex - 3, ey - 41)} Q${point(168, ey - 8)} 202 176`,
    supply: rail(128),
    carrier: rail(516),
    piece: rail(516),
  };
}
export const galleryPose = servicePose();
