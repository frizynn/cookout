import { expect, it } from "vitest";
import { signedOf } from "../../format/index.ts";

it("reads who signed what the board sent a session, and leaves any other text as it is", { timeout: 1000 }, () => {
  expect.hasAssertions();
  expect(
    ["[cookout · fran] hola", "[cookout · @fran en #general] che", "hola [cookout · x] y", "/model sonnet"].map(
      (text) => signedOf(text),
    ),
  ).toStrictEqual([
    { signer: "fran", text: "hola" },
    { signer: "@fran en #general", text: "che" },
    { signer: null, text: "hola [cookout · x] y" },
    { signer: null, text: "/model sonnet" },
  ]);
});
