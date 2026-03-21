import path from 'node:path';
import {readdir} from 'node:fs/promises';
import {type Command, type ParentCommand} from '../classes/command.js';
import {type Button} from '../classes/button.js';

export async function getCommandFileNames(dirPath: string) {
    const availablePaths = await readdir(dirPath);

    return availablePaths.filter(
        file => file.endsWith('.js')
    );
}

export async function findCommand(permPath: string, command: string): Promise<Command | ParentCommand> {
    const file = await import(path.join('..', 'commands', permPath, command + '.js'));
    return file.default;
}

export async function findSubcommand(dirPath: string, subcommand: string) {
    const file = await import(path.join(dirPath, subcommand) + '.js');
    return file.default;
}

export async function findButton(buttonId: string): Promise<Button> {
    const file = await import(path.join('..', 'buttons', buttonId) + '.js');
    return file.default;
}