import {Command} from '../../../classes/command.js';
import {channelQueries, sendDBQuery} from "../../../utils/database.js";
import {Description} from "../../../classes/embed.js";

export default new Command(
    import.meta.filename,
    ['l'],
    'List all channels that count experience.',
    '',
    async function (message, args) {
        if (!message.channel?.server?.id) return;

        const channelQueryResult = await sendDBQuery(channelQueries.getRecords(message.channel?.server?.id));
        if (channelQueryResult instanceof Error) {
            await this.onDBError(message, channelQueryResult, import.meta.filename);
            return;
        }
        if (channelQueryResult.rows.length === 0) {
            await this.sendEmbed(message, null, ['No channels are counting experience as of now.']);
            return;
        }

        const descriptions: string[] = [];
        for (const channel of channelQueryResult.rows) {
            descriptions.push(`${channel.channel_id}`);
        }

        await this.sendEmbed(message, null, descriptions);
    }
);