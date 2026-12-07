import { InlineEdit } from "../../design-system/controls.tsx";
import type { InlineEditing } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { descriptionLength } from "../../identities/client.ts";

interface DescriptionEditProps {
  readonly field: InlineEditing;
}

export function DescriptionEdit({ field }: DescriptionEditProps): ReactNode {
  const handleCancel = field.onCancel;
  const handleEdit = field.onEdit;
  const handleSubmit = field.onSubmit;
  return (
    <div className="px-[8px] py-[4px]">
      <InlineEdit
        error={field.error}
        label={field.label}
        limit={descriptionLength.maximum}
        look="note"
        multiline
        onCancel={handleCancel}
        onEdit={handleEdit}
        onSubmit={handleSubmit}
        saving={field.saving}
        value={field.value}
      />
    </div>
  );
}
