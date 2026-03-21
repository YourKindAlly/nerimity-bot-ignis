import {Command} from '../../../classes/command.js';
import {sendDBQuery, channelQueries} from "../../../utils/database.js";

export default new Command(
    import.meta.filename,
    ['a'],
    'Add a channel that collects profile experience.',
    '*channel_id*',
    async function(message, args) {
        if (!args[0]) {
            await this.sendEmbed(message,'Use-case', [`channel ${this.name} ${this.argHints}`]);
            return;
        }

        if (!message.channel?.server) return;

        const channelId = args[0];

        const channel = message.channel?.server?.channels.get(channelId);
        if (!channel) {
            await this.sendEmbed(message, null, ['This server has no channel by this id.']);
            return;
        }

        const channelQueryResult = await sendDBQuery(channelQueries.getRecord(message.channel?.server?.id, channelId));
        if (channelQueryResult instanceof Error) {
            await this.onDBError(message, channelQueryResult, import.meta.filename);
            return;
        }

        if (channelQueryResult.rows.length > 0) {
            await this.sendEmbed(message, null, ['This channel is already counting experience.']);
            return;
        }

        const channelInsertQueryResult = await sendDBQuery(channelQueries.createRecord(message.channel?.server?.id, channelId));
        if (channelInsertQueryResult instanceof Error) {
            await this.onDBError(message,channelInsertQueryResult, import.meta.filename);
            return;
        }

        await this.sendEmbed(message, null, ['The channel will now start counting experience.']);
    }
);