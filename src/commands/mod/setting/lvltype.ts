import {Command} from '../../../classes/command.js';
import {ExpProfiles, sendDBQuery, serverQueries} from "../../../utils/database.js";
import {logMsg} from "../../../utils/infomessages.js";
import {sendDatabaseError} from "../../../utils/consoleerrorhandler.js";
import {DefaultEmbed, Description} from "../../../classes/embed.js";

export default new Command(
    import.meta.filename,
    ['lvl'],
    'Set level type in the server.',
    '',
    async function(message, args) {
        if (!message.channel?.server) return;
        const serverQueryResult = await sendDBQuery(serverQueries.getRecord(message.channel.server.id));
        if (serverQueryResult instanceof Error) {
            sendDatabaseError(message, serverQueryResult, import.meta.filename);
            return;
        }

        let serverExpProfile: number;
        if (serverQueryResult.rows.length === 0) {
            const insertServerQueryResult = await sendDBQuery(serverQueries.createRecord(message.channel?.server?.id, message.channel?.server?.name));
            if (insertServerQueryResult instanceof Error) {
                await this.onDBError(message, insertServerQueryResult, import.meta.filename);
                return;
            }
            console.log(logMsg.NEW_SERVER_RECORD(message.channel?.server?.id));

            serverExpProfile = insertServerQueryResult.rows[0].exp_profile;
        } else {
            serverExpProfile = serverQueryResult.rows[0].exp_profile;
        }

        let currentProfile: string;
        switch (serverExpProfile) {
            case ExpProfiles.FIXED:
                currentProfile = 'Fixed';
                break;
            case ExpProfiles.GRADUAL:
                currentProfile = 'Gradual';
                break;
            case ExpProfiles.CUSTOM:
                currentProfile = 'Custom';
                break;
            default:
                await this.onGenericError(message, import.meta.filename, 'There was an error when fetching the level type.');
                return;
        }

        const descriptions = [
            new Description(null, [
                'Fixed: Pathfinder 2E style level progression',
                'Gradual: D&D 5e style level progression',
                'Custom: Use a custom formula to calculate experience',
                `Current exp profile: ${currentProfile}`
            ])
        ];

        const embed = new DefaultEmbed('Level types', descriptions);
        await message.reply(' ',
            {
                htmlEmbed: embed.build(),
                buttons: [
                    {
                        id: 'setting-leveltype-fixed',
                        label: 'Fixed'
                    },{
                        id: 'setting-leveltype-user',
                        label: 'Let users choose'
                    },
                    {
                        id: 'cancel',
                        label: 'Cancel'
                    }
                ]
            }
        );
    }
);