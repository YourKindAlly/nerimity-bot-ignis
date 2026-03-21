import { Command } from "../../../classes/command.js";
import { profileQueries, sendDBQuery } from "../../../utils/database.js";

export default new Command(
  import.meta.filename,
  ["ss"],
  "Sets the URL to the profile's character sheet.",
  "*url profile_name*",
  async function (message, args) {
    if (!args[0] || !args[1]) {
      await this.sendEmbed(message, "Use-case", [
        `profile ${this.name} ${this.argHints}`,
      ]);
      return;
    }

    if (!message.channel?.server?.id) return;

    const [, ...profileNameArgs] = args;
    const profileName = profileNameArgs.join(" ");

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

    if (profileQueryResult.rows.length === 0) {
      await this.sendEmbed(message, "Use-case", [
        `profile ${this.name} ${this.argHints}`,
      ]);
      return;
    }

    const isValid = args[0].match(/^https:\/\/[a-zA-Z0-9.\/=\-?]+$/);

    if (!isValid) {
      await this.sendEmbed(message, null, [
        "The provided url is invalid. Make sure the link starts with https://",
      ]);
      return;
    }

    const updateProfileQueryResult = await sendDBQuery(
      profileQueries.updateSheetLink(
        message.channel?.server?.id,
        message.user.id,
        profileName,
        args[0],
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

    await this.sendEmbed(message, null, [
      "Character sheet url has been successfully set to your profile.",
    ]);
  },
);
