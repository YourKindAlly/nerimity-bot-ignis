import {Command} from '../../classes/command.js';

export default new Command(
    import.meta.filename,
    [],
    'Tests the XP progression per word count.',
    '*5 10 100 text*',
    async function(message, args) {
        if (args.length < 4) {
            await this.sendEmbed(message,'Use-case', [`${this.name} ${this.argHints}`]);
            return;
        }

        let xpGain: number;
        let min: number;
        let max: number;

        try {
            xpGain = parseInt(args[0] as string);
            min = parseInt(args[1] as string);
            max = parseInt(args[2] as string);
        } catch {
            await this.sendEmbed(message,'Use-case', [`${this.name} ${this.argHints}`]);
            return;
        }

        const wordCount = args.length - 3;

        if (wordCount < min) {
            await this.sendEmbed(message,null, ['Your message would have been too short to gain experience.']);
            return;
        }

        const multiplier = getMultiplierPercent(min, max, wordCount);
        const roundedMultiplier = Math.round(multiplier * 100) / 1000;
        const earnedXP = Math.ceil(wordCount * xpGain * roundedMultiplier);

        await this.sendEmbed(message, 'Test result', [
            `Total experience: ${earnedXP}`,
            `Word count: ${wordCount}`,
            `Experience per word: ${xpGain}`,
            `Experience multiplier: ${roundedMultiplier}`
        ]);
    }
);

function getMultiplierPercent(min: number, max: number, value: number) {
    return (1 + (value - min) / (max - min)) <= 2 ? 1 + (value - min) / (max - min) : 2;
}