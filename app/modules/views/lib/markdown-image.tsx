import type { ReactNode } from "react";

const TEXT = { image: (name: string) => `[${name}]` } as const;

interface MarkdownImageProps {
  readonly src?: string | undefined;
  readonly alt?: string | undefined;
}

function isLocalPath(src: string): boolean {
  return src.startsWith("/") && !src.startsWith("//");
}

export function MarkdownImage(props: MarkdownImageProps): ReactNode {
  const src = props.src ?? "";
  const alt = props.alt ?? "";
  if (isLocalPath(src)) {
    return <span className="text-muted-foreground">{TEXT.image(alt)}</span>;
  }
  return <img alt={alt} src={src} />;
}
