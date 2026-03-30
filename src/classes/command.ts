import path from "node:path";
import { existsSync } from "node:fs";
import { Message, ServerChannel } from "@nerimity/nerimity.js";
import { errorMsg } from "../utils/infomessages.js";
import { executeSubcommand } from "../utils/commandhandler.js";
import {
  sendDatabaseError,
  sendGenericError,
} from "../utils/consoleerrorhandler.js";
import {
  hasCommandLogPerm,
  sendDBQuery,
  serverQueries,
} from "../utils/database.js";
import { getCommandFileNames } from "../utils/filesearch.js";
import { DefaultEmbed, Description } from "./embed.js";

/**
 * Base class for commands. This class is not meant to be used as is, but to be implemented by other classes.
 */
class BaseCommand {
  /** Is used to call the command. */
  readonly name: string;

  /** Alternative names for calling commands. Usually are abbreviations of the name. */
  readonly alias: string[];

  /** A brief descriptor of what the command does when running the help command. */
  readonly description: string;
  execute: (message: Message, args: string[]) => Promise<void>;

  constructor(
    filePath: string | undefined,
    alias: string[],
    description: string,
    callback: (
      this: Command,
      message: Message,
      args: string[],
    ) => Promise<void>,
  ) {
    this.name = getCommandName(filePath);
    this.alias = alias;
    this.description = description;
    this.execute = callback;
  }

  /**
   * Creates the embed and posts it in a message.
   * 
   * @param title - The title is at the top of the embed.
   * @param texts - The contents of the embed. Each text is displayed seperately.
   */
  async sendEmbed(
    this: BaseCommand,
    message: Message,
    title: string | null,
    texts: string[],
  ) {
    let description: Description = new Description(null, texts);
    const embed = new DefaultEmbed(title, [description]);
    await message.reply(" ", { htmlEmbed: embed.build() });
  }
}

/**
 * The default command class. It is used as a final command and no other commands will be called after it. Implements the BaseCommand class.
 */
export class Command implements BaseCommand {
  readonly name: string;
  readonly alias: string[];
  readonly description: string;
  readonly argHints: string;
  execute: (message: Message, args: string[]) => Promise<void>;

  constructor(
    filePath: string | undefined,
    alias: string[],
    description: string,
    argHints: string,
    callback: (
      this: Command,
      message: Message,
      args: string[],
    ) => Promise<void>,
  ) {
    this.name = getCommandName(filePath);
    this.alias = alias;
    this.description = description;
    this.argHints = argHints;
    this.execute = callback;
  }

  async sendEmbed(
    this: Command,
    message: Message,
    title: string | null,
    texts: string[],
  ) {
    let description: Description = new Description(null, texts);
    const embed = new DefaultEmbed(title, [description]);
    await message.reply(" ", { htmlEmbed: embed.build() });
  }

  async onDBError(message: Message, error: Error, filePath?: string) {
    if (filePath) sendDatabaseError(message, error, filePath);
    else sendDatabaseError(message, error);

    if (!message.channel?.server?.id) return;

    const serverQueryResult = await sendDBQuery(
      serverQueries.getRecord(message.channel?.server?.id),
    );
    if (serverQueryResult instanceof Error) return;

    if (!hasCommandLogPerm(serverQueryResult.rows[0].error_level)) return;
    await sendErrorToChannel(message, serverQueryResult.rows[0].bot_channel);
  }

  async onGenericError(message: Message, filePath?: string, errorMsg?: string) {
    if (!message.channel?.server?.id) return;

    if (errorMsg) sendGenericError(message, filePath, errorMsg);
    else if (filePath) sendGenericError(message, filePath);
    else sendGenericError(message);

    const serverQueryResult = await sendDBQuery(
      serverQueries.getRecord(message.channel?.server?.id),
    );
    if (serverQueryResult instanceof Error) return;

    if (!hasCommandLogPerm(serverQueryResult.rows[0].error_level)) return;
    await sendErrorToChannel(message, serverQueryResult.rows[0].bot_channel);
  }
}

export class ParentCommand implements BaseCommand {
  readonly name: string;
  readonly alias: string[];
  readonly description: string;
  readonly dirPath: string;
  execute: (message: Message, args: string[]) => Promise<void>;

  constructor(
    filePath: string | undefined,
    alias: string[],
    description: string,
    permPath: string,
  ) {
    this.name = getCommandName(filePath);
    this.alias = alias;
    this.description = description;
    this.dirPath = getPath(this, permPath);
    this.execute = this.getSubcommand;
  }

  async sendEmbed(
    this: ParentCommand,
    message: Message,
    title: string | null,
    texts: string[],
  ) {
    let description: Description = new Description(null, texts);
    const embed = new DefaultEmbed(title, [description]);
    await message.reply(" ", { htmlEmbed: embed.build() });
  }

  async getSubcommand(this: ParentCommand, message: Message, args: string[]) {
    if (!args[0]) {
      await message.reply(" ", { htmlEmbed: await getSubcommandHint(this) });
      return;
    }

    const [subcommand, ...subcommandArgs] = args;

    if (!existsSync(this.dirPath)) return;
    await executeSubcommand(message, this.dirPath, subcommand, subcommandArgs);
  }
}

async function sendErrorToChannel(
  message: Message,
  botChannelId: string | null,
) {
  const embed = new DefaultEmbed("Error", [
    new Description(null, [errorMsg.DATABASE]),
  ]);

  if (!botChannelId) {
    await message.channel.send(" ", { htmlEmbed: embed.build() });
    return;
  }

  const botChannel = message.channel?.server?.channels.get(botChannelId);

  if (!(botChannel instanceof ServerChannel)) {
    await message.channel.send(" ", { htmlEmbed: embed.build() });
    return;
  }

  await botChannel.send(" ", { htmlEmbed: embed.build() });
}

async function getSubcommandHint(parent: ParentCommand) {
  const fileNames = await getCommandFileNames(parent.dirPath);

  const commands: Command[] = [];
  for (const fileName of fileNames) {
    const file = await import(path.join(parent.dirPath, fileName));
    commands.push(file.default);
  }

  const description = new Description();

  for (const command of commands) {
    description.appendText(
      `${parent.name} ${command.name}` +
        (command.argHints !== "" ? ` ${command.argHints}` : "") +
        `: ${command.description}`,
    );
  }

  return new DefaultEmbed("Subcommand options", [description]).build();
}

function getPath(command: ParentCommand, permPath: string) {
  return path.join(permPath, command.name);
}

function getCommandName(filePath: string | undefined): string {
  if (!filePath) return "";

  const regex = /[\/\\]/g;
  let index: number | undefined;
  if (regex.test(filePath)) index = regex.lastIndex;

  if (!index) return "";
  const fileName = filePath.split(regex).slice(-1).pop();

  if (!fileName) return "";
  const name = fileName.split(".js")[0];

  if (!name) return "";
  return name;
}
