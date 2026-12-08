import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { expect } from "vitest";

type Name = string | Readonly<RegExp> | ((accessibleName: string) => boolean);

interface RoleOptions {
  readonly name?: Name;
  readonly level?: number;
  readonly pressed?: boolean;
  readonly current?: boolean | string;
}

type Text = string | Readonly<RegExp>;

type ProfileTab = "Overview" | "Activity";

interface Region {
  readonly element: () => HTMLElement;
  readonly getByRole: (role: string, options?: RoleOptions) => HTMLElement;
  readonly getAllByRole: (role: string, options?: RoleOptions) => HTMLElement[];
  readonly queryByRole: (role: string, options?: RoleOptions) => HTMLElement | null;
  readonly queryAllByRole: (role: string, options?: RoleOptions) => HTMLElement[];
  readonly findByRole: (role: string, options?: RoleOptions) => Promise<HTMLElement>;
  readonly findEnabledButton: (name: string) => Promise<HTMLElement>;
  readonly getByText: (text: Text) => HTMLElement;
  readonly findByText: (text: Text) => Promise<HTMLElement>;
}

function regionOf(element: () => HTMLElement): Region {
  return {
    element,
    findByRole: async (role, options) => {
      const found = await waitFor(() => within(element()).getByRole(role, options));
      return found;
    },
    findByText: async (text) => {
      const found = await waitFor(() => within(element()).getByText(text));
      return found;
    },
    findEnabledButton: async (name) => {
      const found = await waitFor(() => {
        const button = within(element()).getByRole("button", { name });

        expect(button).toHaveProperty("disabled", false);

        return button;
      });
      return found;
    },
    getAllByRole: (role, options) => within(element()).getAllByRole(role, options),
    getByRole: (role, options) => within(element()).getByRole(role, options),
    getByText: (text) => within(element()).getByText(text),
    queryAllByRole: (role, options) => within(element()).queryAllByRole(role, options),
    queryByRole: (role, options) => within(element()).queryByRole(role, options),
  };
}

interface TabQuery {
  readonly tab: ProfileTab;
  readonly role: string;
  readonly name: Name;
}

interface TabText {
  readonly tab: ProfileTab;
  readonly text: Text;
}

interface TabButton {
  readonly tab: ProfileTab;
  readonly name: string;
}

export function inSidebar(): Region {
  return regionOf(() => screen.getByRole("navigation", { name: "Sidebar" }));
}

export function inPane(): Region {
  return regionOf(() => screen.getByRole("main"));
}

export function inSettings(): Region {
  return regionOf(() => screen.getByRole("region", { name: "Settings" }));
}

export function inThread(): Region {
  return regionOf(() => screen.getByRole("complementary", { name: "Thread" }));
}

export function inConversation(): Region {
  return regionOf(() => screen.getByRole("complementary", { name: "Conversation" }));
}

export function inChannelDetails(): Region {
  return regionOf(() => screen.getByRole("complementary", { name: "Channel details" }));
}

export function inProfile(): Region {
  return regionOf(() => screen.getByRole("complementary", { name: "Profile" }));
}

export function inHostedPanel(section: string): Region {
  return regionOf(() => screen.getByRole("complementary", { name: section }));
}

export function inTopBar(): Region {
  return regionOf(() => screen.getByRole("banner", { name: "Top bar" }));
}

export function inSearchResults(): Region {
  return regionOf(() => screen.getByRole("listbox", { name: "Search results" }));
}

export function inFormDialog(): Region {
  return regionOf(() => screen.getByRole("dialog"));
}

export function inDialog(): Region {
  return regionOf(() => screen.getByRole("alertdialog"));
}
export async function showProfileTab(name: ProfileTab): Promise<HTMLElement> {
  const panel = await screen.findByRole("complementary", { name: "Profile" });
  const tabs = within(panel).queryByRole("group", { name: "Profile tabs" });
  if (tabs !== null) {
    fireEvent.click(within(tabs).getByRole("button", { name }));
  }
  return panel;
}
export async function roleInProfileTab({ name, role, tab }: TabQuery): Promise<HTMLElement> {
  await showProfileTab(tab);
  const found = await inProfile().findByRole(role, { name });
  return found;
}

export async function textInProfileTab({ tab, text }: TabText): Promise<HTMLElement> {
  await showProfileTab(tab);
  const found = await inProfile().findByText(text);
  return found;
}

export async function enabledInProfileTab({ name, tab }: TabButton): Promise<HTMLElement> {
  await showProfileTab(tab);
  const found = await inProfile().findEnabledButton(name);
  return found;
}
export type { Region };
