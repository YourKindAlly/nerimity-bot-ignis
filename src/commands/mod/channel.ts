import {ParentCommand} from '../../classes/command.js';

export default new ParentCommand(
    import.meta.filename,
    ['c'],
    'Add, remove or list channels that count experience.',
    import.meta.dirname
);