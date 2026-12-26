// A browser-only preview. The database never accepts these links or events.
export const day = (ms: number) =>
  new Date(ms + 19800000).toISOString().slice(0, 10);
export const format = (ms: number, opts: Intl.DateTimeFormatOptions) =>
  new Date(ms).toLocaleString("en-IN", { ...opts, timeZone: "Asia/Kolkata" });
export const date = (ms: number) =>
  format(ms, { day: "numeric", month: "short", year: "numeric" });
export const time = (ms: number) =>
  format(ms, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
export const students = [
  "Aarav Sen",
  "Meera Rao",
  "Kabir Das",
  "Nisha Roy",
  "Dev Patel",
];
export const code = (i: number) => "STU-2026-0004" + (i + 1);
export type Entry = { student: number; at: number; inside: boolean };
const key = "cedar-demo-v1";
export function sample(): Entry[] {
  return students.map((_, i) => ({
    student: i,
    inside: i % 2 === 1,
    at: Date.now() - (3 + i * 7) * 60000,
  }));
}
export function load(): Entry[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? sample();
  } catch {
    return sample();
  }
}
export function save(rows: Entry[]) {
  localStorage.setItem(key, JSON.stringify(rows));
}
export function exportCSV(rows: Entry[]) {
  const lines = [
    "Name,ID,Room,Gate,Direction,Time (IST)",
    ...rows.map((r) =>
      [
        students[r.student],
        code(r.student),
        101 + r.student,
        "Main Gate",
        r.inside ? "IN" : "OUT",
        day(r.at) + " " + time(r.at),
      ].join(","),
    ),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([lines.join("\r\n")], { type: "text/csv" }),
  );
  a.download = "Cedar-Demo.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
