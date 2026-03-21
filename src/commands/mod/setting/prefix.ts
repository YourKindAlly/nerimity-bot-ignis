import { Command } from "../../../classes/command.js";
import { sendDBQuery, serverQueries } from "../../../utils/database.js";

export default new Command(
  import.meta.filename,
  ["pre", "p"],
  "Set server prefix.",
  "*prefix*",
  async function (message, args) {
    if (!args[0]) {
      await this.sendEmbed(message, "Use-case", [
        `setting ${this.name} ${this.argHints}`,
      ]);
      return;
    }

    if (!message.channel?.server) return;

    const newPrefix = args[0];
    const updateServerQueryResult = await sendDBQuery(
      serverQueries.updatePrefix(message.channel?.server?.id, newPrefix),
    );
    if (updateServerQueryResult instanceof Error) {
      await this.onDBError(
        message,
        updateServerQueryResult,
        import.meta.filename,
      );
      return;
    }

    await this.sendEmbed(message, null, [
      `The server's prefix has been changed to '${newPrefix}'.`,
    ]);
  },
);
