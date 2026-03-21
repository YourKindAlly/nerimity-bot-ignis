import {Random} from 'random';
import stringMath from 'string-math';
import {Command} from '../../classes/command.js';
import {errorMsg} from '../../utils/infomessages.js';

export default new Command(
    import.meta.filename,
    ['r'],
    'Roll dice to determine outcomes of your roleplaying actions.',
    '*2d20+5-3d6*',
    async function(message, args) {
        if (!args.join('').match(/^([*\/+-]*\d*d?\d+)+$/)) {
            await this.sendEmbed(message,'Use-case', [`${this.name} ${this.argHints}`]);
            return;
        }

        if (!message.channel?.server?.id) return;

        const formula = args.join().split(/([*\/+-]*\d*d?\d+)/);
        let formattedFormula = '';
        for (let i = 0; i < formula.length; i++) {
            if (!formula[i]?.includes('d')) {
                formattedFormula += formula[i];
                continue;
            }

            const [rolls, size] = formula[i]?.split('d') ?? [undefined];

            if (!rolls || !size) {
                await this.sendEmbed(message, 'Error', [errorMsg.CALCULATION]);
                return;
            }

            let symbol: string | undefined;
            let multiplier: string | undefined;

            if (rolls.match(/([*\/+-])+\d*/)) {
                [symbol, multiplier] = rolls.split(/([*\/+-]*)/) ?? undefined;
            } else {
                multiplier = rolls;
            }

            if (!multiplier) {
                await this.onGenericError(
                    message,
                    import.meta.filename,
                    'There was an error when getting dice roll multiplier.'
                );
                return;
            }

            const results = rollDice(multiplier, size);
            formattedFormula += symbol ? symbol + '(' + results.join('+') + ')' : '(' + results.join('+') + ')';
        }

        const result = stringMath(formattedFormula);

        await this.sendEmbed(message, 'Result', [`${result}`, formattedFormula])
    }
);

function rollDice(multiplier: string, diceSize: string) {
    let results = [];

    const timesToRoll = parseInt(multiplier);
    const random = new Random();
    for (let i = 0; i < timesToRoll; i++) {
        const size = parseInt(diceSize);
        results.push(random.int(1, size));
    }

    return results;
}