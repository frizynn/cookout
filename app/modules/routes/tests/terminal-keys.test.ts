import { expect, it } from "vitest";
import { terminalKeys } from "../../keymap/index.ts";

const ESC = "\u001B";

interface Chord {
  readonly key: string;
  readonly altKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly shiftKey?: boolean;
}

interface Outcome {
  readonly bytes: string;
  readonly done: readonly string[];
  readonly xterm: boolean;
  readonly board: boolean;
  readonly browser: boolean;
}

function pressed(chord: Chord, platform = "MacIntel"): Outcome {
  const done: string[] = [];
  let bytes = "";
  let board = true;
  let browser = true;
  const handle = terminalKeys({
    platform,
    send: (data) => {
      bytes += data;
    },
    terminal: {
      clear: (): void => {
        done.push("clear");
      },
      selectAll: (): void => {
        done.push("selectAll");
      },
    },
  });
  const event = {
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    preventDefault: (): void => {
      browser = false;
    },
    shiftKey: false,
    stopPropagation: (): void => {
      board = false;
    },
    ...chord,
  };
  const xterm = [
    handle({ ...event, type: "keydown" }),
    handle({ ...event, type: "keypress" }),
    handle({ ...event, type: "keyup" }),
  ];
  return { board, browser, bytes, done, xterm: xterm.every(Boolean) };
}

it.each([
  ["Backspace", "\u0015"],
  ["ArrowLeft", "\u0001"],
  ["ArrowRight", "\u0005"],
])(
  "cmd+%s sends the line edit once and keeps the key from xterm, the board and the browser",
  { timeout: 2000 },
  (key, bytes) => {
    expect.hasAssertions();
    expect(pressed({ key, metaKey: true })).toStrictEqual({
      board: false,
      browser: false,
      bytes,
      done: [],
      xterm: false,
    });
  },
);

it.each([
  ["Backspace", `${ESC}\u007F`],
  ["ArrowLeft", `${ESC}b`],
  ["ArrowRight", `${ESC}f`],
  ["Delete", `${ESC}d`],
])("option+%s moves or deletes a word", { timeout: 2000 }, (key, bytes) => {
  expect.hasAssertions();
  expect(pressed({ altKey: true, key })).toStrictEqual({ board: false, browser: false, bytes, done: [], xterm: false });
});

it("cmd+K clears the screen and asks the program to redraw, and the board's search never opens", {
  timeout: 2000,
}, () => {
  expect.hasAssertions();
  expect(pressed({ key: "k", metaKey: true })).toStrictEqual({
    board: false,
    browser: false,
    bytes: "\u000C",
    done: ["clear"],
    xterm: false,
  });
});

it("cmd+A selects the terminal instead of the page, sending nothing", { timeout: 2000 }, () => {
  expect.hasAssertions();
  expect(pressed({ key: "a", metaKey: true })).toStrictEqual({
    board: false,
    browser: false,
    bytes: "",
    done: ["selectAll"],
    xterm: false,
  });
});

it.each(["c", "v", "r", "/"])(
  "cmd+%s stays the browser's (copy, paste, reload) and never reaches the board",
  { timeout: 2000 },
  (key) => {
    expect.hasAssertions();
    expect(pressed({ key, metaKey: true })).toStrictEqual({
      board: false,
      browser: true,
      bytes: "",
      done: [],
      xterm: false,
    });
  },
);

it.each([
  { altKey: true, key: "2" },
  { altKey: true, key: "ArrowUp" },
  { ctrlKey: true, key: "c" },
  { ctrlKey: true, key: "[" },
  { key: "Escape" },
  { key: "Tab" },
  { key: "Tab", shiftKey: true },
  { key: "Delete" },
  { key: "Home" },
  { key: "End" },
  { key: "ArrowUp" },
  { key: "a" },
])(
  "$key with option $altKey, ctrl $ctrlKey or shift $shiftKey stays xterm's, so @ and [ still type",
  { timeout: 2000 },
  (chord: Chord) => {
    expect.hasAssertions();
    expect(pressed(chord)).toStrictEqual({ board: true, browser: true, bytes: "", done: [], xterm: true });
  },
);

it("off a Mac every key is xterm's", { timeout: 2000 }, () => {
  expect.hasAssertions();
  expect(pressed({ key: "Backspace", metaKey: true }, "Linux x86_64")).toStrictEqual({
    board: true,
    browser: true,
    bytes: "",
    done: [],
    xterm: true,
  });
  expect(pressed({ key: "Backspace", metaKey: true }, "iPad").bytes).toBe("\u0015");
});
