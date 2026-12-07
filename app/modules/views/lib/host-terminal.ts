import type { HostTerminalKey } from "./host-terminal-keys.ts";
import type { SessionRoute } from "../../paths/index.ts";
import type { Terminal } from "@xterm/xterm";
import { mirroredStyles } from "./host-terminal-styles.ts";
import { sequenceOf } from "./host-terminal-keys.ts";
import { terminalKeys } from "../../keymap/index.ts";

type HostTerminalStatus = "connecting" | "typing" | "watching" | "closed";

interface HostTerminalState {
  readonly status: HostTerminalStatus;
  readonly reason: string;
}

interface Drawn {
  readonly terminal: Terminal;
  readonly fit: () => void;
  readonly unmirror: () => void;
}

interface Size {
  readonly cols: number;
  readonly rows: number;
}

interface Heard {
  readonly data: unknown;
}

type Place = Pick<SessionRoute, "host" | "session">;

const THEME = { background: "#16181d", cursor: "#d6d9df", foreground: "#d6d9df" } as const;
const PHONE_WIDTH = 768;
const FONT = { desk: 13, phone: 11 } as const;
const FONT_FAMILY = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const SCROLLBACK = 5000;
const RETRY = { doubling: 2, first: 500, most: 5000 } as const;
const FINAL = new Set(["exited", "killed", "server_stop", "host_shutdown", "holder_lost", "stopped_by_restart"]);
const FIRST_TRY = 0;
const CONNECTING: HostTerminalState = { reason: "", status: "connecting" };
const encoder = new TextEncoder();

function fontSizeFor(width: number): number {
  if (width < PHONE_WIDTH) {
    return FONT.phone;
  }
  return FONT.desk;
}

function retryDelay(tries: number): number {
  return Math.min(RETRY.most, RETRY.first * RETRY.doubling ** tries);
}

function parsed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function isFields(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null;
}

function readyState(fields: Readonly<Record<string, unknown>>): HostTerminalState | null {
  if (fields["type"] !== "ready") {
    return null;
  }
  if (fields["writable"] === true) {
    return { reason: "", status: "typing" };
  }
  return { reason: "", status: "watching" };
}

function closedState(fields: Readonly<Record<string, unknown>>): HostTerminalState | null {
  if (fields["type"] !== "closed") {
    return null;
  }
  return { reason: String(fields["reason"]), status: "closed" };
}

function stateIn(text: string): HostTerminalState | null {
  const fields = parsed(text);
  if (!isFields(fields)) {
    return null;
  }
  return readyState(fields) ?? closedState(fields);
}

function streamUrl({ cols, host, rows, session }: Place & Size): string {
  const { host: here, protocol } = globalThis.location;
  const path = `/v1/host-sessions/${encodeURIComponent(host)}/${encodeURIComponent(session)}/terminal`;
  return `${protocol.replace("http", "ws")}//${here}${path}?cols=${cols}&rows=${rows}`;
}

async function drawIn(element: EventTarget): Promise<Drawn | null> {
  if (!(element instanceof HTMLElement)) {
    return null;
  }
  const [{ Terminal: XTerm }, { FitAddon }] = await Promise.all([import("@xterm/xterm"), import("@xterm/addon-fit")]);
  const terminal = new XTerm({
    cursorBlink: true,
    fontFamily: FONT_FAMILY,
    fontSize: fontSizeFor(element.clientWidth),
    scrollback: SCROLLBACK,
    theme: THEME,
  });
  const sizer = new FitAddon();
  terminal.loadAddon(sizer);
  const unmirror = mirroredStyles(element);
  terminal.open(element);
  sizer.fit();
  return {
    fit: () => {
      sizer.fit();
    },
    terminal,
    unmirror,
  };
}

class HostTerminal {
  private readonly listeners = new Set<() => void>();
  private state = CONNECTING;
  private socket: WebSocket | null = null;
  private drawn: Drawn | null = null;
  private resized: ResizeObserver | null = null;
  private tries = FIRST_TRY;
  private mounted: EventTarget | null = null;
  private drawing: Promise<void> = Promise.resolve();

  private readonly place: Place;

  public constructor(place: Place) {
    this.place = place;
  }

  public readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  public readonly snapshot = (): HostTerminalState => this.state;

  public readonly mount = (element: EventTarget | null): (() => void) => {
    this.mounted = element;
    if (element !== null) {
      this.drawing = this.drawnAfter(this.drawing, element);
    }
    return this.unmount;
  };

  public readonly press = (key: HostTerminalKey): void => {
    if (this.drawn !== null) {
      this.send(sequenceOf({ application: this.drawn.terminal.modes.applicationCursorKeysMode, key }));
      this.drawn.terminal.focus();
    }
  };

  private readonly unmount = (): void => {
    this.mounted = null;
    this.stop();
  };

  private readonly send = (data: string): void => {
    if (this.socket !== null && this.socket.readyState === WebSocket.OPEN && this.state.status === "typing") {
      this.socket.send(encoder.encode(data));
    }
  };

  private readonly sendSize = ({ cols, rows }: Size): void => {
    if (this.socket !== null && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ cols, rows, type: "resize" }));
    }
  };

  private readonly handleMessage = ({ data }: Heard): void => {
    if (data instanceof ArrayBuffer && this.drawn !== null) {
      this.drawn.terminal.write(new Uint8Array(data));
      return;
    }
    const next = stateIn(String(data));
    if (next !== null) {
      this.set(next);
    }
  };

  private readonly handleOpen = (): void => {
    this.tries = FIRST_TRY;
    if (this.drawn !== null) {
      this.drawn.terminal.reset();
    }
  };

  private readonly handleClose = (): void => {
    if (this.drawn === null || (this.state.status === "closed" && FINAL.has(this.state.reason))) {
      return;
    }
    this.socket = null;
    this.set(CONNECTING);
    globalThis.setTimeout(this.connect, retryDelay(this.tries));
    this.tries += 1;
  };

  private readonly connect = (): void => {
    if (this.drawn === null || this.socket !== null) {
      return;
    }
    const { cols, rows } = this.drawn.terminal;
    const socket = new WebSocket(streamUrl({ ...this.place, cols, rows }));
    socket.binaryType = "arraybuffer";
    socket.addEventListener("open", this.handleOpen);
    socket.addEventListener("message", this.handleMessage);
    socket.addEventListener("close", this.handleClose);
    this.socket = socket;
  };

  private set(next: HostTerminalState): void {
    this.state = next;
    for (const listener of this.listeners) {
      listener();
    }
  }

  private async drawnAfter(previous: Promise<void>, element: EventTarget): Promise<void> {
    await previous;
    const drawn = await drawIn(element);
    if (drawn === null) {
      return;
    }
    if (this.mounted !== element) {
      drawn.terminal.dispose();
      drawn.unmirror();
      return;
    }
    this.drawn = drawn;
    this.start();
  }

  private start(): void {
    const { drawn, mounted } = this;
    if (drawn === null) {
      return;
    }
    this.listen();
    this.resized = new ResizeObserver(drawn.fit);
    if (mounted instanceof Element) {
      this.resized.observe(mounted);
    }
    this.connect();
  }

  private listen(): void {
    if (this.drawn === null) {
      return;
    }
    const { terminal } = this.drawn;
    terminal.attachCustomKeyEventHandler(
      terminalKeys({ platform: globalThis.navigator.platform, send: this.send, terminal }),
    );
    terminal.onData(this.send);
    terminal.onBinary(this.send);
    terminal.onResize(this.sendSize);
  }

  private stop(): void {
    const { drawn, resized, socket } = this;
    this.drawn = null;
    this.socket = null;
    if (resized !== null) {
      resized.disconnect();
    }
    if (socket !== null) {
      socket.close();
    }
    if (drawn !== null) {
      drawn.terminal.dispose();
      drawn.unmirror();
    }
  }
}

function hostTerminal(place: Place): HostTerminal {
  return new HostTerminal(place);
}

export { type HostTerminalState, hostTerminal };
