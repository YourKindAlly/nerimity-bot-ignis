import path from "node:path";
import { type MessageButton } from "@nerimity/nerimity.js";
import { type Button } from "../classes/button.js";
import { findButton } from "./filesearch.js";

export async function executeButton(button: MessageButton) {
  const requestedButton: Button = await findButton(button.id);
  if (!requestedButton) return;
  await requestedButton.execute(button);
}
