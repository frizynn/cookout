import type { InboxSelection, Route } from "../../paths/index.ts";
import { InboxView, LoginView, SettingsView } from "../../views/index.tsx";
import type { IdentityName } from "../../sdk/index.ts";
import type { ReactNode } from "react";
import type { Stores } from "./stores.ts";
import { hrefOf } from "../../paths/index.ts";
import { useThreadEdge } from "./use-thread-edge.ts";

const INBOX = hrefOf({ name: "inbox", selected: null });

interface PagePanesProps {
  readonly me: IdentityName;
  readonly route: Extract<Route, { readonly name: "inbox" | "inbox-done" | "login" | "settings" }>;
  readonly stores: Stores;
}

function selectedOf(route: PagePanesProps["route"]): InboxSelection | null {
  if (route.name === "inbox") {
    return route.selected;
  }
  return null;
}

export function PagePanes(props: PagePanesProps): ReactNode {
  const { route, stores } = props;
  const edge = useThreadEdge({ closeHref: INBOX, layout: stores.layout });
  if (route.name === "inbox" || route.name === "inbox-done") {
    return (
      <InboxView
        done={route.name === "inbox-done"}
        composer={stores.composer}
        edge={edge}
        keymap={stores.keymap}
        me={props.me}
        reading={stores.reading}
        scheduling={stores.scheduling}
        selected={selectedOf(route)}
        sessionList={stores.sessionList}
        unread={stores.unread}
      />
    );
  }
  if (route.name === "login") {
    return <LoginView session={stores.session} />;
  }
  return (
    <SettingsView
      composer={stores.composer}
      displayToggles={stores.displayToggles}
      keymap={stores.keymap}
      layout={stores.layout}
      me={props.me}
      section={route.section}
      session={stores.session}
      sessionList={stores.sessionList}
    />
  );
}
