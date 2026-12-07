import type { SessionRoute } from "./session-route.ts";
import { sessionHref } from "./session-route.ts";

const hostedSections = ["chat", "settings", "tasks", "memory", "skills", "permissions", "activity"] as const;

type HostedSection = (typeof hostedSections)[number];

interface HostedRoute {
  readonly name: "hosted";
  readonly host: string;
  readonly agent: string;
  readonly section: HostedSection;
}

const HOSTED = /^#\/bots\/(?<host>[^/?]+)\/(?<agent>[^/?]+)(?:\/(?<section>[a-z]+))?$/u;

function decoded(text: string): string | null {
  try {
    return decodeURIComponent(text);
  } catch {
    return null;
  }
}

function isHostedSection(value: string): value is HostedSection {
  return hostedSections.some((section) => section === value);
}

function sectionOf(found: string): HostedSection | null {
  if (found === "") {
    return "chat";
  }
  if (isHostedSection(found)) {
    return found;
  }
  return null;
}

function hostedMatch(hash: string): HostedRoute | false {
  if (!HOSTED.test(hash)) {
    return false;
  }
  const host = decoded(hash.replace(HOSTED, "$<host>"));
  const agent = decoded(hash.replace(HOSTED, "$<agent>"));
  const section = sectionOf(hash.replace(HOSTED, "$<section>"));
  if (host === null || agent === null || section === null) {
    return false;
  }
  return { agent, host, name: "hosted", section };
}

function hostedHref(route: Omit<HostedRoute, "name">): string {
  const base = `#/bots/${encodeURIComponent(route.host)}/${encodeURIComponent(route.agent)}`;
  if (route.section === "chat") {
    return base;
  }
  return `${base}/${route.section}`;
}

function isHostRoute(route: { readonly name: string }): route is SessionRoute | HostedRoute {
  return route.name === "session" || route.name === "hosted";
}

function hostRouteHref(route: SessionRoute | HostedRoute): string {
  if (route.name === "session") {
    return sessionHref(route);
  }
  return hostedHref(route);
}

export { hostRouteHref, isHostRoute, type HostedRoute, type HostedSection, hostedHref, hostedMatch, hostedSections };
