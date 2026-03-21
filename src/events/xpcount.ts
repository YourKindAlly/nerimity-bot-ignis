import {type Message} from '@nerimity/nerimity.js';
import {BotEvent} from '../classes/event.js';
import {profileQueries, sendDBQuery} from "../utils/database.js";

export default new BotEvent(
    async function(message: Message) {
        if (!message.content) return;

        if (!message.channel?.server?.id) return;
        const profileQueryResult = await sendDBQuery(profileQueries.getActiveProfileRecord(message.channel?.server?.id, message.user.id));
        if (profileQueryResult instanceof Error) {
            await this.onDatabaseError(message, profileQueryResult, import.meta.filename);
            return;
        }

        if (profileQueryResult.rows.length === 0) return;

        const wordCount: number = message.content?.split(/\s+/).length;

        const min = 10;
        const max = 100;
        const baseXP = 1;

        if (wordCount < min) return;

        const multiplier = getMultiplierPercent(min, max, wordCount);
        const roundedMultiplier = Math.round(multiplier * 100) / 1000;
        const earnedXP = Math.ceil(wordCount * baseXP * roundedMultiplier);

        const updateProfileQueryResult = await sendDBQuery(profileQueries.updateXP(message.channel?.server?.id, message.user.id, earnedXP));

        if (updateProfileQueryResult instanceof Error) {
            await this.onDatabaseError(message, updateProfileQueryResult, import.meta.filename);
            return;
        }
    }
);

function getMultiplierPercent(min: number, max: number, value: number) {
    return (1 + (value - min) / (max - min)) <= 2 ? 1 + (value - min) / (max - min) : 2;
}