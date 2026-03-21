import {
  Message,
  type MessageButton,
  ServerChannel,
} from "@nerimity/nerimity.js";

export function sendDatabaseError(
  context: Message | MessageButton,
  error: Error,
  filePath?: string,
) {
  const fileInfo = filePath ? filePath : "";
  let msg =
    "There was an error connecting to the database" +
    "\nServer: " +
    context.channel?.server?.name +
    ", " +
    context.channel?.server?.id +
    "\nChannel: " +
    context.channel?.id +
    "\nUser: " +
    context.user?.username +
    ":" +
    context.user?.tag +
    ", " +
    context.user?.id +
    "\nError: " +
    error +
    "\nFile path: " +
    fileInfo;

  if (context instanceof Message) msg += context.content;
  else msg += "\nButton: " + context.id;

  console.error(msg);
}

export function sendGenericError(
  context: Message | MessageButton,
  filePath?: string,
  errorMessage?: string,
) {
  const channelName =
    context.channel instanceof ServerChannel ? context.channel + ", " : "";
  const fileInfo = filePath ? filePath : "";
  const errorText = errorMessage ? errorMessage : "";

  let msg =
    errorText +
    "\nServer: " +
    context.channel?.server?.name +
    ", " +
    context.channel?.server?.id +
    "\nChannel: " +
    channelName +
    context.channel?.id +
    "\nUser: " +
    context.user?.username +
    ":" +
    context.user?.tag +
    ", " +
    context.user?.id +
    "\nFile path: " +
    fileInfo;

  if (context instanceof Message)
    msg += "\nMessage content: " + context.content;
  else msg += "\nButton: " + context.id;

  console.error(msg);
}
