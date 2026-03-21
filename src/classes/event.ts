import {type Message, ServerChannel} from '@nerimity/nerimity.js';
import {sendDatabaseError} from '../utils/consoleerrorhandler.js';
import {hasAllLogPerm, sendDBQuery, serverQueries} from "../utils/database.js";
import {errorMsg} from '../utils/infomessages.js';

export class BotEvent {
    execute: (message: Message) => Promise<void>

    constructor(callback: (this: BotEvent, message: Message) => Promise<void>) {
        this.execute = callback;
    }

    async onDatabaseError(message: Message, error: Error, filePath?: string) {
        if (filePath ) sendDatabaseError(message, error, filePath);
        else sendDatabaseError(message, error);

        if (!message.channel?.server?.id) return;
        const serverQueryResult = await sendDBQuery(serverQueries.getRecord(message.channel?.server?.id));
        if (serverQueryResult instanceof Error) return;

        if (!hasAllLogPerm(serverQueryResult.rows[0].error_level)) return;

        await sendErrorToChannel(message, serverQueryResult.rows[0].error_level);
    }
}

async function sendErrorToChannel(message: Message, botChannelId: string | null) {
    if (!botChannelId) {
        await message.channel.send(errorMsg.DATABASE);
        return;
    }

    const botChannel = message.channel?.server?.channels.get(botChannelId);
    if (!(botChannel instanceof ServerChannel)) {
        await message.channel.send(errorMsg.DATABASE);
        return;
    }

    await botChannel.send(errorMsg.DATABASE);
}