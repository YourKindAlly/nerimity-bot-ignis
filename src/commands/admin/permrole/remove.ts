import {Command} from '../../../classes/command.js';
import {sendDBQuery, permissionQueries} from '../../../utils/database.js';

export default new Command(
    import.meta.filename,
    ['r'],
    'Remove bot permissions from a server role.',
    '*role_id*',
    async function(message, args) {
        if (!args[0]) {
            await this.sendEmbed(message,'Use-case', [`permrole ${this.name} ${this.argHints}`]);
            return;
        }

        if(!message.channel?.server?.id) return;

        const roleId = args[0];
        const permissionQueryResult = await sendDBQuery(permissionQueries.getRecord(message.channel?.server?.id, roleId));
        if (permissionQueryResult instanceof Error) {
            await this.onDBError(message, permissionQueryResult, import.meta.filename);
            return;
        }

        if (permissionQueryResult.rows.length === 0) {
            await this.sendEmbed(message, null, ['This role didn\'t have bot permissions to begin with.']);
            return;
        }

        const deletePermissionQueryResult = await sendDBQuery(
            permissionQueries.deleteRecord(
                message.channel?.server?.id,
                roleId
            )
        );

        if (deletePermissionQueryResult instanceof Error) {
            await this.onDBError(message, deletePermissionQueryResult, import.meta.filename);
            return;
        }

        await this.sendEmbed(message, null, ['Role ID has successfully been revoked of bot permissions.'])
    }
);