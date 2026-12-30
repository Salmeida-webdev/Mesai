import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export class D1 {
 constructor(){this.db=new DatabaseSync(':memory:');this.db.exec(readFileSync(new URL('../migrations/0001.sql',import.meta.url),'utf8'));this.db.exec(readFileSync(new URL('../migrations/0002.sql',import.meta.url),'utf8'));this.db.exec(readFileSync(new URL('../migrations/0003.sql',import.meta.url),'utf8'));this.db.exec(readFileSync(new URL('../migrations/0004.sql',import.meta.url),'utf8'));this.db.exec(readFileSync(new URL('../migrations/0005.sql',import.meta.url),'utf8'));this.db.exec(readFileSync(new URL('../migrations/0006.sql',import.meta.url),'utf8'));this.db.exec(readFileSync(new URL('../migrations/0007.sql',import.meta.url),'utf8'))}
 prepare(sql){const db=this.db;let args=[];const q={bind(...a){args=a;return q},async all(){return {results:db.prepare(sql).all(...args)}},async first(){return db.prepare(sql).get(...args)},async run(){return db.prepare(sql).run(...args)}};return q}
 async batch(q){this.db.exec('BEGIN');try{let out=[];for(let s of q)out.push(await s.run());this.db.exec('COMMIT');return out}catch(e){this.db.exec('ROLLBACK');throw e}}
}
