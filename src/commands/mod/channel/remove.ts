import {Command} from '../../../classes/command.js';
import {sendDBQuery, channelQueries} from '../../../utils/database.js';

export default new Command(
    import.meta.filename,
    ['r'],
    'Remove channel permissions from counting experience.',
    '*channel_id*',
    async function(message, args) {
        if (!args[0]) {
            await this.sendEmbed(message,'Use-case', [`channel ${this.name} ${this.argHints}`]);
            return;
        }

        if (!message.channel?.server?.id) return;

        const channelId = args[0];
        const channelQueryResult = await sendDBQuery(channelQueries.getRecord(message.channel?.server?.id, channelId));
        if (channelQueryResult instanceof Error) {
            await this.onDBError(message, channelQueryResult, import.meta.filename);
            return;
        }

        if (channelQueryResult.rows.length === 0) {
            await message.reply('There are no channels that count experience in this server.');
            return;
        }

        const deleteChannelQueryResult = await sendDBQuery(channelQueries.deleteRecord(message.channel?.server?.id, channelId));
        if (deleteChannelQueryResult instanceof Error) {
            await this.onDBError(message, deleteChannelQueryResult, import.meta.filename);
            return;
        }

        await message.reply('The channel will no longer count experience.');
    }
);