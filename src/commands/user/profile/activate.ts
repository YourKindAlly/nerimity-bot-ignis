import { Command } from "../../../classes/command.js";
import { sendDBQuery, profileQueries } from "../../../utils/database.js";

export default new Command(
  import.meta.filename,
  ["a"],
  "Enable one of your profiles to be able to collect experience.",
  "*profile_name*",
  async function (message, args) {
    if (!args[0]) {
      await this.sendEmbed(message, "Use-case", [
        `profile ${this.name} ${this.argHints}`,
      ]);
      return;
    }

    if (!message.channel?.server?.id) return;

    const profileName = args.join(" ");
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
      await this.sendEmbed(message, null, [
        "You don't have any profiles by this name.",
      ]);
      return;
    }

    const insertProfileQueryResult = await sendDBQuery(
      profileQueries.updateActivation(
        message.channel?.server?.id,
        message.user.id,
        profileName,
      ),
    );
    if (insertProfileQueryResult instanceof Error) {
      await this.onDBError(
        message,
        insertProfileQueryResult,
        import.meta.filename,
      );
      return;
    }

    await this.sendEmbed(message, null, ["Your profile has been activated."]);
  },
);
