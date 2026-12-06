import { CardedLink } from "./carded-link.tsx";
import { QuotedCards } from "./quoted-cards.ts";
import type { ReactNode } from "react";
import { linkedMessageOf } from "./quoted-ids.ts";
import { useContext } from "react";

interface MarkdownLinkProps {
  readonly href?: string | undefined;
  readonly children?: ReactNode | undefined;
}

type Target = "_blank" | "_self";

function isThisBoard(href: string | undefined): boolean {
  const here = globalThis.location;
  return typeof href === "string" && URL.canParse(href, here.href) && new URL(href, here.href).origin === here.origin;
}

function targetOf(href: string | undefined): Target {
  if (isThisBoard(href)) {
    return "_self";
  }
  return "_blank";
}

function bareLinkOf(props: MarkdownLinkProps): ReturnType<typeof linkedMessageOf> {
  const href = props.href ?? "";
  if (props.children !== href) {
    return null;
  }
  return linkedMessageOf({ href, origin: globalThis.location.origin });
}

function labelOf(props: MarkdownLinkProps): ReactNode {
  const linked = bareLinkOf(props);
  if (linked === null) {
    return props.children;
  }
  return `msg ${String(linked.id)} in #${linked.channel}`;
}

export function MarkdownLink(props: MarkdownLinkProps): ReactNode {
  const cards = useContext(QuotedCards);
  const linked = bareLinkOf(props);
  const link = (
    <a
      className="text-foreground underline underline-offset-2"
      href={props.href}
      rel="noopener noreferrer"
      target={targetOf(props.href)}
    >
      {labelOf(props)}
    </a>
  );
  if (linked === null || !cards.includes(linked.id)) {
    return link;
  }
  return <CardedLink id={linked.id}>{link}</CardedLink>;
}
