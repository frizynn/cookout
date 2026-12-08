import { agoIn, clockIn, dayIn } from "../../format/index.ts";
import { expect, it, vi } from "vitest";

const ARGENTINA = "America/Argentina/Buenos_Aires";
const SERVER = "Europe/Madrid";
const NOW = 1_796_742_000_000;

function at(iso: string): string {
  return agoIn({ iso, timeZone: ARGENTINA });
}

it("a hosted agent's 04:30 task reads 04:30 in its host's zone, whatever zone the browser or server is in", {
  timeout: 5000,
}, () => {
  expect.hasAssertions();

  vi.stubEnv("TZ", SERVER);
  const ran = { iso: "2026-12-06T07:30:00+00:00", timeZone: ARGENTINA };

  expect(clockIn(ran)).toBe("04:30");
  expect(clockIn({ ...ran, timeZone: SERVER })).toBe("08:30");

  vi.unstubAllEnvs();
});

it("a run late at night in the host's zone counts on the host's day, not the next one", { timeout: 5000 }, () => {
  expect.hasAssertions();

  const late = { iso: "2026-12-07T02:30:00+00:00", timeZone: ARGENTINA };

  expect(dayIn(late)).toBe("2026-12-06");
  expect(clockIn(late)).toBe("23:30");
});

it("a hosted agent's times read in English: minutes and hours ago, then the weekday and its date", {
  timeout: 5000,
}, () => {
  expect.hasAssertions();

  vi.useFakeTimers({ now: NOW });

  expect([
    at("2026-12-08T14:59:40+00:00"),
    at("2026-12-08T14:55:00+00:00"),
    at("2026-12-08T11:00:00+00:00"),
    at("2026-12-07T12:00:00+00:00"),
    at("2026-12-01T12:00:00+00:00"),
  ]).toStrictEqual(["just now", "5m ago", "4h ago", "Yesterday 09:00", "1 Dec 09:00"]);

  vi.useRealTimers();
});
