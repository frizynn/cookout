const KEYS = {
  ctrlC: "\u0003",
  ctrlD: "\u0004",
  enter: "\r",
  esc: "\u001B",
  shiftTab: "\u001B[Z",
  tab: "\t",
} as const;

const ARROWS = { down: "B", left: "D", right: "C", up: "A" } as const;

const CURSOR_PREFIX = { application: "\u001BO", normal: "\u001B[" } as const;

type HostTerminalKey = keyof typeof KEYS | keyof typeof ARROWS;

interface Pressing {
  readonly key: HostTerminalKey;
  readonly application: boolean;
}

function isArrow(key: HostTerminalKey): key is keyof typeof ARROWS {
  return key in ARROWS;
}

function prefixOf(application: boolean): string {
  if (application) {
    return CURSOR_PREFIX.application;
  }
  return CURSOR_PREFIX.normal;
}

function isHostTerminalKey(value: string): value is HostTerminalKey {
  return value in KEYS || value in ARROWS;
}

function sequenceOf(pressing: Pressing): string {
  if (isArrow(pressing.key)) {
    return `${prefixOf(pressing.application)}${ARROWS[pressing.key]}`;
  }
  return KEYS[pressing.key];
}

export { type HostTerminalKey, isHostTerminalKey, sequenceOf };
