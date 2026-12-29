export const DURATIONS = [30, 45, 60, 90, 120];
export const KEY = "tx_live_sessions_v3";
export const pad = (n) => String(n).padStart(2, "0");
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const startOf = (s) => new Date(`${s.date}T${s.time}`);
export const endOf = (s) => new Date(startOf(s).getTime() + s.duration * 60000);
export const sameDay = (a, b) => a.toDateString() === b.toDateString();
export const statusOf = (s, n) => (n >= endOf(s) ? "completed" : n >= startOf(s) ? "live" : "scheduled");
export const clock = (d) => d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toUpperCase();

export const whenText = (s, n) => {
  const d = startOf(s);
  return `${sameDay(d, n) ? "Today" : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}, ${clock(d)}`;
};

export const labelOf = (s, st, n) =>
  st === "live" ? "Live now" : st === "completed" ? "Completed" : sameDay(startOf(s), n) ? "Starts today" : "Scheduled";

export function rel(ms) {
  const m = Math.max(1, Math.round(ms / 60000));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return m % 60 ? `${h}h ${m % 60}m` : `${h}h`;
  return `${Math.floor(h / 24)} day${h >= 48 ? "s" : ""}`;
}

export const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};

export const save = (v) => {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* ignore */ }
};

export { Icon, P } from "./components/LiveSessionIcon.jsx";
