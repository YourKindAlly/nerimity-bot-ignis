import {Button} from '../classes/button.js';

export default new Button(
    async function(button) {
        const buttonMessage = button.client.messages.cache.get(button.messageId);
        if (!buttonMessage) {
            await this.onGenericError(button);
            return;
        }

        if (!buttonMessage.replies) return;
        if (button.user?.id !== buttonMessage.replies.first()?.user?.id) return;

        await buttonMessage.delete();
        await button.channel?.send('Action has been aborted.');
    }
);