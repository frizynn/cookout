import { expect, it, vi } from "vitest";
import type { Layout } from "../../layout/index.ts";
import { createLayout } from "../../layout/index.ts";

function memoryStorage(): Pick<Storage, "getItem" | "removeItem" | "setItem"> {
  const kept = new Map<string, string>();
  return {
    getItem: (key) => kept.get(key) ?? null,
    removeItem: (key) => {
      kept.delete(key);
    },
    setItem: (key, value) => {
      kept.set(key, value);
    },
  };
}

function layout(): Layout {
  return createLayout({
    root: { removeAttribute: vi.fn<() => void>(), setAttribute: vi.fn<() => void>() },
    storage: memoryStorage(),
  });
}

it("a bot's page shows the Bots tab and a session's the Sessions tab, and any other page leaves the tab as it was", {
  timeout: 5000,
}, () => {
  expect.hasAssertions();

  const shown = layout();
  shown.followRoute("#/bots/bots/radar/tasks");

  expect(shown.snapshot().sidebarTab).toBe("bots");

  shown.followRoute("#/sessions/herd/abc");

  expect(shown.snapshot().sidebarTab).toBe("sessions");

  shown.followRoute("#/channels/general");

  expect(shown.snapshot().sidebarTab).toBe("sessions");
});
