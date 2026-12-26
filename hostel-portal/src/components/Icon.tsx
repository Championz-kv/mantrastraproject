const paths = {
  building: "M2 21h20M5 21V5l10-3v19M15 9h5v12M9 8h2m-2 4h2m-2 4h2",
  register: "M4 4h16v16H4zM4 9h16M9 9v11M4 14h16",
  scan: "M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M3 12h18M8 9v6m4-6v6m4-6v6",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  reset: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
  print: "M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  gate: "M3 21V7l9-4 9 4v14M7 21V10h10v11M12 10v11",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  );
}
