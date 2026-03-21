import { type Message } from "@nerimity/nerimity.js";
import { Command } from "../../../classes/command.js";
import {
  ExpProfiles,
  profileQueries,
  sendDBQuery,
  serverQueries,
} from "../../../utils/database.js";
import { sendGenericError } from "../../../utils/consoleerrorhandler.js";
import { DefaultEmbed, Description } from "../../../classes/embed.js";

export default new Command(
  import.meta.filename,
  ["lvl"],
  "Set the profile's leveling type. This option is always available, but will not be used if server's own level type is set.",
  "*0 profile_name*",
  async function (message, args) {
    if (!args[0] || !args[1]) {
      await useCaseEmbed(this, message);
      return;
    }

    const [, ...splitName] = args;
    const profileName = splitName.join(" ");

    let profile: number;

    try {
      profile = parseInt(args[0]);
    } catch {
      sendGenericError(
        message,
        import.meta.filename,
        "There was en error processing the level type value.",
      );
      return;
    }

    if (profile !== ExpProfiles.FIXED) {
      await useCaseEmbed(this, message);
      return;
    }

    if (!message.channel?.server?.id) return;
    const serverQueryResult = await sendDBQuery(
      serverQueries.getRecord(message.channel?.server?.id),
    );
    if (serverQueryResult instanceof Error) {
      await this.onDBError(message, serverQueryResult, import.meta.filename);
      return;
    }

    const profileQueryResult = await sendDBQuery(
      profileQueries.getRecord(
        message.channel?.server?.id,
        message.user.id,
        profileName,
      ),
    );
    if (profileQueryResult instanceof Error) {
      await this.onDBError(message, profileQueryResult, import.meta.filename);
      return;
    }

    const updateProfileQueryResult = await sendDBQuery(
      profileQueries.updateLevelType(
        message.channel?.server?.id,
        message.user.id,
        profileName,
        profile,
      ),
    );
    if (updateProfileQueryResult instanceof Error) {
      await this.onDBError(
        message,
        updateProfileQueryResult,
        import.meta.filename,
      );
      return;
    }

    if (serverQueryResult.rows[0].exp_profile !== ExpProfiles.USER)
      await this.sendEmbed(message, null, [
        `The server has its own setting that can\'t be overridden at user level. However, if that server setting is ever changed, this profile will from then on use setting ${profile}'.`,
      ]);
    else
      await this.sendEmbed(message, null, [
        "The profile's level type setting has been set.",
      ]);
  },
);

async function useCaseEmbed(command: Command, message: Message) {
  const texts = new Description(null, [
    "0: Fixed",
    "1: Gradual (Not implemented)",
    "2: Custom (Not implemented)",
  ]);
  const tipDescription = new Description("Use-case", [
    `profile ${command.name} ${command.argHints}`,
  ]);
  const descriptions: Description[] = [texts];
  descriptions.push(tipDescription);

  const embed = new DefaultEmbed("Level types", descriptions);
  await message.reply(" ", { htmlEmbed: embed.build() });
}
