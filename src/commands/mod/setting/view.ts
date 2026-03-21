import {Command} from '../../../classes/command.js';
import {sendDBQuery, serverQueries} from "../../../utils/database.js";

export default new Command(
    import.meta.filename,
    ['v'],
    'View the server\'s current settings.',
    '',
    async function(message, args) {
        if (!message.channel?.server?.id) return;
        const serverQueryResult = await sendDBQuery(serverQueries.getRecord(message.channel?.server?.id,));

        if (serverQueryResult instanceof Error) {
            await this.onDBError(message, serverQueryResult, import.meta.filename);
            return;
        }

        const serverInfo = serverQueryResult.rows[0];
        const descriptions = [
            `Prefix: ${serverInfo.prefix}`,
            `Error notification level: ${serverInfo.error_level}`,
            `Server experience profile: ${serverInfo.exp_profile}`,
            `Max profiles per user: ${serverInfo.max_profiles}`,
            `Bot channel id: ${serverInfo.bot_channel}`
        ];

        await this.sendEmbed(message, serverInfo.server_name, descriptions);
    }
);