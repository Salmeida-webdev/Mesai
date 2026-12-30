import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
test('endereço retroativo limitado aos pedidos fictícios sem destino',()=>{
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE orders(request_key TEXT,channel TEXT,details TEXT)');
 const insert=db.prepare('INSERT INTO orders VALUES(?,?,?)');
 for(const [key,channel,customer,address] of [
  ['seed-0','Delivery','Cliente demonstrativo',''],
  ['seed-3','Delivery','Cliente demonstrativo','Endereço existente'],
  ['pedido-1','Delivery','Cliente demonstrativo',''],
  ['seed-6','Delivery','Cliente real',''],
  ['seed-9','Salão','Cliente demonstrativo','']
 ])insert.run(key,channel,JSON.stringify({customer,address}));
 db.exec(readFileSync(new URL('../migrations/0004.sql',import.meta.url),'utf8'));
 const rows=db.prepare('SELECT details FROM orders ORDER BY rowid').all().map(r=>JSON.parse(r.details));
 assert.equal(rows[0].address,'Rua das Flores, 120, Centro');
 assert.equal(rows[1].address,'Endereço existente');
 assert.equal(rows[2].address,'');assert.equal(rows[3].address,'');assert.equal(rows[4].address,'');
 db.close();
});
