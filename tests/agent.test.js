import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import {D1} from './d1.js';

test('assistente consulta o banco, respeita sessão e encaminha atendimento',async()=>{
 const DB=new D1(),env={DB,APP_ORIGIN:'http://localhost:3000'};
 const call=async(path,body,token)=>{const r=await worker.fetch(new Request('https://api.test'+path,{method:body?'POST':'GET',headers:{...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),env);return [r.status,await r.json()]};
 const [,owner]=await call('/demo',{}),[,customer]=await call('/switch',{tenant:owner.tenant,role:'customer'},owner.token);
 assert.equal((await call('/switch',{tenant:owner.tenant,role:'owner'},customer.token))[0],403);
 let [status,reply]=await call('/agent',{action:'ask',question:'Quais pizzas custam até R$ 61?'},customer.token);
 assert.equal(status,200,JSON.stringify(reply));assert.match(reply.answer,/Margherita/);assert.ok(reply.actions.some(a=>a.type==='product'));
 [,reply]=await call('/agent',{action:'ask',question:'Tenho alergia a lactose'},customer.token);
 assert.ok(reply.actions.some(a=>a.type==='human'));
 assert.equal((await call('/agent',{action:'handoff'},customer.token))[0],200);
 const [,snap]=await call('/data',null,owner.token);
 assert.ok(snap.records.some(r=>r.kind==='notifications'&&r.source==='Assistente'&&!r.session));
 assert.ok(!snap.records.some(r=>r.kind==='agent_messages'));
 const [,history]=await call('/agent',{action:'history'},customer.token);assert.equal(history.messages.length,2);
 const [,other]=await call('/switch',{tenant:owner.tenants[1].id,role:'owner'},owner.token);
 const [,empty]=await call('/agent',{action:'history'},other.token);assert.equal(empty.messages.length,0);
 const [,managerReply]=await call('/agent',{action:'ask',question:'Faturamento de hoje'},owner.token);assert.match(managerReply.answer,/Recebimentos de hoje/);
 const [,waiter]=await call('/switch',{tenant:owner.tenant,role:'waiter'},owner.token);
 assert.equal((await call('/agent',{action:'ask',question:'Faturamento'},waiter.token))[0],403);
 assert.equal((await call('/agent',{action:'handoff'},owner.token))[0],403);
 assert.equal((await call('/agent',{action:'clear'},customer.token))[0],200);
 assert.equal((await call('/agent',{action:'history'},customer.token))[1].messages.length,0);
});

test('ficha com múltiplos sabores baixa proporções e perda respeita estoque',async()=>{
 const DB=new D1(),env={DB,APP_ORIGIN:'http://localhost:3000'};
 const call=async(path,body,token)=>{const r=await worker.fetch(new Request('https://api.test'+path,{method:body?'POST':'GET',headers:{...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),env);return [r.status,await r.json()]};
 const [,s]=await call('/demo',{}),[,before]=await call('/data',null,s.token);
 const p=before.records.find(r=>r.kind==='products'&&r.id==='p2');
 const ingredient=before.records.find(r=>r.kind==='ingredients'&&r.id==='i1');
 assert.equal((await call('/orders',{key:'flavors',channel:'Balcão',items:[{product:'p1',quantity:1,size:1,flavors:['p1','p2']}]},s.token))[0],200);
 const [,after]=await call('/data',null,s.token);
 assert.equal(after.records.find(r=>r.kind==='ingredients'&&r.id==='i1').quantity,ingredient.quantity-0.25);
 assert.equal((await call('/orders',{key:'bad',channel:'Balcão',items:[{product:'p1',quantity:1,flavors:['p2','p2']}]},s.token))[0],400);
 assert.equal((await call('/operation',{type:'waste',ingredient:'i1',quantity:1,reason:'Descarte'},s.token))[0],200);
 assert.equal((await call('/operation',{type:'waste',ingredient:'i1',quantity:99999,reason:'Descarte'},s.token))[0],409);
 assert.match((await call('/agent',{action:'ask',question:'Quais desperdícios registrados?'},s.token))[1].answer,/Descarte/);
 assert.ok(p);
});
