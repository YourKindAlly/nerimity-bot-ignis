import path from 'node:path';
import {existsSync} from "node:fs";
import {Command} from '../../classes/command.js';
import {DefaultEmbed, Description} from '../../classes/embed.js';
import {getUserPermissions} from "../../utils/commandhandler.js";
import {findCommand, getCommandFileNames} from '../../utils/filesearch.js';

export default new Command(
    import.meta.filename,
    ['h'],
    'Shows all available commands.',
    '',
    async function(message, args) {
        const userPerms = await getUserPermissions(message);

        if (args[0] && args[1]) {
            for (const perm of userPerms) {
                if (!existsSync(path.join(import.meta.dirname, '..', perm, args[0]))) continue;
                if (!existsSync(path.join(import.meta.dirname, '..', perm, args[0], args[1]) + '.js')) continue;

                const command = await findCommand(path.join(perm, args[0]), args[1]);

                await message.reply(args[0] + ' ' + command.name + ': ' + command.description);
                return;
            }
        } else if (args[0]) {
            for (const perm of userPerms) {
                if (!existsSync(path.join(import.meta.dirname, perm, args[0]) + '.js')) continue;

                const command = await findCommand(perm, args[0]);

                await message.reply(command.name + ': ' + command.description);
                return;
            }
        }

        let helpTips: Description[] = [];

        for (const perm of userPerms) {
            const description = new Description();
            description.setSubtitle(perm.charAt(0).toUpperCase() + perm.slice(1));

            const fileNames = await getCommandFileNames(path.join(import.meta.dirname, '..', perm));

            for (const fileName of fileNames) {
                const file = await import(path.join('..', perm, fileName));
                const command: Command = file.default;
                description.appendText(command.name + ': ' + command.description);
            }

            helpTips.push(description);
        }

        if (helpTips.length === 0) {
            await message.reply('There was an issue when fetching the commands.');
            return;
        }

        const embed = new DefaultEmbed('Commands', helpTips);

        await message.reply(' ', {htmlEmbed: embed.build()});
    }
);