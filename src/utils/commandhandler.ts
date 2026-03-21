import path from "node:path";
import { existsSync } from "node:fs";
import { type Message, RolePermissions } from "@nerimity/nerimity.js";
import { findCommand, findSubcommand } from "./filesearch.js";
import { sendDBQuery, permissionQueries } from "./database.js";
import { infoMsg } from "./infomessages.js";

export async function executeCommand(message: Message, prefix: string) {
  if (!message.content) return;
  const userInput = removePrefix(message.content, prefix);

  if (userInput.length === 0) return;
  const [command, ...args] = separateText(userInput);

  if (!command) return;

  const userPermissions = await getUserPermissions(message);
  const requiredPermissions = getCommandRoles(command);

  if (userPermissions.length === 0 || requiredPermissions.length === 0) return;
  const permMatches = userPermissions.filter((perm) =>
    requiredPermissions.includes(perm),
  );

  if (!permMatches[0]) {
    await message.reply(infoMsg.PERMISSIONS);
    return;
  }

  if (
    !existsSync(
      path.join(
        import.meta.dirname,
        "..",
        "commands",
        permMatches[0],
        command,
      ) + ".js",
    )
  )
    return;

  const requestedCommand = await findCommand(permMatches[0], command);
  await requestedCommand.execute(message, args);
}

export async function executeSubcommand(
  message: Message,
  dirPath: string,
  subcommand: string,
  args: string[],
) {
  const requestedCommand = await findSubcommand(dirPath, subcommand);
  await requestedCommand.execute(message, args);
}

function removePrefix(text: string, prefix: string) {
  return text.substring(prefix.length);
}

function separateText(text: string): string[] {
  return text.trim().split(/\s+/);
}

export async function getUserPermissions(message: Message) {
  if (message.member?.hasPermission(RolePermissions.ADMIN))
    return Permissions.admin;

  if (!message.channel?.server?.id) return Permissions.none;

  const result = await sendDBQuery(
    permissionQueries.getRecords(message.channel?.server?.id),
  );

  if (result instanceof Error) {
    return Permissions.none;
  }

  for (const row of result.rows) {
    if (!message.member?.roles.includes(row.role_id)) continue;
    return Permissions.mod;
  }

  return Permissions.user;
}

function getCommandRoles(command: string) {
  let roles: string[] = [];

  for (const role of Roles) {
    if (
      !existsSync(
        path.join(import.meta.dirname, "..", "commands", role, command) + ".js",
      )
    )
      continue;
    roles.push(role);
  }

  return roles;
}

const Permissions = {
  admin: ["admin", "mod", "user"],
  mod: ["mod", "user"],
  user: ["user"],
  none: [],
};

const Roles = ["admin", "mod", "user"];
