import { expect, it, vi } from "vitest";
import type { Layout } from "../../layout/index.ts";
import { createLayout } from "../../layout/index.ts";

type Kept = Pick<Storage, "getItem" | "removeItem" | "setItem">;

function memoryStorage(): Kept {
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

function layoutOn(storage: Kept): Layout {
  return createLayout({
    root: { removeAttribute: vi.fn<() => void>(), setAttribute: vi.fn<() => void>() },
    storage,
  });
}

it("a bot's side panel starts closed, opens on a section, closes from the same section and a reload keeps both", {
  timeout: 5000,
}, () => {
  expect.hasAssertions();

  const storage = memoryStorage();
  const shown = layoutOn(storage);

  expect(shown.snapshot().hostedPanel).toMatchObject({ open: false, section: "card" });

  shown.showHostedSection("activity");

  expect(shown.snapshot().hostedPanel).toMatchObject({ open: true, section: "activity" });
  expect(layoutOn(storage).snapshot().hostedPanel).toMatchObject({ open: true, section: "activity" });

  shown.showHostedSection("activity");

  expect(shown.snapshot().hostedPanel).toMatchObject({ open: false, section: "activity" });
  expect(layoutOn(storage).snapshot().hostedPanel).toMatchObject({ open: false, section: "activity" });
});

it("an address to a bot's old tab opens its panel on that section, its settings and tasks on the card", {
  timeout: 5000,
}, () => {
  expect.hasAssertions();

  const shown = layoutOn(memoryStorage());
  shown.followRoute("#/bots/bots/radar/memory");

  expect(shown.snapshot().hostedPanel).toMatchObject({ open: true, section: "memory" });

  shown.followRoute("#/bots/bots/radar/tasks");

  expect(shown.snapshot().hostedPanel).toMatchObject({ open: true, section: "card" });
  expect(shown.snapshot().sidebarTab).toBe("bots");
});
