import { Command } from "../../../classes/command.js";
import {
  sendDBQuery,
  serverQueries,
  getErrorLevel,
} from "../../../utils/database.js";
import { sendGenericError } from "../../../utils/consoleerrorhandler.js";

export default new Command(
  import.meta.filename,
  ["e"],
  "Set the error notification level. 0 disables error messaging altogether, 1 only send error messages for commands. 2 enables all error messages.",
  "*2*",
  async function (message, args) {
    if (!args[0]) {
      await this.sendEmbed(message, "Use-case", [
        `setting ${this.name} ${this.argHints}`,
      ]);
      return;
    }

    if (!message.channel?.server?.id) return;

    let userInput: number;
    try {
      userInput = parseInt(args[0]);
    } catch {
      await message.reply(
        "Use-case: setting error *2*\n0 disable all error messages\n1 only enable command error messages\n2 enable all error messages",
      );
      return;
    }

    if (userInput > 2 || userInput < 0) {
      await message.reply(
        "Use-case: setting error *2*\n0 disable all error messages\n1 only enable command error messages\n2 enable all error messages",
      );
      return;
    }

    const chosenLevel = getErrorLevel(userInput);
    if (chosenLevel instanceof Error) {
      sendGenericError(
        message,
        import.meta.filename,
        "There was an error when processing user input.",
      );
      return;
    }

    const updateServerQueryResult = await sendDBQuery(
      serverQueries.updateErrorLevel(
        message.channel?.server?.id,
        chosenLevel.level,
      ),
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
      'The error notification level has been set to "' +
        chosenLevel.name +
        '".',
    ]);
  },
);
