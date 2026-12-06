import { expect, it } from "vitest";
import { inProfile, showProfileTab } from "./regions.ts";
import { newIdentity } from "./identities.ts";
import { openAt } from "./render.tsx";
import { within } from "@testing-library/react";

it("your own profile shows no save bar, since a person has no trigger URL and names save in place", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const name = "web-save-bar-own";
  const { client } = await newIdentity({ kind: "human", name });
  const close = openAt({ client, hash: `#/inbox?profile=${name}` });
  await showProfileTab("Overview");
  await inProfile().findByRole("button", { name: "Edit display name" });

  expect([
    within(inProfile().element()).queryByText("No unsaved changes"),
    inProfile().queryByRole("button", { name: "Save" }),
  ]).toStrictEqual([null, null]);

  close();
});
