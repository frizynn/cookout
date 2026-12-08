import type { ComposerImages } from "./composer-images.ts";
import { PlainComposerField } from "./plain-composer-field.tsx";
import { PlainComposerFiles } from "./plain-composer-files.tsx";
import { PlainComposerFoot } from "./plain-composer-foot.tsx";
import type { ReactNode } from "react";
import { useId } from "react";
import { usePlainComposer } from "./use-plain-composer.ts";

interface PlainComposerParts {
  readonly label: string;
  readonly placeholder: string;
  readonly hint: string;
  readonly send: string;
  readonly busy: boolean;
  readonly chips: readonly string[];
  readonly stop?: string;
  readonly onStop?: (() => void) | null;
  readonly images?: ComposerImages | null;
  readonly children?: ReactNode;
  readonly onSend: (text: string) => void;
}

const FIELD = "text";

export function PlainComposer(parts: PlainComposerParts): ReactNode {
  const images = parts.images ?? null;
  const hint = useId();
  const composing = usePlainComposer({ busy: parts.busy, field: FIELD, images, onSend: parts.onSend });
  const { form, handleDragOver, handleDrop, handleSubmit, handleTyped, onFiles: handleFiles, ready } = composing;
  return (
    <form
      aria-label={parts.label}
      className="mx-auto w-full max-w-[860px] shrink-0 px-[20px] pb-[16px] max-md:px-[8px] max-md:pb-[8px]"
      onSubmit={handleSubmit}
      ref={form}
    >
      <div
        className="flex flex-col gap-[8px] rounded-[16px] border bg-background px-[12px] pt-[12px] pb-[8px] focus-within:ring-2 focus-within:ring-ring"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {images !== null && <PlainComposerFiles images={images} />}
        <PlainComposerField
          busy={parts.busy}
          hint={hint}
          label={parts.label}
          name={FIELD}
          onFiles={handleFiles}
          onTyped={handleTyped}
          placeholder={parts.placeholder}
        />
        <PlainComposerFoot
          chips={parts.chips}
          images={images}
          onStop={parts.onStop ?? null}
          ready={ready}
          send={parts.send}
          stop={parts.stop ?? ""}
        >
          {parts.children}
        </PlainComposerFoot>
      </div>
      <p className="sr-only" id={hint}>
        {parts.hint}
      </p>
    </form>
  );
}
