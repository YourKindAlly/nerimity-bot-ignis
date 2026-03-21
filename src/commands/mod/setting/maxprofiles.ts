import {Command} from '../../../classes/command.js';
import {sendDBQuery, serverQueries} from "../../../utils/database.js";

export default new Command(
    import.meta.filename,
    ['mp', 'max'],
    'Set the max profiles allowed per user in the server.',
    '*5*',
    async function(message, args) {
        if (!args[0]) {
            await this.sendEmbed(message,'Use-case', [`setting ${this.name} ${this.argHints}`]);
            return;
        }

        let chosenMax: number;
        try {
            chosenMax = parseInt(args[0]);
        } catch {
            await this.sendEmbed(message, 'Error', ['Please only use a whole number that is 10 or less.']);
            return;
        }

        if (chosenMax > 10) {
            await this.sendEmbed(message, null, ['The server can have a max of 10 user profiles per user.']);
            return;
        }

        if (!message.channel?.server) return;

        const updateServerQueryResult = await sendDBQuery(
            serverQueries.updateMaxProfiles(
                message.channel?.server?.id,
                chosenMax
            )
        );

        if (updateServerQueryResult instanceof Error) {
            await this.onDBError(message, updateServerQueryResult, import.meta.filename);
            return;
        }

        await this.sendEmbed(message, null, ['The server\'s max user profiles have been updated.']);
    }
);