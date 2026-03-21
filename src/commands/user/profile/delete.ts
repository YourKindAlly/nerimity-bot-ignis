import {Command} from '../../../classes/command.js';
import {sendDBQuery, profileQueries} from '../../../utils/database.js';
import {DefaultEmbed, Description} from "../../../classes/embed.js";

export default new Command(
    import.meta.filename,
    ['d'],
    'Delete one of your profiles on this server.',
    '*profile_name*',
    async function(message, args) {
        if (!args[0]) {
            await this.sendEmbed(message,'Use-case', [`profile ${this.name} ${this.argHints}`]);
            return;
        }

        const profileName = args.join(' ');
        if (!message.channel?.server?.id) return;

        const profileQueryResult = await sendDBQuery(profileQueries.getRecord(message.channel?.server?.id, message.user.id, profileName));
        if (profileQueryResult instanceof Error) {
            await this.onDBError(message, profileQueryResult, import.meta.filename);
            return;
        }

        if (profileQueryResult.rows.length === 0) {
            await this.sendEmbed(message, null, [`You have no profile by the name ${profileName}`]);
            return;
        }

        const embed = new DefaultEmbed('Delete profile', [
            new Description(
                null,
                ['Are you sure you want to delete this profile? This action is permanent.']
            )
        ]);

        await message.reply(' ', {
            htmlEmbed: embed.build(),
            buttons: [
                {
                    id: 'profile-delete-yes',
                    label: 'Yes'
                },
                {
                    id: 'cancel',
                    label: 'No'
                }
            ]
        });
    }
);