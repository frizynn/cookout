import { fireEvent, screen, within } from "@testing-library/react";
import { clockStoppedAt } from "./clock.ts";

const PICKS = [
  { choices: ["Next month", "Monday, 1 June 2099"], empty: "Pick a day", field: "Date" },
  { choices: ["09:30"], empty: "Pick a time", field: "Time" },
] as const;

export function pickedFirstOfJune(dialogName: string): void {
  const form = screen.getByRole("dialog", { name: dialogName });
  clockStoppedAt("2099-05-20T12:00:00.000Z");
  for (const { choices, empty, field } of PICKS) {
    fireEvent.click(within(form).getByRole("button", { name: `${field}: ${empty}` }));
    for (const choice of choices) {
      fireEvent.click(within(screen.getByRole("dialog", { name: field })).getByRole("button", { name: choice }));
    }
  }
}
