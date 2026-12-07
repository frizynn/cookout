import { InlineEditArea } from "./inline-edit-area.tsx";
import { InlineEditLine } from "./inline-edit-line.tsx";
import type { InlineEditParts } from "./inline-edit-parts.ts";
import type { ReactNode } from "react";

export function InlineEditBox(parts: InlineEditParts): ReactNode {
  const handleCancel = parts.onCancel;
  const handleEdit = parts.onEdit;
  const handleSubmit = parts.onSubmit;
  if (parts.multiline) {
    return (
      <InlineEditArea
        error={parts.error}
        label={parts.label}
        limit={parts.limit}
        look={parts.look}
        multiline={parts.multiline}
        onCancel={handleCancel}
        onEdit={handleEdit}
        onSubmit={handleSubmit}
        saving={parts.saving}
        value={parts.value}
      />
    );
  }
  return (
    <InlineEditLine
      error={parts.error}
      label={parts.label}
      limit={parts.limit}
      look={parts.look}
      multiline={parts.multiline}
      onCancel={handleCancel}
      onEdit={handleEdit}
      onSubmit={handleSubmit}
      saving={parts.saving}
      value={parts.value}
    />
  );
}
