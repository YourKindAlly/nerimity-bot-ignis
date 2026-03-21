import {ParentCommand} from '../../classes/command.js';

export default new ParentCommand(
    import.meta.filename,
    ['s'],
    'Set or view server settings.',
    import.meta.dirname
);