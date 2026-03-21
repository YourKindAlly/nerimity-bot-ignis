import { ServerChannel } from "@nerimity/nerimity.js";
import { Command } from "../../../classes/command.js";
import { sendDBQuery, serverQueries } from "../../../utils/database.js";

export default new Command(
  import.meta.filename,
  ["bc"],
  "Set bot announcement channel.",
  "*channel_id*",
  async function (message, args) {
    if (!args[0]) {
      await this.sendEmbed(message, "Use-case", [
        `setting ${this.name} ${this.argHints}`,
      ]);
      return;
    }

    if (!message.channel?.server) return;

    const userInput = args.join(" ");
    const channel = message.channel?.server?.channels.get(userInput);
    if (!(channel instanceof ServerChannel)) {
      await this.sendEmbed(message, null, [
        "The channel id doesn't exist on this server.",
      ]);
      return;
    }

    const updateServerQueryResult = await sendDBQuery(
      serverQueries.updateBotChannel(message.channel?.server?.id, channel.id),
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
      "The bot has been set to send announcements to the channel.",
    ]);
  },
);
