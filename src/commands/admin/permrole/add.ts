import { Command } from "../../../classes/command.js";
import { sendDBQuery, permissionQueries } from "../../../utils/database.js";
import { DefaultEmbed, Description } from "../../../classes/embed.js";

export default new Command(
  import.meta.filename,
  ["a"],
  "Add a new permission role for this server.",
  "*role_id*",
  async function (message, args) {
    const roleId = args[0] ? args[0] : undefined;

    if (!roleId || !message.channel?.server?.roles.cache.get(roleId)) {
      await this.sendEmbed(message, "Use-case", [
        `permrole ${this.name} ${this.argHints}`,
      ]);
      return;
    }

    if (!message.channel?.server) return;

    const permissionQueryResult = await sendDBQuery(
      permissionQueries.getRecord(message.channel?.server?.id, roleId),
    );
    if (permissionQueryResult instanceof Error) {
      await this.onDBError(
        message,
        permissionQueryResult,
        import.meta.filename,
      );
      return;
    }

    if (permissionQueryResult.rows.length > 0) {
      await this.sendEmbed(message, null, [
        "This role already has bot permissions.",
      ]);
      return;
    }

    const roleName = message.channel?.server?.roles.cache.get(roleId)?.name;
    if (!roleName) {
      await this.onGenericError(
        message,
        import.meta.filename,
        "There was an error when fetching the server role.",
      );
      return;
    }

    const insertPermissionQueryResult = await sendDBQuery(
      permissionQueries.createRecord(
        message.channel?.server?.id,
        roleId,
        roleName,
      ),
    );
    if (insertPermissionQueryResult instanceof Error) {
      await this.onDBError(
        message,
        insertPermissionQueryResult,
        import.meta.filename,
      );
      return;
    }

    await this.sendEmbed(message, "Permission roles", [
      `Role ID ${roleId} has successfully been assigned bot permissions.`,
    ]);
  },
);
