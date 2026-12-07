import type { Terminal } from "@xterm/xterm";

type Pressed = Readonly<
  Pick<
    KeyboardEvent,
    "altKey" | "ctrlKey" | "key" | "metaKey" | "preventDefault" | "shiftKey" | "stopPropagation" | "type"
  >
>;

interface Keys {
  readonly mac: boolean;
  readonly send: (data: string) => void;
  readonly terminal: Pick<Terminal, "clear" | "selectAll">;
}

type Act = (keys: Keys) => void;

type Left = "browser" | "terminal";

interface Table {
  readonly acts: ReadonlyMap<string, Act>;
  readonly otherwise: Left;
}

const ESC = "\u001B";
const REDRAW = "\u000C";
const HELD = { alt: 2, ctrl: 4, meta: 1, shift: 8 } as const;

function sent(data: string): Act {
  return ({ send }) => {
    send(data);
  };
}

function selectAll({ terminal }: Keys): void {
  terminal.selectAll();
}

function clear({ send, terminal }: Keys): void {
  terminal.clear();
  send(REDRAW);
}

const COMMAND: Table = {
  acts: new Map([
    ["ArrowLeft", sent("\u0001")],
    ["ArrowRight", sent("\u0005")],
    ["Backspace", sent("\u0015")],
    ["a", selectAll],
    ["k", clear],
  ]),
  otherwise: "browser",
};

const OPTION: Table = {
  acts: new Map([
    ["ArrowLeft", sent(`${ESC}b`)],
    ["ArrowRight", sent(`${ESC}f`)],
    ["Backspace", sent(`${ESC}\u007F`)],
    ["Delete", sent(`${ESC}d`)],
  ]),
  otherwise: "terminal",
};

const XTERM: Table = { acts: new Map(), otherwise: "terminal" };

const TABLES: ReadonlyMap<number, Table> = new Map([
  [HELD.meta, COMMAND],
  [HELD.meta + HELD.shift, COMMAND],
  [HELD.alt, OPTION],
]);

function heldOf(event: Pressed): number {
  return (
    Number(event.metaKey) * HELD.meta +
    Number(event.altKey) * HELD.alt +
    Number(event.ctrlKey) * HELD.ctrl +
    Number(event.shiftKey) * HELD.shift
  );
}

function chosen(event: Pressed): Act | Left {
  const { acts, otherwise } = TABLES.get(heldOf(event)) ?? XTERM;
  return acts.get(event.key) ?? acts.get(event.key.toLowerCase()) ?? otherwise;
}

function keyHandler(keys: Keys): (event: Pressed) => boolean {
  return (event) => {
    if (!keys.mac) {
      return true;
    }
    const act = chosen(event);
    if (act === "terminal") {
      return true;
    }
    event.stopPropagation();
    if (act !== "browser" && event.type === "keydown") {
      event.preventDefault();
      act(keys);
    }
    return false;
  };
}

export { type Keys, keyHandler };
