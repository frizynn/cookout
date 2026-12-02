import type { PanelRouting } from "./use-panel-routing.ts";
import { PanelRow } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = { fallback: "Fallback", nobody: "No one", router: "Router URL" } as const;

interface PanelRouterRowsProps {
  readonly routing: PanelRouting;
}

function orNobody(name: string): string {
  if (name === "") {
    return TEXT.nobody;
  }
  return `@${name}`;
}

export function PanelRouterRows(props: PanelRouterRowsProps): ReactNode {
  const { fields } = props.routing;
  if (fields.router === "") {
    return null;
  }
  return (
    <>
      <PanelRow detail={fields.router} title={TEXT.router} />
      <PanelRow detail={orNobody(fields.fallback)} title={TEXT.fallback} />
    </>
  );
}
