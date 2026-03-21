import {type MessageButton, ServerChannel} from '@nerimity/nerimity.js';
import {sendDatabaseError, sendGenericError} from "../utils/consoleerrorhandler.js";
import {sendDBQuery, hasCommandLogPerm, serverQueries} from "../utils/database.js";
import {errorMsg} from "../utils/infomessages.js";

export class Button {
    execute: (button: MessageButton) => Promise<void>;

    constructor(execute: (this: Button, button: MessageButton) => Promise<void>) {
        this.execute = execute;
    }

    async onDBError(button: MessageButton, error: Error, filePath?: string) {
        if (filePath ) sendDatabaseError(button, error, filePath);
        else sendDatabaseError(button, error);

        if (!button.channel?.server?.id) return;

        const serverQueryResult = await sendDBQuery(serverQueries.getRecord(button.channel?.server?.id));
        if (serverQueryResult instanceof Error) return;

        if (!hasCommandLogPerm(serverQueryResult.rows[0].error_level)) return;

        await sendErrorToChannel(button, serverQueryResult.rows[0].bot_channel);
    }

    async onGenericError(button: MessageButton, filePath?: string, errorMsg?: string) {
        if (errorMsg) sendGenericError(button, filePath, errorMsg);
        if (filePath) sendGenericError(button, filePath);
        else sendGenericError(button);

        if (!button.channel?.server?.id) return;

        const serverQueryResult = await sendDBQuery(serverQueries.getRecord(button.channel?.server?.id));
        if (serverQueryResult instanceof Error) return;

        if (!hasCommandLogPerm(serverQueryResult.rows[0].error_level)) return;

        await sendErrorToChannel(button, serverQueryResult.rows[0].bot_channel);
    }
}

async function sendErrorToChannel(button: MessageButton, botChannelId: string | null) {
    if (!botChannelId) {
        await button.channel.send(errorMsg.DATABASE);
        return;
    }

    const botChannel = button.channel?.server?.channels.get(botChannelId);
    if (!(botChannel instanceof ServerChannel)) {
        await button.channel.send(errorMsg.DATABASE);
        return;
    }

    await botChannel.send(errorMsg.DATABASE);
}