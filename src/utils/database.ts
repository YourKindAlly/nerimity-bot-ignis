import { config } from "dotenv";
import { Pool, type QueryResult } from "pg";
import { ErrorLevel } from "../classes/errorlevel.js";

config();
const pool = new Pool({
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT ?? "5432"),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
});

export async function sendDBQuery(sqlQuery: (string | number)[]) {
  const client = await pool.connect();

  let result: QueryResult | Error;
  const [query, ...args] = sqlQuery;
  if (typeof query !== "string") return new Error();

  try {
    result = await client.query(query, args);
  } catch (error) {
    client.release();
    return error as Error;
  }

  client.release();
  return result;
}

export const serverQueries = {
  getRecord: (serverId: string) => {
    return [
      "SELECT * FROM servers WHERE server_id = $1::text",
      serverId,
    ];
  },
  createRecord: (serverId: string, serverName: string) => {
    return [
      "INSERT INTO servers (server_id, server_name) VALUES ($1::text, $2::text)",
      serverId,
      serverName,
    ];
  },
  updateMaxProfiles: (serverId: string, maxProfiles: number) => {
    return [
      "UPDATE servers SET max_profiles = $1 WHERE server_id = $2::text",
      maxProfiles,
      serverId,
    ];
  },
  updateLevelType: (serverId: string, levelType: number) => {
    return [
      "UPDATE servers SET level_type = $1 WHERE server_id = $2::text",
      levelType,
      serverId,
    ];
  },
  updatePrefix: (serverId: string, prefix: string) => {
    return [
      "UPDATE servers SET prefix = $1::text WHERE server_id = $2::text",
      prefix,
      serverId,
    ];
  },
  updateBotChannel: (serverId: string, channelId: string) => {
    return [
      "UPDATE servers SET bot_channel = $1::text WHERE server_id = $2::text",
      channelId,
      serverId,
    ];
  },
  updateErrorLevel: (serverId: string, errorLevel: number) => {
    return [
      "UPDATE servers SET error_level = $1 WHERE server_id = $2::text",
      errorLevel,
      serverId,
    ];
  },
};

export const permissionQueries = {
  getRecords: (serverId: string) => {
    return [
      "SELECT * FROM permissions WHERE server_id = $1::text",
      serverId,
    ];
  },
  getRecord: (serverId: string, roleId: string) => {
    return [
      "SELECT * FROM permissions WHERE server_id = $1::text AND role_id = $2::text",
      serverId,
      roleId,
    ];
  },
  createRecord: (serverId: string, roleId: string, roleName: string) => {
    return [
      "INSERT INTO permissions (server_id, role_id, role_name) VALUES ($1::text, $2::text, $3::text)",
      serverId,
      roleId,
      roleName,
    ];
  },
  deleteRecord: (serverId: string, roleId: string) => {
    return [
      "DELETE FROM permissions WHERE server_id = $1::text AND role_id = $2::text",
      serverId,
      roleId,
    ];
  },
};

export const profileQueries = {
  getRecords: (serverId: string, userId: string) => {
    return [
      "SELECT * FROM profiles WHERE server_id = $1::text AND user_id = $2::text",
      serverId,
      userId,
    ];
  },
  getRecord: (serverId: string, userId: string, profileName: string) => {
    return [
      "SELECT * FROM profiles WHERE server_id = $1::text AND user_id = $2::text AND profile_name = $3::text",
      serverId,
      userId,
      profileName,
    ];
  },
  getActiveProfileRecord: (serverId: string, userId: string) => {
    return [
      "SELECT * FROM profiles WHERE server_id = $1::text AND user_id = $2::text AND active = TRUE",
      serverId,
      userId,
    ];
  },
  createRecord: (serverId: string, userId: string, profileName: string) => {
    return [
      "INSERT INTO profiles (server_id, user_id, profile_name) VALUES ($1::text, $2::text, $3::text)",
      serverId,
      userId,
      profileName,
    ];
  },
  updateSheetLink: (
    serverId: string,
    userId: string,
    profileName: string,
    url: string,
  ) => {
    return [
      "UPDATE profiles SET sheet_url = $1::text WHERE server_id = $2::text AND user_id = $3::text AND profile_name = $4::text",
      url,
      serverId,
      userId,
      profileName,
    ];
  },
  updateRecord: (
    serverId: string,
    userId: string,
    newProfileName: string,
    previousProfileName: string,
  ) => {
    return [
      "UPDATE profiles SET profile_name = $1::text WHERE server_id = $2::text AND user_id = $3::text AND profile_name = $4::text",
      newProfileName,
      serverId,
      userId,
      previousProfileName,
    ];
  },
  updateActivation: (serverId: string, userId: string, profileName: string) => {
    return [
      "UPDATE profiles SET active = FALSE WHERE server_id = $1::text AND user_id = $2::text; UPDATE profiles SET active = TRUE WHERE server_id = $1::text AND user_id = $2::text AND profile_name = $3::text",
      serverId,
      userId,
      profileName,
    ];
  },
  updateXP: (serverId: string, userId: string, earnedXP: number) => {
    return [
      "UPDATE profiles SET total_exp = (total_exp + $1) WHERE server_id = $2::text AND user_id = $3::text AND active = TRUE",
      earnedXP,
      serverId,
      userId,
    ];
  },
  updateLevelType: (
    serverId: string,
    userId: string,
    profileName: string,
    levelType: number,
  ) => {
    return [
      "UPDATE profiles SET level_type = $1 WHERE server_id = $2::text AND user_id = $3::text AND profile_name = $4::text",
      levelType,
      serverId,
      userId,
      profileName,
    ];
  },
  deleteRecord: (serverId: string, userId: string, profileName: string) => {
    return [
      "DELETE FROM profiles WHERE server_id = $1::text AND user_id = $2::text AND profile_name = $3::text",
      serverId,
      userId,
      profileName,
    ];
  },
};

export const channelQueries = {
  getRecords: (serverId: string) => {
    return [
      "SELECT * FROM channels WHERE server_id = $1::text",
      serverId,
    ];
  },
  getRecord: (serverId: string, channelId: string) => {
    return [
      "SELECT * FROM channels WHERE server_id = $1::text AND channel_id = $2::text",
      serverId,
      channelId,
    ];
  },
  createRecord: (serverId: string, channelId: string) => {
    return [
      "INSERT INTO channels (server_id, channel_id) VALUES ($1::text, $2::text)",
      serverId,
      channelId,
    ];
  },
  deleteRecord: (serverId: string, channelId: string) => {
    return [
      "DELETE FROM channels WHERE server_id = $1::text AND channel_id = $2::text",
      serverId,
      channelId,
    ];
  },
};

export function hasAllLogPerm(permLevel: number) {
  return permLevel === errorLevels.all.level;
}

export function hasCommandLogPerm(permLevel: number) {
  return permLevel >= errorLevels.command.level;
}

export const ExpProfiles = {
  FIXED: 0,
  GRADUAL: 1,
  CUSTOM: 2,
  USER: 3,
};

const errorLevels = {
  all: new ErrorLevel("all", 2),
  command: new ErrorLevel("command", 1),
  none: new ErrorLevel("none", 0),
};

export function getErrorLevel(level: number) {
  switch (level) {
    case 0:
      return errorLevels.none;
    case 1:
      return errorLevels.command;
    case 2:
      return errorLevels.all;
    default:
      return new Error();
  }
}
