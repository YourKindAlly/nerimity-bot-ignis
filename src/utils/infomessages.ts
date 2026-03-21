export const errorMsg = {
  DATABASE:
    "There was an issue when sending the query to the database. Contact Ignis's maintainer.",
  SERVER_ROLE:
    "There was an issue when attempting to access server roles. Contact Ignis's maintainer.",
  FETCH_MESSAGE:
    "There was an issue when attempting to fetch the message ID. Contact Ignis's maintainer.",
  CALCULATION:
    "There was an issue when calculating your dice roll. Contact Ignis's maintainer.",
  EXP_PROFILE:
    "There was an issue fetching the experience profile. Contact Ignis's maintainer.",
};

export const infoMsg = {
  PERMISSIONS: "You lack the required permissions to run this command.",
};

export const logMsg = {
  NEW_SERVER_RECORD: (serverId: string) =>
    "A new server record has been created: " + serverId,
};
