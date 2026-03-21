import path from 'node:path';
import {ParentCommand} from '../../classes/command.js';

export default new ParentCommand(
    import.meta.filename,
    ['p'],
    'Activate, create, delete, list, lvltype, setsheet, update, view.',
    import.meta.dirname
);