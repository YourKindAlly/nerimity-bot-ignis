import {ParentCommand} from '../../classes/command.js';

export default new ParentCommand(
    import.meta.filename,
    ['pr'],
    'Add, remove or list permission roles.',
    import.meta.dirname
);