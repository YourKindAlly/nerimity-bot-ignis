import {Button} from '../classes/button.js';
import {sendDBQuery, serverQueries, profileQueries} from "../utils/database.js";

export default new Button(
    async function(button) {
        const buttonMessage = button.client.messages.cache.get(button.messageId);
        if (!buttonMessage) {
            await this.onGenericError(button);
            if (button.message) await button.message.delete();
            return;
        }

        if (!buttonMessage.replies) return;
        if (button.user?.id !== buttonMessage.replies.first()?.user?.id) return;

        if (!button.channel?.server?.id) return;
        const prefixQueryResult = await sendDBQuery(serverQueries.getRecord(button.channel?.server?.id));
        if (prefixQueryResult instanceof Error) {
            await this.onDBError(button, prefixQueryResult);
            await buttonMessage.delete();
            return;
        }

        const prefix: string = prefixQueryResult.rows[0].prefix;

        const args = buttonMessage.replies.first()?.content?.substring(prefix.length).trim().split(/\s+/);
        if (!args) return;

        const [,, ...profileArgs] = args;

        const profileName = profileArgs.join(' ');
        await buttonMessage.delete();

        if (!button.user) return;
        const profileQueryResult = await sendDBQuery(
            profileQueries.getRecord(
                button.channel?.server?.id,
                button.user?.id,
                profileName
            )
        );

        if (profileQueryResult instanceof Error) {
            await this.onDBError(button, profileQueryResult);
            await buttonMessage.delete();
            return;
        }

        if (profileQueryResult.rows.length === 0) {
            await button.channel?.send('You don\'t have a profile by this name in this server.');
            return;
        }

        const deleteProfileQueryResult = await sendDBQuery(
            profileQueries.deleteRecord(
                button.channel?.server?.id,
                button.user?.id,
                profileName
            )
        );

        if (deleteProfileQueryResult instanceof Error) {
            await this.onDBError(button, deleteProfileQueryResult);
            await buttonMessage.delete();
            return;
        }

        await buttonMessage.delete();
        await button.channel?.send('Your profile ' + profileName + ' has been successfully deleted.');
    }
);