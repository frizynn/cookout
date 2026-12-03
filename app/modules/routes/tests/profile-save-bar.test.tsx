import { expect, it } from "vitest";
import { inProfile, showProfileTab } from "./regions.ts";
import { newIdentity } from "./identities.ts";
import { openAt } from "./render.tsx";

it("your own Settings tab's save bar has nothing unsaved and no refusal, since a person has no trigger URL", {
  timeout: 5000,
}, async () => {
  expect.hasAssertions();

  const name = "web-save-bar-own";
  const { client } = await newIdentity({ kind: "human", name });
  const close = openAt({ client, hash: `#/inbox?profile=${name}` });
  await showProfileTab("Settings");
  await inProfile().findByRole("form", { name: "Display name" });

  await expect(inProfile().findByText("No unsaved changes")).resolves.toBeDefined();
  expect(inProfile().getByRole("button", { name: "Save" })).toHaveProperty("disabled", true);

  close();
});
