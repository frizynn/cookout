import { expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { inboxOpened, listedRows, subscribedReader } from "./inbox-reader.ts";
import type { CookoutClient } from "../../sdk/index.ts";
import { inPane } from "./regions.ts";

const PAGE = 20;
const THREADS = 21;
const ROWS = 22;
const CHANNEL = "web-inbox-pages";

async function mentionedThread(poster: CookoutClient, at: number): Promise<void> {
  const mention = `@${CHANNEL}-reader`;
  const { message } = await poster.createMessage({ channel: CHANNEL, text: `${mention} question ${String(at)}` });
  await poster.createMessage({ channel: CHANNEL, replyTo: message.id, text: `${mention} more on ${String(at)}` });
}

async function mentionedInThreads(): Promise<CookoutClient> {
  const { poster, reader } = await subscribedReader(CHANNEL);
  await Promise.all(
    Array.from({ length: THREADS }, async (_unused, at) => {
      await mentionedThread(poster, at);
    }),
  );
  return reader;
}

async function allShown(): Promise<number> {
  fireEvent.click(inPane().getByRole("button", { name: "Show 2 more" }));
  await waitFor(() => {
    expect(listedRows("For you")).toHaveLength(ROWS);
  });
  return listedRows("For you").length;
}

it("for you shows 20 rows at a time, Show 2 more shows the rest (21 threads and the channel), and its heading folds it away", {
  timeout: 15_000,
}, async () => {
  expect.hasAssertions();

  const reader = await mentionedInThreads();
  const { unmount } = await inboxOpened({ author: `${CHANNEL}-poster`, reader });
  const first = listedRows("For you").length;
  const all = await allShown();
  const heading = inPane().getByRole("button", { name: /^For you/u });
  fireEvent.click(heading);

  expect([
    first,
    all,
    heading.getAttribute("aria-expanded"),
    screen.queryByRole("list", { name: "Updates" }),
  ]).toStrictEqual([PAGE, ROWS, "false", null]);

  unmount();
});
