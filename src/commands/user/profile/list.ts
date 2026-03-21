import {Command} from '../../../classes/command.js';
import {sendDBQuery, profileQueries, serverQueries} from '../../../utils/database.js';
import {fixedLevelProgression} from "../../../utils/levelcalculator.js";
import {Profile} from '../../../classes/profile.js';
import {sendDatabaseError} from "../../../utils/consoleerrorhandler.js";
import {DefaultEmbed, Description} from "../../../classes/embed.js";

export default new Command(
    import.meta.filename,
    ['ls'],
    'List your profiles in this server.',
    '',
    async function(message, args) {
        if (!message.channel?.server?.id) return;

        const serverQueryResult = await sendDBQuery(serverQueries.getRecord(message.channel?.server?.id));
        if (serverQueryResult instanceof Error) {
            sendDatabaseError(message, serverQueryResult, import.meta.filename);
            return;
        }

        const profileQueryResult = await sendDBQuery(
            profileQueries.getRecords(message.channel?.server?.id, message.user.id));
        if (profileQueryResult instanceof Error) {
            await this.onDBError(message, profileQueryResult, import.meta.filename);
            return;
        }

        if (profileQueryResult.rows.length === 0) {
            await this.sendEmbed(message, null, ['You don\'t have any profiles on this server']);
            return;
        }

        let profileRecords = profileQueryResult.rows.map(result => new Profile(
                result.profile_name,
                result.total_exp,
                result.active
        ));

        const description = new Description();
        for (const profile of profileRecords) {
            description.appendText(`${profile.name} lvl ${fixedLevelProgression(profile.exp).level}` + (profile.active ? ', Active' : ''));
        }

        const embed = new DefaultEmbed('Profiles', [description]);
        await message.reply(' ', {htmlEmbed: embed.build()});
    }
);