import { clockIn, dayIn, whenIn } from "../../format/index.ts";
import { expect, it, vi } from "vitest";

const ARGENTINA = "America/Argentina/Buenos_Aires";
const SERVER = "Europe/Madrid";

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
  expect(whenIn(late)).toMatch(/23:30$/u);
});
