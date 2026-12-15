import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {validate,findSurvey} from './shared.mjs';
const [dbFile,jsonFile]=process.argv.slice(2);if(!dbFile||!jsonFile)throw new Error('Usage: node import.mjs <database-file> <export.json>');
const exported=JSON.parse(readFileSync(jsonFile,'utf8'));if(!Array.isArray(exported.responses)||!Array.isArray(exported.settings))throw new Error('Invalid export');
const rows=exported.responses.map(r=>{const answers=typeof r.answers==='string'?JSON.parse(r.answers):r.answers;const record=validate({id:r.id,survey:r.survey,answers});const createdAt=r.created_at??r.createdAt;if(!Number.isSafeInteger(createdAt)||createdAt<0)throw new Error('Invalid timestamp');return {...record,createdAt}});
for(const s of exported.settings)if(!findSurvey(s.slug)||![0,1,false,true].includes(s.closed))throw new Error('Invalid survey setting');
const db=new DatabaseSync(dbFile);let imported=0;db.exec('BEGIN IMMEDIATE');try{for(const r of rows)imported+=Number(db.prepare('INSERT INTO responses(id,survey,answers,created_at) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING').run(r.id,r.survey,r.answers,r.createdAt).changes);for(const s of exported.settings)db.prepare('INSERT INTO survey_settings(slug,closed) VALUES(?,?) ON CONFLICT(slug) DO UPDATE SET closed=excluded.closed').run(s.slug,s.closed?1:0);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}finally{db.close()}console.log('Imported records:',imported);
