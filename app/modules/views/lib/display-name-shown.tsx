import { Button } from "../../design-system/controls.tsx";
import { PanelRow } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = { title: "Display name" } as const;

interface DisplayNameShownProps {
  readonly edit: string;
  readonly handle: string;
  readonly saved: string | null;
  readonly onEdit: () => void;
}

function detailOf({ handle, saved }: Pick<DisplayNameShownProps, "handle" | "saved">): string {
  if (saved === null) {
    return `Not set, so people see @${handle}`;
  }
  return saved;
}

export function DisplayNameShown(props: DisplayNameShownProps): ReactNode {
  const handleEdit = props.onEdit;
  return (
    <PanelRow detail={detailOf(props)} title={TEXT.title} wraps>
      <Button onClick={handleEdit}>{props.edit}</Button>
    </PanelRow>
  );
}
