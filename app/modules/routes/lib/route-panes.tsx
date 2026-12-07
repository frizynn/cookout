import { HostedView, NotBuiltView, SessionView } from "../../views/index.tsx";
import { ChannelPanes } from "./channel-panes.tsx";
import type { IdentityName } from "../../sdk/index.ts";
import { PagePanes } from "./page-panes.tsx";
import { PeoplePanes } from "./people-panes.tsx";
import type { ReactNode } from "react";
import type { Route } from "../../paths/index.ts";
import { SchedulesPanes } from "./schedules-panes.tsx";
import type { Stores } from "./stores.ts";

const TEXT = { missing: "No page has this address.", nothing: "Nothing here" } as const;

interface RoutePanesProps {
  readonly me: IdentityName;
  readonly route: Route;
  readonly stores: Stores;
  readonly besideProfile: boolean;
}

type PeopleRoute = Extract<Route, { readonly name: "people" | "profile" }>;

type ChannelRoute = Extract<Route, { readonly name: "channel" | "thread" }>;

type PageRoute = Extract<Route, { readonly name: "inbox" | "inbox-done" | "login" | "settings" }>;

function isPage(route: Route): route is PageRoute {
  return route.name === "inbox" || route.name === "inbox-done" || route.name === "login" || route.name === "settings";
}

function isPeople(route: Route): route is PeopleRoute {
  return route.name === "people" || route.name === "profile";
}

function isChannel(route: Route): route is ChannelRoute {
  return route.name === "channel" || route.name === "thread";
}

function otherPane(route: Route, stores: Stores): ReactNode {
  if (route.name === "session") {
    return (
      <SessionView keymap={stores.keymap} key={`${route.host}/${route.session}`} layout={stores.layout} route={route} />
    );
  }
  if (route.name === "hosted") {
    return <HostedView key={`${route.host}/${route.agent}`} layout={stores.layout} route={route} />;
  }
  return <NotBuiltView description={TEXT.missing} title={TEXT.nothing} />;
}

export function RoutePanes(props: RoutePanesProps): ReactNode {
  const { route, stores } = props;
  if (isPage(route)) {
    return <PagePanes me={props.me} route={route} stores={stores} />;
  }
  if (isPeople(route)) {
    return (
      <PeoplePanes
        composer={stores.composer}
        keymap={stores.keymap}
        layout={stores.layout}
        me={props.me}
        route={route}
      />
    );
  }
  if (route.name === "schedules") {
    return <SchedulesPanes route={route} stores={stores} />;
  }
  if (isChannel(route)) {
    return (
      <ChannelPanes
        besideProfile={props.besideProfile}
        composer={stores.composer}
        key={route.channel}
        keymap={stores.keymap}
        layout={stores.layout}
        me={props.me}
        reading={stores.reading}
        route={route}
        scheduling={stores.scheduling}
        unread={stores.unread}
      />
    );
  }
  return otherPane(route, stores);
}
