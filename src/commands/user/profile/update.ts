import {Command} from '../../../classes/command.js';

export default new Command(
    import.meta.filename,
    ['u'],
    'Change an existing profile name.',
    '*profile_name*',
    async (message, args) => {
        return;

        // TODO: Add logic
    }
);