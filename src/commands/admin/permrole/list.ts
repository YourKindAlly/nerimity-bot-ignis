import {Command} from '../../../classes/command.js';
import {sendDBQuery, permissionQueries} from '../../../utils/database.js';
import {DefaultEmbed, Description} from "../../../classes/embed.js";

export default new Command(
    import.meta.filename,
    ['ls'],
    'View which server roles have bot permissions.',
    '',
    async function(message, args) {
        if (!message.channel?.server?.id) {
            const description = new Description();
            description.setTexts(['This server does not have any permission roles yet.']);

            const embed = new DefaultEmbed('Permission roles', [description]);

            await message.reply(' ', {htmlEmbed: embed.build()});
            return;
        }

        const permissionQueryResult = await sendDBQuery(permissionQueries.getRecords(message.channel?.server?.id));
        if (permissionQueryResult instanceof Error) {
            await this.onDBError(message, permissionQueryResult, import.meta.filename);
            return;
        }

        if (permissionQueryResult.rows.length === 0) {
            const description = new Description();
            description.setTexts(['Currently there are no roles with bot permissions.']);

            const embed = new DefaultEmbed('Permission roles', [description]);

            await message.reply(' ', {htmlEmbed: embed.build()});
            return;
        }

        let permissionRecords: string[][] = permissionQueryResult.rows.map(record => [record.role_name, record.role_id]);

        const descriptions: Description[] = [];

        for (const record of permissionRecords) {
            const description = new Description();
            description.appendText(`${record[0]}, ${record[1]}`);
        }

        const embed = new DefaultEmbed('Permission roles', descriptions);

        await message.reply(' ',  {
            htmlEmbed: embed.build()
        });
    }
);