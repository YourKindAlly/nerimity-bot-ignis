import {Button} from '../classes/button.js';
import {sendDBQuery, serverQueries, ExpProfiles} from '../utils/database.js';

export default new Button(
    async function(button) {
        const buttonMessage = button.client.messages.cache.get(button.messageId);
        if (!buttonMessage) {
            await this.onGenericError(button);
            return;
        }

        if (!button.channel.server) return;
        const updateExpProfileQueryResult = await sendDBQuery(serverQueries.updateLevelType(button.channel.server.id, ExpProfiles.USER));
        if (updateExpProfileQueryResult instanceof Error) {
            await this.onDBError(button, updateExpProfileQueryResult, import.meta.filename);
            await buttonMessage.delete();
            return;
        }

        await buttonMessage.delete();
        await button.channel.send('Changed the server\'s experience profile to \'User\'.');
    }
);