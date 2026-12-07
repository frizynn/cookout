import { expect, it, vi } from "vitest";
import type { Layout } from "../../layout/index.ts";
import { createLayout } from "../../layout/index.ts";

const TOO_WIDE = 5000;
const TOO_NARROW = 10;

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

it("a session's side panel starts closed on its empty list, opens on a tab, keeps its width in bounds and a reload keeps it", {
  timeout: 5000,
}, () => {
  expect.hasAssertions();

  const storage = memoryStorage();
  const layout = layoutOn(storage);

  expect(layout.snapshot().sessionPanel).toStrictEqual({ open: false, tab: null, width: 420 });

  layout.showSessionTab("files");
  layout.showSessionTab("nothing");
  layout.resizeSessionPanel(TOO_WIDE);

  expect(layout.snapshot().sessionPanel).toStrictEqual({ open: true, tab: "files", width: 900 });
  expect(layoutOn(storage).snapshot().sessionPanel).toStrictEqual({ open: true, tab: "files", width: 900 });
});

it("a panel kept on a view the board no longer has, such as its changes, opens on its empty list", {
  timeout: 5000,
}, () => {
  expect.hasAssertions();

  const storage = memoryStorage();
  storage.setItem("cookout-session-panel", JSON.stringify({ open: true, tab: "changes", width: 500 }));

  expect(layoutOn(storage).snapshot().sessionPanel).toStrictEqual({ open: true, tab: null, width: 500 });
});

it("a session opens beside another, resizes within bounds and closes, and a reload keeps what is open", {
  timeout: 5000,
}, () => {
  expect.hasAssertions();

  const storage = memoryStorage();
  const layout = layoutOn(storage);

  expect(layout.snapshot().sessionBeside).toBeNull();

  layout.openBeside("rise-l", "t2");
  layout.resizeBeside(TOO_NARROW);

  expect(layoutOn(storage).snapshot().sessionBeside).toStrictEqual({ host: "rise-l", session: "t2", width: 320 });

  layout.closeBeside();

  expect(layoutOn(storage).snapshot().sessionBeside).toBeNull();
});
