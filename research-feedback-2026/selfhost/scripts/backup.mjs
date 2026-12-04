import {DatabaseSync,backup} from 'node:sqlite';
import path from 'node:path';
const [dbFile,out]=process.argv.slice(2);if(!dbFile||!out)throw new Error('Usage: node backup.mjs <database-file> <backup-file>');if(path.resolve(dbFile)===path.resolve(out))throw new Error('Backup destination must differ from source');const db=new DatabaseSync(dbFile,{readOnly:true});await backup(db,out);db.close();console.log('SQLite backup complete');
