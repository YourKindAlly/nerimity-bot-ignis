import {Command} from '../../../classes/command.js';
import {profileQueries, sendDBQuery, serverQueries, ExpProfiles} from "../../../utils/database.js";
import {fixedLevelProgression} from "../../../utils/levelcalculator.js";
import {sendDatabaseError} from "../../../utils/consoleerrorhandler.js";
import profile from "../profile.js";

export default new Command(
    import.meta.filename,
    ['v'],
    'View profile information.',
    '*profile_name*',
    async function(message, args) {
        if (!args[0]) {
            await this.sendEmbed(message,'Use-case', [`profile ${this.name} ${this.argHints}`]);
            return;
        }

        if (!message.channel?.server?.id) return;

        const serverQueryResult = await sendDBQuery(
            serverQueries.getRecord(message.channel?.server?.id,)
        );

        if (serverQueryResult instanceof Error) {
            sendDatabaseError(message, serverQueryResult, import.meta.filename);
            return;
        }

        const profileName = args.join(' ');
        const profileQueryResult = await sendDBQuery(
            profileQueries.getRecord(message.channel?.server?.id, message.user.id, profileName)
        );

        if (profileQueryResult instanceof Error) {
            await this.onDBError(message, profileQueryResult);
            return;
        }

        if (profileQueryResult.rows.length === 0) {
            await this.sendEmbed(message, null, ['You don\'t have a profile by this name.']);
            return;
        }

        const levelProgress = getLevelProgress(
            serverQueryResult.rows[0].exp_profile,
            profileQueryResult.rows[0].exp_profile,
            profileQueryResult.rows[0].total_exp
        );

        if (!levelProgress) {
            // TODO: Add error handling
            return;
        }

        const activeText = profileQueryResult.rows[0].active ? 'Active' : 'Inactive';

        if (profileQueryResult.rows[0].url) {
            await this.sendEmbed(message, profileName, [
                activeText,
                `Level: ${levelProgress.level}`,
                `Progress: ${levelProgress.progress}`,
                `Character sheet: ${profileQueryResult.rows[0].url}`,
                '**Never** click on links you don\'t trust!'
            ]);

            return;
        }

        await this.sendEmbed(message, profileName, [
            activeText,
            `Level: ${levelProgress.level}`,
            `Progress: ${levelProgress.progress}`
        ]);
    }
);

function getLevelProgress(serverExpProfile: number, profileLvlType: number, experience: number) {
    let lvlType = serverExpProfile;

    if (serverExpProfile === ExpProfiles.USER)
        lvlType = profileLvlType;

    switch (lvlType) {
        case ExpProfiles.FIXED:
            return fixedLevelProgression(experience);
    }
}