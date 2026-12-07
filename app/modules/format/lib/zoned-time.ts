const DAY_MS = 86_400_000;
const LOCALE = "es-AR";
const MINUTE_MS = 60_000;
const HOUR_MINUTES = 60;
const DAY_HOURS = 24;
const FIRST = 0;
const REST = 1;
const LEAST_MINUTES = 1;

const TEXT = {
  ago: (count: number, unit: string) => `hace ${String(count)} ${unit}`,
  justNow: "recién",
  today: "Hoy",
  yesterday: "Ayer",
} as const;

interface ZonedTime {
  readonly iso: string;
  readonly timeZone: string;
}

function zoneOf(timeZone: string): string {
  if (timeZone !== "") {
    return timeZone;
  }
  return new Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function isTime(iso: string): boolean {
  return !Number.isNaN(new Date(iso).getTime());
}

function dayIn({ iso, timeZone }: ZonedTime): string {
  if (!isTime(iso)) {
    return "";
  }
  return new Intl.DateTimeFormat("en-CA", { day: "2-digit", month: "2-digit", timeZone, year: "numeric" }).format(
    new Date(iso),
  );
}

function clockIn({ iso, timeZone }: ZonedTime): string {
  if (!isTime(iso)) {
    return "";
  }
  return new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", hourCycle: "h23", minute: "2-digit", timeZone }).format(
    new Date(iso),
  );
}

function shortDateIn({ iso, timeZone }: ZonedTime): string {
  return new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "numeric", timeZone }).format(new Date(iso));
}

function capitalized(text: string): string {
  return `${text.charAt(FIRST).toUpperCase()}${text.slice(REST)}`;
}

function dayTitleIn(time: ZonedTime): string {
  if (!isTime(time.iso)) {
    return "";
  }
  const day = dayIn(time);
  const now = Date.now();
  if (day === dayIn({ iso: new Date(now).toISOString(), timeZone: time.timeZone })) {
    return TEXT.today;
  }
  if (day === dayIn({ iso: new Date(now - DAY_MS).toISOString(), timeZone: time.timeZone })) {
    return TEXT.yesterday;
  }
  const weekday = new Intl.DateTimeFormat(LOCALE, { timeZone: time.timeZone, weekday: "long" }).format(
    new Date(time.iso),
  );
  return `${capitalized(weekday)} ${shortDateIn(time)}`;
}

function whenIn(time: ZonedTime): string {
  const title = dayTitleIn(time);
  if (title === TEXT.today || title === TEXT.yesterday) {
    return `${title} ${clockIn(time)}`;
  }
  return `${shortDateIn(time)} ${clockIn(time)}`;
}

function agoIn(time: ZonedTime): string {
  if (!isTime(time.iso)) {
    return "";
  }
  const minutes = Math.floor((Date.now() - new Date(time.iso).getTime()) / MINUTE_MS);
  if (minutes < LEAST_MINUTES) {
    return TEXT.justNow;
  }
  if (minutes < HOUR_MINUTES) {
    return TEXT.ago(minutes, "min");
  }
  if (minutes < HOUR_MINUTES * DAY_HOURS) {
    return TEXT.ago(Math.floor(minutes / HOUR_MINUTES), "h");
  }
  return whenIn(time);
}

export { agoIn, clockIn, dayIn, dayTitleIn, type ZonedTime, whenIn, zoneOf };
