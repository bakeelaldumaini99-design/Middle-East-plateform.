export const now = () => Math.floor(Date.now() / 1000);

export function esc(s: unknown): string {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// deno-lint-ignore no-explicit-any
export function fullName(u: any): string {
  return [u?.first_name, u?.last_name].filter(Boolean).join(" ") || u?.username || String(u?.id ?? "");
}

// deno-lint-ignore no-explicit-any
export function nameOf(u: any): string {
  return esc(fullName(u));
}

// deno-lint-ignore no-explicit-any
export function who(u: any): string {
  if (!u) return "؟";
  return `<a href="tg://user?id=${u.id}">${nameOf(u)}</a> (<code>${u.id}</code>)`;
}

function parts(ts: number, tz: string) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
  });
  const p = Object.fromEntries(f.formatToParts(new Date(ts * 1000)).map((x) => [x.type, x.value]));
  return { y: p.year, m: p.month, d: p.day, h: p.hour === "24" ? "00" : p.hour, mi: p.minute };
}

export const today = (tz: string, ts = now()) => { const p = parts(ts, tz); return `${p.y}-${p.m}-${p.d}`; };
export const hourIn = (tz: string, ts = now()) => Number(parts(ts, tz).h);
export const fmtDt = (ts: number, tz: string) => { const p = parts(ts, tz); return `${p.y}-${p.m}-${p.d} ${p.h}:${p.mi}`; };

export const MEMBER = new Set(["member", "administrator", "creator"]);
export const ADMIN_ST = new Set(["administrator", "creator"]);

// deno-lint-ignore no-explicit-any
export function isIn(cm: any): boolean {
  return MEMBER.has(cm?.status) || (cm?.status === "restricted" && !!cm?.is_member);
}

export function parseCommand(text: string | undefined): { cmd: string; args: string } | null {
  if (!text || !text.startsWith("/")) return null;
  const m = text.match(/^\/([A-Za-z0-9_]+)(?:@\w+)?(?:\s+([\s\S]*))?$/);
  return m ? { cmd: m[1].toLowerCase(), args: (m[2] ?? "").trim() } : null;
}
