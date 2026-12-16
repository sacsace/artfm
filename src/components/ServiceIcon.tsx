const drawings: Record<string, [string, string]> = {
  "production-line": [
    "M8 31h40a6 6 0 0 1 0 12H8a6 6 0 0 1 0-12ZM11 43v7m34-7v7M10 37h.2m9.8 0h.2m9.8 0h.2m9.8 0h.2m7.8 0h.2M32 23h18m-5-5 5 5-5 5",
    "M9 10h18v16H9ZM18 10v6",
  ],
  "material-infeed-outfeed": [
    "M17 48V8h22v40M12 48h10m12 0h10M17 17h22M24 12h8M4 36h48v6H4zM9 42v6m38-6v6",
    "M3 26h11m-4-4 4 4-4 4M42 26h11m-4-4 4 4-4 4M23 24h10v12H23z",
  ],
  "plc-hmi": [
    "M4 7h41v30H4Zm5 5h31v20H9Zm7 32h13m-8-7v7M39 42h12m-12 5h12M6 49h23",
    "M14 23h5l3-6 5 11 3-5h5",
  ],
  "vision-inspection": [
    "M6 17V7h11m22 0h11v10M6 39v10h11m22 0h11V39M8 28Q28 3 48 28 28 53 8 28Z",
    "M35 28a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z",
  ],
  commissioning: [
    "M26 14A13 13 0 0 0 10 8l9 9-6 6-9-9a13 13 0 0 0 16 16l18 18a6 6 0 0 0 9-9L29 21M41 43l1 1",
    "M36 19 48 7l4 5-12 12M20 36 9 48l-5-5 11-11",
  ],
};
export function ServiceIcon({ id }: { id: string }) {
  const [dark, accent] = drawings[id] || drawings["production-line"];
  return (
    <svg
      width="52"
      height="52"
      viewBox="0 0 56 56"
      fill="none"
      stroke="var(--brand-blue)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={dark} />
      <path d={accent} stroke="var(--brand-teal)" />
    </svg>
  );
}
