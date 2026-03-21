import {config} from 'dotenv';
import path from 'node:path';
import {Client, Events} from '@nerimity/nerimity.js';
import {executeCommand} from './utils/commandhandler.js';
import {executeButton} from './utils/buttonhandler.js';
import {sendDatabaseError} from './utils/consoleerrorhandler.js';
import {errorMsg} from './utils/infomessages.js';
import {sendDBQuery, getErrorLevel, serverQueries, channelQueries} from './utils/database.js';

config();

const client = new Client();

client.on(Events.Ready, () => {
    console.log('Connected as ' + client.user?.username + '.');
});

client.on(Events.MessageCreate, async (message) => {
    if (message.user.id === client.user?.id) return;
    if (!message.channel?.server) return;

    const serverQueryResult = await sendDBQuery(serverQueries.getRecord(message.channel?.server?.id));

    if (serverQueryResult instanceof Error) {
        sendDatabaseError(message, serverQueryResult, import.meta.filename);
        return;
    }

    let prefix: string;

    if (serverQueryResult.rows.length === 0) {
        const insertSearchQueryResult = await sendDBQuery(
            serverQueries.createRecord(
                message.channel?.server?.id,
                message.channel?.server?.name
            )
        );

        if (insertSearchQueryResult instanceof Error) {
            sendDatabaseError(message, insertSearchQueryResult, import.meta.filename);
            return;
        }

        prefix = '!';
    } else {
        prefix = serverQueryResult.rows[0].prefix;
    }

    if (message.content?.startsWith(prefix)) {
        await executeCommand(message, prefix);
        return;
    }

    const channelQueryResult = await sendDBQuery(channelQueries.getRecords(message.channel?.server?.id));
    if (channelQueryResult instanceof Error) {
        sendDatabaseError(message, channelQueryResult, import.meta.filename);

        if (getErrorLevel(serverQueryResult.rows[0].error_level)) return;

        await message.channel?.send(errorMsg.DATABASE);
        return;
    }

    const isExpChannel = channelQueryResult.rows.some(record => record.channel_id === message.channel?.id);
    if (!isExpChannel) return;

    const file = await import(path.join(import.meta.dirname, 'events', 'xpcount.js'));
    const xpCounter = file.default;
    await xpCounter.execute(message);
});

client.on(Events.MessageButtonClick, async (button) => {
    await executeButton(button);
});

function startClient() {
    if (!process.env.TOKEN) {
        console.log('There was an error logging into the client!');
        return;
    }

    client.login(process.env.TOKEN);
}

startClient();