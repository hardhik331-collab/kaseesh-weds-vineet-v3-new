import { ceremony } from "@/content/wedding";

const toUTCStamp = (iso: string) =>
  new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function googleCalendarUrl() {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: ceremony.title,
    dates: `${toUTCStamp(ceremony.start)}/${toUTCStamp(ceremony.end)}`,
    details: ceremony.details,
    location: ceremony.location,
    ctz: "Asia/Kolkata",
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

const esc = (s: string) => s.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");

export function icsText() {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kaseesh and Vineet//Invitation//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:kaseesh-vineet-phere-20270210@invite",
    `DTSTAMP:${toUTCStamp(new Date().toISOString())}`,
    `DTSTART:${toUTCStamp(ceremony.start)}`,
    `DTEND:${toUTCStamp(ceremony.end)}`,
    `SUMMARY:${esc(ceremony.title)}`,
    `DESCRIPTION:${esc(ceremony.details)}`,
    `LOCATION:${esc(ceremony.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcs() {
  const blob = new Blob([icsText()], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "kaseesh-vineet-phere.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function remaining(nowMs = Date.now()) {
  const ms = Math.max(0, new Date(ceremony.start).getTime() - nowMs);
  const s = Math.floor(ms / 1000);
  return {
    done: ms === 0,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}
