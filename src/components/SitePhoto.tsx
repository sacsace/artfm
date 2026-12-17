import Image from "next/image";
import type { CSSProperties } from "react";

// Intrinsic JPEG dimensions, then any margins occupied by the original viewer.
// The browser clips those edges. The file is served at its original resolution.
type Bounds = [width: number, height: number, left?: number, right?: number, top?: number, bottom?: number];
const sizes: Record<string, Bounds> = {
  "profile-assembly.jpg": [363, 423],
  "profile-body-line.jpg": [939, 704],
  "profile-carrier.jpg": [1008, 739],
  "profile-chennai.jpg": [683, 367, 0, 60],
  "profile-controls.jpg": [635, 376, 12, 32],
  "profile-conveyor.jpg": [605, 302, 0, 44, 3],
  "profile-door-pad.jpg": [1186, 889],
  "profile-fastening.jpg": [620, 454, 0, 44],
  "profile-fixture.jpg": [596, 447],
  "profile-installation.jpg": [378, 454],
  "profile-jig.jpg": [642, 447],
  "profile-leak-test.jpg": [650, 363, 32, 50, 0, 24],
  "profile-locators.jpg": [592, 792],
  "profile-machining.jpg": [462, 346],
  "profile-nutrunner.jpg": [400, 540],
  "profile-oil.jpg": [518, 693],
  "profile-pallet.jpg": [964, 777],
  "profile-rail.jpg": [939, 704],
  "profile-storage.jpg": [758, 624],
  "profile-supply.jpg": [650, 469, 38, 44, 14],
  "profile-trolley.jpg": [666, 500],
};

type Props = { file: string; alt: string; eager?: boolean };
export function SitePhoto({ file, alt, eager }: Props) {
  const bounds = sizes[file];
  const [width, height, left = 0, right = 0, top = 0, bottom = 0] = bounds ?? [960, 720];
  const w = width - left - right;
  const h = height - top - bottom;
  const frame = {
    "--source-w": bounds ? w + "px" : "100%",
    "--source-h": bounds ? h + "px" : "100%",
    "--ratio": w / h,
  } as CSSProperties;
  return (
    <span className="site-photo" style={frame} data-uploaded={!bounds || undefined}>
      <Image
        unoptimized
        loading={eager ? "eager" : "lazy"}
        src={"/uploads/" + file}
        alt={alt}
        width={width}
        height={height}
        style={{
          left: (-100 * left) / w + "%",
          top: (-100 * top) / h + "%",
          width: (100 * width) / w + "%",
          height: (100 * height) / h + "%",
          objectFit: bounds ? "cover" : undefined,
        }}
      />
    </span>
  );
}
