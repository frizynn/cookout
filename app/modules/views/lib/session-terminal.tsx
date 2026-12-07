import { TerminalKeys, TerminalScreen } from "../../design-system/layout.tsx";
import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { HostTerminalKey } from "./host-terminal-keys.ts";
import type { HostTerminalState } from "./host-terminal.ts";
import type { ReactNode } from "react";
import type { SessionRoute } from "../../paths/index.ts";
import { hostTerminal } from "./host-terminal.ts";
import { isHostTerminalKey } from "./host-terminal-keys.ts";

const TEXT = {
  closed: "closed",
  connecting: "connecting…",
  keys: "Special keys",
  label: "Terminal",
  typing: "live",
  watching: "live · watching only: this host doesn't take keys for it",
} as const;

const SEPARATOR = " · ";

interface ShownKey {
  readonly value: HostTerminalKey;
  readonly label: string;
  readonly name: string;
}

const KEYS: readonly ShownKey[] = [
  { label: "esc", name: "Escape", value: "esc" },
  { label: "tab", name: "Tab", value: "tab" },
  { label: "⇧tab", name: "Shift+Tab", value: "shiftTab" },
  { label: "^C", name: "Control+C", value: "ctrlC" },
  { label: "↑", name: "Up", value: "up" },
  { label: "↓", name: "Down", value: "down" },
  { label: "←", name: "Left", value: "left" },
  { label: "→", name: "Right", value: "right" },
  { label: "⏎", name: "Enter", value: "enter" },
  { label: "^D", name: "Control+D", value: "ctrlD" },
];

function statusText(state: HostTerminalState): string {
  if (state.status === "closed") {
    return `${TEXT.closed}${SEPARATOR}${state.reason}`;
  }
  return TEXT[state.status];
}

interface SessionTerminalProps {
  readonly route: SessionRoute;
  readonly title: string;
}

export function SessionTerminal(props: SessionTerminalProps): ReactNode {
  const { host, session } = props.route;
  const terminal = useMemo(() => hostTerminal({ host, session }), [host, session]);
  const state = useSyncExternalStore(terminal.subscribe, terminal.snapshot);
  const handlePress = useCallback(
    (value: string) => {
      if (isHostTerminalKey(value)) {
        terminal.press(value);
      }
    },
    [terminal],
  );
  return (
    <TerminalScreen label={TEXT.label} mount={terminal.mount} status={`${props.title}${SEPARATOR}${statusText(state)}`}>
      {state.status === "typing" && <TerminalKeys keys={KEYS} label={TEXT.keys} onPress={handlePress} />}
    </TerminalScreen>
  );
}
