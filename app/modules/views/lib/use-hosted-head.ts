import type { AvatarEditing, InlineEditing, NameEditing } from "../../design-system/layout.tsx";
import { useCallback, useContext, useState } from "react";
import type { HostedView } from "./use-hosted.ts";
import { LandingContext } from "../../landing/index.ts";

const TEXT = { avatar: "Editar la foto", field: "Nombre del bot", name: "Editar el nombre" } as const;

const NONE = 0;

const PENCIL = `button[aria-label="${TEXT.name}"]`;

interface HostedHeadEdits {
  readonly avatarEdit: AvatarEditing | null;
  readonly nameEdit: NameEditing | null;
  readonly nameField: InlineEditing | null;
}

interface HostedHeadOf {
  readonly view: HostedView;
  readonly name: string;
  readonly faces: number;
}

interface NameShown {
  readonly view: HostedView;
  readonly value: string;
  readonly onEdit: (text: string) => void;
  readonly onSubmit: () => void;
  readonly onCancel: () => void;
}

function errorOf(view: HostedView): string | null {
  const refusal = view.state.changeRefusal;
  if (refusal === null) {
    return null;
  }
  return refusal.message;
}

interface Pencil {
  readonly shown: boolean;
  readonly label: string;
  readonly onEdit: () => void;
}

function pencilOf({ label, onEdit, shown }: Pencil): NameEditing | null {
  if (!shown) {
    return null;
  }
  return { label, onEdit };
}

function nameFieldOf({ onCancel, onEdit, onSubmit, value, view }: NameShown): InlineEditing | null {
  const { state } = view;
  if (state.drafting !== "name") {
    return null;
  }
  return {
    error: errorOf(view),
    label: TEXT.field,
    onCancel,
    onEdit,
    onSubmit,
    saving: state.busy,
    value,
  };
}

function shownTo(editable: boolean, edits: HostedHeadEdits): HostedHeadEdits {
  if (!editable) {
    return { avatarEdit: null, nameEdit: null, nameField: null };
  }
  return edits;
}

function useHostedHead({ faces, name, view }: HostedHeadOf): HostedHeadEdits {
  const { editable, store } = view;
  const [text, setText] = useState<string | null>(null);
  const { watch } = useContext(LandingContext);
  const value = text ?? name;
  const handleName = useCallback(() => {
    setText(null);
    store.draft("name");
  }, [store]);
  const handleAvatar = useCallback(() => {
    store.draft("avatar");
  }, [store]);
  const handleCancel = useCallback(() => {
    watch(PENCIL);
    store.draft(null);
  }, [store, watch]);
  const handleSubmit = useCallback(() => {
    watch(PENCIL);
    const next = value.trim();
    if (next === "" || next === name) {
      store.draft(null);
      return;
    }
    store.change({ action: "edit", fields: { name: next } });
  }, [name, store, value, watch]);
  return shownTo(editable, {
    avatarEdit: pencilOf({ label: TEXT.avatar, onEdit: handleAvatar, shown: faces > NONE }),
    nameEdit: pencilOf({ label: TEXT.name, onEdit: handleName, shown: view.state.drafting !== "name" }),
    nameField: nameFieldOf({ onCancel: handleCancel, onEdit: setText, onSubmit: handleSubmit, value, view }),
  });
}

export { useHostedHead };
