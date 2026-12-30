import {seed,roles,names} from './seed.js';
import {agent} from './agent.js';
import {auth} from './auth.js';
const uid=()=>crypto.randomUUID();
const now=()=>new Date().toISOString();
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(x=>x.toString(16).padStart(2,'0')).join('');
const stmt=(db,sql,...args)=>db.prepare(sql).bind(...args);
const rows=async q=>(await q.all()).results||[];
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})};
const json=(obj,status=200)=>Response.json(obj,{status});
const kinds=['products','ingredients','tables','customers','suppliers','sectors','couriers','staff','settings','printers','coupons','reservations','expenses','purchases','promotions','loyalty','integrations','cash','plans','subscriptions','notifications','commissions','reconciliations'];
const write={owner:kinds.filter(k=>!['commissions','reconciliations'].includes(k)),manager:['products','ingredients','tables','reservations','couriers','staff','promotions','coupons','purchases','printers','notifications'],stock:['ingredients','purchases','suppliers'],cashier:['cash','notifications'],dispatcher:['couriers','notifications'],platform:['plans','subscriptions','settings'],waiter:['reservations','notifications'],customer:['reservations'],kitchen:['notifications'],courier:['notifications']};
const read={platform:['settings','staff','plans','subscriptions'],owner:kinds,manager:kinds,waiter:['products','tables','settings','reservations','notifications','coupons'],cashier:['products','tables','settings','cash','notifications','coupons','reconciliations'],kitchen:['products','sectors','notifications'],dispatcher:['couriers','products','notifications'],courier:['couriers','notifications'],stock:['ingredients','products','suppliers','purchases','notifications'],customer:['products','settings','tables','reservations','coupons','promotions']};
const can=(map,role,kind)=>map[role]?.includes(kind);
async function throttle(db,request,action,max,windowMs){
 const key=await hash('limit:'+action+':'+(request.headers.get('CF-Connecting-IP')||'local')),ts=Date.now();
 const r=await stmt(db,'INSERT INTO auth_limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN reset_at<=? THEN 1 ELSE attempts+1 END,reset_at=CASE WHEN reset_at<=? THEN excluded.reset_at ELSE reset_at END RETURNING attempts',key,ts+windowMs,ts,ts).first();
 if(r.attempts>max)fail(429,'Limite temporário atingido. Tente novamente mais tarde.');
}
function audit(db,t,role,action,detail){return stmt(db,'INSERT INTO audit VALUES(?,?,?,?,?,?)',t,uid(),role,action,JSON.stringify(detail),now())}
async function session(db,request){
 const tok=(request.headers.get('Authorization')||'').replace(/^Bearer /,'');
 if(!tok) fail(401,'Entre no ambiente de demonstração.');
 const s=await stmt(db,'SELECT s.*,t.active FROM sessions s JOIN tenants t ON t.id=s.tenant_id WHERE token_hash=? AND expires_at>?',await hash(tok),Date.now()).first();
 if(!s||!s.active) fail(401,'Sessão expirada ou empresa suspensa.');
 return s;
}
async function issue(db,w,t,role,sector='Cozinha',tableScope=null,identityId=null){const token=uid()+uid();await stmt(db,'INSERT INTO sessions(token_hash,workspace_id,tenant_id,role,expires_at,sector,table_scope,identity_id) VALUES(?,?,?,?,?,?,?,?)',await hash(token),w,t,role,Date.now()+(identityId?28800000:86400000),role==='kitchen'?sector:null,tableScope,identityId).run();return {token,tenant:t,role,sector:role==='kitchen'?sector:null,mode:identityId?'live':'demo'}}
async function bootstrap(db){
 const w=uid(),key=uid()+uid(),a=w+':a',b=w+':b',date=now();
 const q=[stmt(db,'INSERT INTO workspaces(id,join_hash,created_at) VALUES(?,?,?)',w,await hash(key),date),stmt(db,'INSERT INTO tenants(id,workspace_id,name,kind) VALUES(?,?,?,?)',a,w,'Forno Alto Pizzaria','pizza'),stmt(db,'INSERT INTO tenants(id,workspace_id,name,kind) VALUES(?,?,?,?)',b,w,'Pátio Burger','burger')];
 for(const [tenant,kind] of [[a,'pizza'],[b,'burger']]){
  const records=seed(kind);for(const r of records)if(r.kind==='tables')r.data.qr=uid();
  q.push(stmt(db,"INSERT INTO records SELECT ?,json_extract(value,'$.kind'),json_extract(value,'$.id'),json_extract(value,'$.data'),? FROM json_each(?)",tenant,date,JSON.stringify(records)));
  const products=records.filter(r=>r.kind==='products').map(r=>r.data).slice(0,12);
  const orders=[],items=[],payments=[],jobs=[];
  for(let i=0;i<270;i++){
   const p=products[i%products.length],id=uid(),d=new Date(Date.now()-i*16*3600000).toISOString(),active=i<6,status=active?['Recebido','Em preparo','Pronto'][i%3]:'Concluído',amount=p.price*(1+i%3)+(i%3===0?800:0);
   orders.push({id,key:'seed-'+i,channel:i%3===0?'Delivery':'Salão',table:i%3===0?null:'t'+(i%18+1),status,total:amount,paid:active?0:amount,details:JSON.stringify(i%3===0?{customer:['Mariana Silva','Rafael Costa','Camila Almeida'][Math.floor(i/3)%3],fulfillment:'Delivery',address:['Rua das Flores, 120, Centro','Avenida Brasil, 450, Jardim América','Rua do Sol, 78, Vila Nova'][Math.floor(i/3)%3],fee:800}:{customer:'Cliente demonstrativo',fulfillment:'Salão'}),date:d});
   items.push({id:uid(),order:id,product:p.id,name:p.name,qty:1+i%3,unit:p.price,sector:p.sector,status:active?status:'Entregue'});
   if(!active) payments.push({id:uid(),order:id,key:'seed-pay-'+i,amount,method:'Pix',date:d});
   if(active) jobs.push({id:uid(),order:id,sector:p.sector,date:d});
  }
  q.push(stmt(db,"INSERT INTO orders SELECT ?,json_extract(value,'$.id'),json_extract(value,'$.key'),json_extract(value,'$.channel'),json_extract(value,'$.table'),json_extract(value,'$.status'),json_extract(value,'$.total'),json_extract(value,'$.paid'),json_extract(value,'$.details'),json_extract(value,'$.date') FROM json_each(?)",tenant,JSON.stringify(orders)));
  q.push(stmt(db,"INSERT INTO order_items SELECT ?,json_extract(value,'$.order'),json_extract(value,'$.id'),json_extract(value,'$.product'),json_extract(value,'$.name'),json_extract(value,'$.qty'),json_extract(value,'$.unit'),json_extract(value,'$.sector'),json_extract(value,'$.status'),'{}' FROM json_each(?)",tenant,JSON.stringify(items)));
  q.push(stmt(db,"INSERT INTO payments SELECT ?,json_extract(value,'$.id'),json_extract(value,'$.order'),json_extract(value,'$.key'),json_extract(value,'$.amount'),json_extract(value,'$.method'),json_extract(value,'$.date') FROM json_each(?)",tenant,JSON.stringify(payments)));
  q.push(stmt(db,"INSERT INTO jobs SELECT ?,json_extract(value,'$.id'),json_extract(value,'$.order'),json_extract(value,'$.sector'),'Pendente',0,json_extract(value,'$.date') FROM json_each(?)",tenant,JSON.stringify(jobs)));
 }
 await db.batch(q);
 return {...await issue(db,w,a,'owner'),workspaceKey:key,tenants:[{id:a,name:'Forno Alto Pizzaria'},{id:b,name:'Pátio Burger'}]};
}
async function snapshot(db,s){
 const t=s.tenant_id;
 const records=await rows(stmt(db,"SELECT kind,id,data FROM records WHERE tenant_id=? AND kind!='agent_messages'",t));
 const permitted=records.filter(r=>can(read,s.role,r.kind)&&(!s.table_scope||r.kind!=='tables'||r.id===s.table_scope)&&(s.role!=='customer'||r.kind!=='reservations'||JSON.parse(r.data).session===s.token_hash)).map(r=>{const data=JSON.parse(r.data);if(s.role==='customer')delete data.qr;if(r.kind==='notifications')delete data.session;if(r.kind==='loyalty')delete data.codeHash;return {kind:r.kind,id:r.id,...data}});
 const tenant=await stmt(db,'SELECT id,name,kind FROM tenants WHERE id=?',t).first();
 const tenants=await rows(stmt(db,'SELECT id,name,kind,active FROM tenants WHERE workspace_id=?',s.workspace_id));
 let orders=[],items=[],payments=[],jobs=[],auditRows=[];
 if(s.role!=='stock'&&s.role!=='platform'){
  orders=await rows(stmt(db,'SELECT * FROM orders WHERE tenant_id=? ORDER BY created_at DESC LIMIT 500',t));
  if(s.role==='customer') orders=orders.filter(o=>JSON.parse(o.details).session===s.token_hash);
  if(s.role==='courier'&&s.identity_id){
   const identity=await stmt(db,'SELECT courier_id FROM identities WHERE id=? AND tenant_id=? AND active=1',s.identity_id,t).first();
   orders=orders.filter(o=>identity?.courier_id&&JSON.parse(o.details).courier===identity.courier_id);
  }
  if(s.role==='kitchen'){
   const sectorOrders=await rows(stmt(db,'SELECT DISTINCT order_id FROM order_items WHERE tenant_id=? AND sector=?',t,s.sector));
   const allowedIds=new Set(sectorOrders.map(x=>x.order_id));orders=orders.filter(o=>allowedIds.has(o.id)).map(o=>({...o,details:'{}'}));
  }
  const ids=new Set(orders.map(o=>o.id));
  items=(await rows(stmt(db,'SELECT * FROM order_items WHERE tenant_id=?',t))).filter(x=>ids.has(x.order_id));
  if(s.role==='kitchen') items=items.filter(x=>x.sector===s.sector);
  payments=(await rows(stmt(db,'SELECT p.*,d.tendered,d.change_amount FROM payments p LEFT JOIN payment_details d ON d.tenant_id=p.tenant_id AND d.payment_id=p.id WHERE p.tenant_id=?',t))).filter(x=>ids.has(x.order_id));
  if(['owner','manager','cashier','kitchen','dispatcher','waiter'].includes(s.role)) jobs=await rows(stmt(db,'SELECT * FROM jobs WHERE tenant_id=?',t));
 }
 if(['owner','manager','platform'].includes(s.role)) auditRows=await rows(stmt(db,'SELECT * FROM audit WHERE tenant_id=? ORDER BY created_at DESC LIMIT 100',t));
 return {role:s.role,mode:s.identity_id?'live':'demo',sector:s.sector,tableScope:s.table_scope,tenant,tenants:s.table_scope?[tenant]:tenants,records:permitted,orders,items,payments,jobs,audit:auditRows,roles:names};
}
async function order(db,s,b){
 if(!['owner','manager','waiter','cashier','customer','platform'].includes(s.role)) fail(403,'Perfil sem permissão.');
 if(!b.key||!Array.isArray(b.items)||!b.items.length||b.items.length>100) fail(400,'Pedido inválido.');
 const t=s.tenant_id,existing=await stmt(db,'SELECT id FROM orders WHERE tenant_id=? AND request_key=?',t,b.key).first();
 if(existing) return {id:existing.id,duplicate:true};
 const channel=['Salão','Delivery','Balcão','Online','Marketplace'].includes(b.channel)?b.channel:'Salão';
 if(channel==='Marketplace'&&!['owner','manager'].includes(s.role))fail(403,'Perfil sem permissão.');
 if(s.table_scope&&(b.table!==s.table_scope||channel!=='Salão'))fail(403,'QR Code vinculado a outra mesa.');
 if(s.role==='customer'&&!['Online','Salão'].includes(channel)) fail(403,'Canal inválido.');
 if(b.table){const table=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='tables' AND id=?",t,b.table).first();if(!table) fail(400,'Mesa inválida.');}
 let total=0,items=[],stock=new Map();
 for(const line of b.items){
  const r=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='products' AND id=?",t,line.product).first();
  if(!r) fail(400,'Produto inexistente.');
  const p=JSON.parse(r.data),qty=Number(line.quantity);
  if(!p.active||!Number.isInteger(qty)||qty<1||qty>99) fail(400,'Produto ou quantidade inválida.');
  let unit=p.price,options={},recipeProducts=[p];
  if(line.flavors?.length){
   if(p.category!=='Pizzas'||!Array.isArray(line.flavors)||line.flavors.length>3) fail(400,'Sabores inválidos.');
   if(new Set(line.flavors).size!==line.flavors.length||!line.flavors.includes(p.id))fail(400,'Sabores devem ser únicos e incluir o produto principal.');
   let prices=[];recipeProducts=[];
   for(const fid of line.flavors){const f=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='products' AND id=?",t,fid).first();if(!f) fail(400,'Sabor inválido.');const fp=JSON.parse(f.data);if(fp.category!=='Pizzas'||!fp.active) fail(400,'Sabor indisponível.');prices.push(fp.price);recipeProducts.push(fp);}
   const pricing=JSON.parse((await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='settings' AND id='main'",t).first())?.data||'{}').pricing;unit=pricing==='Maior sabor'?Math.max(...prices):pricing==='Preço fixo'?p.price:Math.round(prices.reduce((a,c)=>a+c,0)/prices.length);options.flavors=line.flavors;
  }
  if(line.edge&&p.category!=='Pizzas')fail(400,'Borda disponível apenas para pizzas.');
  const size=Number(line.size||1);if(![0.75,1,1.25,1.5].includes(size)) fail(400,'Tamanho inválido.');
  unit=Math.round(unit*size);options.size=size;
  if(line.edge){unit+=1000;options.edge=true}
  options.note=String(line.note||'').slice(0,300);
  total+=unit*qty;items.push({p,qty,unit,options});
  for(const flavor of recipeProducts)for(const rec of flavor.recipe||[]) stock.set(rec.ingredient,(stock.get(rec.ingredient)||0)+rec.quantity*qty*size/recipeProducts.length);
 }
 const isDelivery=channel==='Delivery'||channel==='Marketplace'||(channel==='Online'&&b.fulfillment==='Delivery');
 if(isDelivery&&String(b.address||'').trim().length<8)fail(400,'Informe o endereço completo para entrega.');
 const settings=JSON.parse((await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='settings' AND id='main'",t).first())?.data||'{}');
 let detailService=0;
 let fee=(channel==='Delivery'||channel==='Marketplace'||(channel==='Online'&&b.fulfillment==='Delivery'))?Number(settings.deliveryFee||0):0,discount=0;
 if(b.service){const rate=Number(settings.serviceRate||0);const service=Math.round(total*rate/100);detailService=service;}
 if(b.coupon){const c=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='coupons' AND id=?",t,b.coupon).first();if(!c||!JSON.parse(c.data).active)fail(400,'Cupom inválido.');
  const coupon=JSON.parse(c.data),today=now().slice(0,10);
  if((coupon.start&&today<coupon.start)||(coupon.end&&today>coupon.end)||total<Number(coupon.minimum||0))fail(409,'Cupom fora da validade ou do valor mínimo.');
  discount=Math.min(total,Number(coupon.discount||0))}
 total+=fee-discount+detailService;
 if(b.changeFor&&(!Number.isSafeInteger(Number(b.changeFor))||Number(b.changeFor)<total||b.payment!=='Dinheiro'))fail(400,'Informe um valor de troco igual ou superior ao total.');
 let loyaltyId=null,loyaltyCode=null,loyaltyInsert=null;
 if(b.loyaltyCode){
  const card=await stmt(db,"SELECT id FROM records WHERE tenant_id=? AND kind='loyalty' AND json_extract(data,'$.codeHash')=?",t,await hash(String(b.loyaltyCode).trim())).first();
  if(!card)fail(400,'Código de fidelidade inválido.');loyaltyId=card.id;
 }else if(b.loyaltyOptIn&&s.role==='customer'){
  loyaltyId=uid();loyaltyCode=uid()+uid();
  loyaltyInsert=stmt(db,"INSERT INTO records VALUES(?,'loyalty',?,?,?)",t,loyaltyId,JSON.stringify({name:'Cartão de fidelidade',codeHash:await hash(loyaltyCode),points:0}),now());
 }
 const id=uid(),d=now(),detail={loyaltyId,waiter:s.role==='waiter'?(s.identity_id||'demo-waiter'):null,coupon:b.coupon||null,requestedPayment:String(b.payment||'').slice(0,20),changeFor:Number(b.changeFor)||0,customer:String(b.customer||'').slice(0,100),address:String(b.address||'').slice(0,200),fulfillment:b.fulfillment||channel,external:String(b.external||'').slice(0,100),fee,discount,service:detailService,session:s.token_hash};
 const qs=[stmt(db,'INSERT INTO orders VALUES(?,?,?,?,?,?,?,?,?,?)',t,id,b.key,channel,b.table||null,'Recebido',total,0,JSON.stringify(detail),d)];
 if(loyaltyInsert)qs.push(loyaltyInsert);
 for(const {p,qty,unit,options} of items) qs.push(stmt(db,'INSERT INTO order_items VALUES(?,?,?,?,?,?,?,?,?,?)',t,id,uid(),p.id,p.name,qty,unit,p.sector||'Cozinha','Recebido',JSON.stringify(options)));
 for(const sector of new Set(items.map(x=>x.p.sector||'Cozinha'))) qs.push(stmt(db,'INSERT INTO jobs VALUES(?,?,?,?,?,?,?)',t,uid(),id,sector,'Pendente',0,d));
 for(const [ingredient,quantity] of stock){
  const available=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='ingredients' AND id=?",t,ingredient).first();
  if(!available||Number(JSON.parse(available.data).quantity)+1e-8<quantity)fail(409,'Estoque insuficiente para a ficha técnica de um produto.');
  qs.push(stmt(db,"UPDATE records SET data=json_set(data,'$.quantity',round(CAST(json_extract(data,'$.quantity') AS REAL)-?,4)),updated_at=? WHERE tenant_id=? AND kind='ingredients' AND id=?",quantity,d,t,ingredient));
  qs.push(stmt(db,'INSERT INTO movements VALUES(?,?,?,?,?,?)',t,uid(),id,ingredient,-quantity,d));
 }
 qs.push(audit(db,t,s.role,'pedido.criado',{id,total}));
 try{await db.batch(qs)}catch(e){const existing=await stmt(db,'SELECT id FROM orders WHERE tenant_id=? AND request_key=?',t,b.key).first();if(existing)return {id:existing.id,duplicate:true};throw e}
 return {id,total,...(loyaltyCode?{loyaltyCode}:{})};
}
async function pay(db,s,b){
 if(!['owner','manager','cashier','platform'].includes(s.role)) fail(403,'Pagamento restrito ao caixa.');
 if(!b.key||!['Dinheiro','Pix','Crédito','Débito','Vale','Marketplace'].includes(b.method)) fail(400,'Pagamento inválido.');
 const t=s.tenant_id,prev=await stmt(db,'SELECT id FROM payments WHERE tenant_id=? AND request_key=?',t,b.key).first();if(prev)return {id:prev.id,duplicate:true};
 const amount=Number(b.amount);if(!Number.isSafeInteger(amount)||amount<1) fail(400,'Valor inválido.');
 const o=await stmt(db,'SELECT total,paid,details,status FROM orders WHERE tenant_id=? AND id=?',t,b.order).first();
 if(!o||o.status==='Cancelado'||amount>o.total-o.paid) fail(409,'Saldo insuficiente ou pedido inexistente.');
 const tendered=b.method==='Dinheiro'?Number(b.tendered??amount):amount;
 if(!Number.isSafeInteger(tendered)||tendered<amount)fail(400,'Valor recebido insuficiente.');
 const id=uid(),d=now();
 const details=JSON.parse(o.details),extra=[];
 if(o.paid+amount===o.total){
  if(details.loyaltyId)extra.push(stmt(db,"UPDATE records SET data=json_set(data,'$.points',COALESCE(json_extract(data,'$.points'),0)+?),updated_at=? WHERE tenant_id=? AND kind='loyalty' AND id=?",Math.floor(Math.max(0,o.total-(details.fee||0)-(details.service||0))/100),d,t,details.loyaltyId));
  if(details.waiter){
   const settings=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='settings' AND id='main'",t).first(),rate=Number(JSON.parse(settings?.data||'{}').commissionRate||0);
   if(rate>0)extra.push(stmt(db,"INSERT INTO records VALUES(?,'commissions',?,?,?)",t,b.order,JSON.stringify({name:'Comissão · '+b.order.slice(0,8),waiter:details.waiter,amount:Math.round(Math.max(0,o.total-(details.fee||0)-(details.service||0))*rate/100),status:'Pendente',created:d}),d));
  }
 }
 await db.batch([stmt(db,'INSERT INTO payments VALUES(?,?,?,?,?,?,?)',t,id,b.order,b.key,amount,b.method,d),stmt(db,'INSERT INTO payment_details VALUES(?,?,?,?)',t,id,tendered,tendered-amount),stmt(db,"UPDATE orders SET paid=paid+?,status=CASE WHEN paid+?=total AND status IN ('Pronto','Entregue') AND channel IN ('Salão','Balcão') THEN 'Concluído' ELSE status END WHERE tenant_id=? AND id=?",amount,amount,t,b.order),...extra,audit(db,t,s.role,'pagamento.registrado',{order:b.order,amount})]);
 return {id};
}
const transitions={'Recebido':['Em preparo'],'Em preparo':['Pausado','Pronto'],'Pausado':['Em preparo'],'Pronto':['Entregue'],'Entregue':[]};
async function status(db,s,b){
 if(!['owner','manager','kitchen','dispatcher','waiter'].includes(s.role)) fail(403,'Perfil sem permissão.');
 const t=s.tenant_id,item=await stmt(db,'SELECT * FROM order_items WHERE tenant_id=? AND id=?',t,b.item).first();
 if(!item) fail(404,'Item não encontrado.');
 if(s.role==='kitchen'&&item.sector!==s.sector) fail(403,'Setor não autorizado.');
 if(!(transitions[item.status]||[]).includes(b.status)) fail(409,'Transição inválida.');
 const next=await rows(stmt(db,'SELECT status FROM order_items WHERE tenant_id=? AND order_id=?',t,item.order_id));
 const statuses=next.map((x,i)=>x.status); // aggregate after update in SQL
 await db.batch([stmt(db,'UPDATE order_items SET status=? WHERE tenant_id=? AND id=? AND status=?',b.status,t,b.item,item.status),stmt(db,"UPDATE orders SET status=CASE WHEN NOT EXISTS(SELECT 1 FROM order_items WHERE tenant_id=? AND order_id=? AND status NOT IN ('Pronto','Entregue','Cancelado')) THEN CASE WHEN paid=total AND channel IN ('Salão','Balcão') AND NOT EXISTS(SELECT 1 FROM order_items WHERE tenant_id=? AND order_id=? AND status!='Entregue') THEN 'Concluído' ELSE 'Pronto' END ELSE 'Em preparo' END WHERE tenant_id=? AND id=? AND status!='Concluído'",t,item.order_id,t,item.order_id,t,item.order_id),audit(db,t,s.role,'producao.atualizada',{item:b.item,status:b.status})]);
 return {ok:true};
}
async function operation(db,s,b){
 const t=s.tenant_id,d=now();
 if(b.type==='table'){
  if(!['owner','manager','waiter','cashier'].includes(s.role))fail(403,'Perfil sem permissão.');
  const row=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='tables' AND id=?",t,b.id).first();if(!row)fail(404,'Mesa não encontrada.');
  const data=JSON.parse(row.data);
  if(b.action==='open'){const people=Number(b.people);if(!Number.isInteger(people)||people<1||people>data.capacity)fail(400,'Capacidade inválida.');data.status='Ocupada';data.people=people;data.openedAt=d;}
  else if(b.action==='close'){const active=await stmt(db,"SELECT id FROM orders WHERE tenant_id=? AND table_id=? AND status NOT IN ('Concluído','Cancelado') LIMIT 1",t,b.id).first();if(active)fail(409,'Finalize as comandas antes de liberar a mesa.');data.status='Livre';delete data.openedAt;delete data.people}
  else fail(400,'Ação inválida.');
  await db.batch([stmt(db,"UPDATE records SET data=?,updated_at=? WHERE tenant_id=? AND kind='tables' AND id=?",JSON.stringify(data),d,t,b.id),...(b.action==='close'?[stmt(db,'DELETE FROM sessions WHERE tenant_id=? AND table_scope=?',t,b.id)]:[]),audit(db,t,s.role,'mesa.atualizada',{id:b.id,action:b.action})]);return {ok:true};
 }
 if(b.type==='delivery'){
  if(!['owner','manager','dispatcher','courier'].includes(s.role))fail(403,'Perfil sem permissão.');
  const o=await stmt(db,'SELECT * FROM orders WHERE tenant_id=? AND id=?',t,b.id).first();if(!o||!['Delivery','Online','Marketplace'].includes(o.channel))fail(404,'Entrega não encontrada.');
  const detail=JSON.parse(o.details);
  if(s.role==='courier'&&s.identity_id){
   const identity=await stmt(db,'SELECT courier_id FROM identities WHERE id=? AND tenant_id=? AND active=1',s.identity_id,t).first();
   if(!identity?.courier_id||detail.courier!==identity.courier_id)fail(403,'Entrega não atribuída a este entregador.');
  }
  if(b.action==='address'){
   if(o.channel==='Online'&&detail.fulfillment!=='Delivery')fail(400,'Pedido sem entrega.');
   if(!['owner','manager','dispatcher'].includes(s.role))fail(403,'Perfil sem permissão para alterar o destino.');
   const address=String(b.address||'').trim();if(address.length<8||address.length>200)fail(400,'Informe um endereço válido.');
   detail.address=address;
   await db.batch([stmt(db,'UPDATE orders SET details=? WHERE tenant_id=? AND id=?',JSON.stringify(detail),t,b.id),audit(db,t,s.role,'entrega.endereco.atualizado',{id:b.id})]);return {ok:true};
  }
  if(b.action==='assign'){
   if(s.role==='courier'||o.status!=='Pronto')fail(409,'Aguarde o preparo.');
   const c=await stmt(db,"SELECT id FROM records WHERE tenant_id=? AND kind='couriers' AND id=?",t,b.courier).first();if(!c)fail(400,'Entregador inválido.');
   detail.courier=b.courier;
  }else if(b.action==='route'){if(o.status!=='Pronto'||!detail.courier)fail(409,'Atribua um entregador primeiro.');}
  else if(b.action==='delivered'){if(o.status!=='Saiu para entrega')fail(409,'Entrega ainda não saiu.');}
  else fail(400,'Ação inválida.');
  const st=b.action==='route'?'Saiu para entrega':b.action==='delivered'?(o.paid===o.total?'Concluído':'Entregue'):'Pronto';
  await db.batch([stmt(db,'UPDATE orders SET details=?,status=? WHERE tenant_id=? AND id=?',JSON.stringify(detail),st,t,b.id),audit(db,t,s.role,'entrega.atualizada',{id:b.id,action:b.action})]);return {ok:true};
 }
 if(b.type==='bill'){
  if(s.role!=='customer')fail(403,'Solicitação disponível ao cliente.');
  if(!s.table_scope){
   const o=await stmt(db,'SELECT details FROM orders WHERE tenant_id=? AND id=?',t,b.id).first();
   if(!o||JSON.parse(o.details).session!==s.token_hash)fail(404,'Pedido não encontrado.');
  }
  const source=s.table_scope||b.id,existing=await stmt(db,"SELECT id FROM records WHERE tenant_id=? AND kind='notifications' AND json_extract(data,'$.reference')=? AND json_extract(data,'$.status')='Pendente'",t,source).first();
  if(existing)return {ok:true,duplicate:true};
  const id=uid();await db.batch([stmt(db,"INSERT INTO records VALUES(?,'notifications',?,?,?)",t,id,JSON.stringify({name:'Solicitação de conta',source:'Cliente',reference:source,status:'Pendente',created:d}),d),audit(db,t,s.role,'conta.solicitada',{id})]);return {ok:true};
 }
 if(b.type==='commission-paid'){
  if(!['owner','manager'].includes(s.role))fail(403,'Perfil sem permissão.');
  const row=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='commissions' AND id=?",t,b.id).first();if(!row)fail(404,'Comissão não encontrada.');
  const data=JSON.parse(row.data);if(data.status==='Pago')return {ok:true,duplicate:true};data.status='Pago';data.paidAt=d;
  await db.batch([stmt(db,"UPDATE records SET data=?,updated_at=? WHERE tenant_id=? AND kind='commissions' AND id=?",JSON.stringify(data),d,t,b.id),audit(db,t,s.role,'comissao.paga',{id:b.id})]);return {ok:true};
 }
 if(b.type==='reconcile'){
  if(!['owner','manager','cashier'].includes(s.role))fail(403,'Perfil sem permissão.');
  if(!['Dinheiro','Pix','Crédito','Débito','Vale','Marketplace'].includes(b.method)||!Number.isSafeInteger(b.counted)||b.counted<0)fail(400,'Conferência inválida.');
  const day=String(b.day||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(day))fail(400,'Data inválida.');
  const payments=await rows(stmt(db,'SELECT amount,created_at FROM payments WHERE tenant_id=? AND method=?',t,b.method));
  const expected=payments.filter(x=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date(x.created_at))===day).reduce((a,x)=>a+x.amount,0);
  const id=uid();await db.batch([stmt(db,"INSERT INTO records VALUES(?,'reconciliations',?,?,?)",t,id,JSON.stringify({name:b.method+' · '+day,method:b.method,day,expected,counted:b.counted,difference:b.counted-expected,created:d}),d),audit(db,t,s.role,'caixa.conferido',{id,difference:b.counted-expected})]);return {id,expected,difference:b.counted-expected};
 }
 if(b.type==='cancel-order'){
  if(!['owner','manager','cashier'].includes(s.role))fail(403,'Perfil sem permissão.');
  const o=await stmt(db,'SELECT * FROM orders WHERE tenant_id=? AND id=?',t,b.id).first();
  if(!o||o.status!=='Recebido'||o.paid!==0)fail(409,'Somente pedidos ainda não preparados e sem pagamento podem ser cancelados.');
  const moves=await rows(stmt(db,'SELECT ingredient_id,quantity FROM movements WHERE tenant_id=? AND reference=?',t,b.id));
  const q=[stmt(db,"UPDATE orders SET status='Cancelado' WHERE tenant_id=? AND id=? AND status='Recebido' AND paid=0",t,b.id),
   stmt(db,"UPDATE order_items SET status='Cancelado' WHERE tenant_id=? AND order_id=?",t,b.id),
   stmt(db,"UPDATE jobs SET status='Cancelado' WHERE tenant_id=? AND order_id=?",t,b.id)];
  for(const m of moves){
   q.push(stmt(db,"UPDATE records SET data=json_set(data,'$.quantity',round(CAST(json_extract(data,'$.quantity') AS REAL)-?,4)),updated_at=? WHERE tenant_id=? AND kind='ingredients' AND id=?",m.quantity,d,t,m.ingredient_id),
    stmt(db,'INSERT INTO movements VALUES(?,?,?,?,?,?)',t,uid(),'cancel-'+b.id,m.ingredient_id,-m.quantity,d));
  }
  q.push(audit(db,t,s.role,'pedido.cancelado',{id:b.id,reason:String(b.reason||'').slice(0,150)}));await db.batch(q);return {ok:true};
 }
 if(b.type==='review'){
  if(s.role!=='customer')fail(403,'Perfil sem permissão.');
  const o=await stmt(db,'SELECT details,status FROM orders WHERE tenant_id=? AND id=?',t,b.id).first();
  if(!o||JSON.parse(o.details).session!==s.token_hash)fail(404,'Pedido não encontrado.');
  if(!['Entregue','Concluído'].includes(o.status))fail(409,'Avalie após a entrega.');
  const rating=Number(b.rating);if(!Number.isInteger(rating)||rating<1||rating>5)fail(400,'Nota inválida.');
  const detail=JSON.parse(o.details);if(detail.review)fail(409,'Pedido já avaliado.');
  detail.review={rating,comment:String(b.comment||'').slice(0,300),date:d};
  await db.batch([stmt(db,'UPDATE orders SET details=? WHERE tenant_id=? AND id=?',JSON.stringify(detail),t,b.id),audit(db,t,s.role,'pedido.avaliado',{id:b.id,rating})]);return {ok:true};
 }
 if(b.type==='waste'){
  if(!['owner','manager','stock'].includes(s.role))fail(403,'Perfil sem permissão.');
  const qty=Number(b.quantity),reason=String(b.reason||'').trim().slice(0,150);
  if(!Number.isFinite(qty)||qty<=0||!reason)fail(400,'Informe quantidade e motivo da perda.');
  const row=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='ingredients' AND id=?",t,b.ingredient).first();
  if(!row)fail(404,'Ingrediente não encontrado.');
  const ingredient=JSON.parse(row.data);if(Number(ingredient.quantity)<qty)fail(409,'Estoque insuficiente.');
  const id=uid();
  await db.batch([stmt(db,"UPDATE records SET data=json_set(data,'$.quantity',round(CAST(json_extract(data,'$.quantity') AS REAL)-?,4)),updated_at=? WHERE tenant_id=? AND kind='ingredients' AND id=?",qty,d,t,b.ingredient),
   stmt(db,"INSERT INTO records VALUES(?,'waste',?,?,?)",t,id,JSON.stringify({name:ingredient.name,quantity:qty,unit:ingredient.unit,reason,created:d}),d),
   stmt(db,'INSERT INTO movements VALUES(?,?,?,?,?,?)',t,uid(),id,b.ingredient,-qty,d),audit(db,t,s.role,'estoque.perda.registrada',{id,ingredient:b.ingredient,quantity:qty})]);
  return {id};
 }
 if(b.type==='cash'){
  if(!['owner','manager','cashier'].includes(s.role))fail(403,'Perfil sem permissão.');
  const row=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='cash' AND id='current'",t).first(),v=row?JSON.parse(row.data):{name:'Caixa atual',status:'Fechado',balance:0,entries:[]};
  if(b.action==='open'){if(v.status==='Aberto')fail(409,'Caixa já aberto.');v.status='Aberto';v.balance=Number(b.amount)||0;v.entries=[{type:'Abertura',amount:v.balance,date:d}]}
  else if(b.action==='close'){if(v.status!=='Aberto')fail(409,'Caixa fechado.');v.status='Fechado';v.entries.push({type:'Fechamento',amount:v.balance,date:d})}
  else if(['Sangria','Suprimento','Despesa'].includes(b.action)){const amount=Number(b.amount);if(v.status!=='Aberto'||!Number.isSafeInteger(amount)||amount<1)fail(400,'Movimento inválido.');v.balance+=b.action==='Suprimento'?amount:-amount;if(v.balance<0)fail(409,'Saldo insuficiente.');v.entries.push({type:b.action,amount,date:d,note:String(b.note||'').slice(0,150)})}
  else fail(400,'Ação inválida.');
  await db.batch([stmt(db,"INSERT INTO records VALUES(?,'cash','current',?,?) ON CONFLICT(tenant_id,kind,id) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at",t,JSON.stringify(v),d),audit(db,t,s.role,'caixa.atualizado',{action:b.action})]);return {ok:true};
 }
 if(b.type==='transfer'){
  if(!['owner','manager','waiter'].includes(s.role))fail(403,'Perfil sem permissão.');
  const table=await stmt(db,"SELECT id FROM records WHERE tenant_id=? AND kind='tables' AND id=?",t,b.table).first();
  const order=await stmt(db,"SELECT id FROM orders WHERE tenant_id=? AND id=? AND status NOT IN ('Concluído','Cancelado')",t,b.id).first();if(!table||!order)fail(404,'Mesa ou comanda inválida.');
  await db.batch([stmt(db,'UPDATE orders SET table_id=? WHERE tenant_id=? AND id=?',b.table,t,b.id),audit(db,t,s.role,'comanda.transferida',{id:b.id,table:b.table})]);return {ok:true};
 }
 if(b.type==='tenant'){
  if(s.role!=='platform')fail(403,'Perfil sem permissão.');
  if(b.action==='toggle'){const x=await stmt(db,'SELECT id FROM tenants WHERE id=? AND workspace_id=?',b.id,s.workspace_id).first();if(!x||b.id===t)fail(400,'Empresa inválida ou sessão atual.');await stmt(db,'UPDATE tenants SET active=1-active WHERE id=? AND workspace_id=?',b.id,s.workspace_id).run();return {ok:true}}
  if(b.action==='create'){const name=String(b.name||'').trim().slice(0,100);if(!name)fail(400,'Informe o nome.');const id=uid();await db.batch([stmt(db,'INSERT INTO tenants(id,workspace_id,name,kind) VALUES(?,?,?,?)',id,s.workspace_id,name,'burger'),stmt(db,"INSERT INTO records VALUES(?,'settings','main',?,?)",id,JSON.stringify({name,open:true,deliveryFee:800,serviceRate:10}),d)]);return {id}}
 }
 fail(400,'Operação inválida.');
}
async function record(db,s,b,method){
 if(!kinds.includes(b.kind)||!can(write,s.role,b.kind)) fail(403,'Alteração não autorizada.');
 if(s.role==='customer'&&b.id){const own=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind=? AND id=?",s.tenant_id,b.kind,b.id).first();if(!own||JSON.parse(own.data).session!==s.token_hash)fail(403,'Reserva de outro cliente.');}
 if(method==='DELETE'){await db.batch([stmt(db,'DELETE FROM records WHERE tenant_id=? AND kind=? AND id=?',s.tenant_id,b.kind,b.id),audit(db,s.tenant_id,s.role,'registro.excluido',{kind:b.kind,id:b.id})]);return {ok:true}}
 if(!b.data||typeof b.data.name!=='string'||b.data.name.length>150) fail(400,'Informe um nome válido.');
 if(b.kind==='products'){
  if(!Number.isSafeInteger(b.data.price)||b.data.price<0)fail(400,'Preço inválido.');
  const recipe=b.data.recipe||[];
  if(!Array.isArray(recipe)||recipe.length>100||new Set(recipe.map(x=>x.ingredient)).size!==recipe.length)fail(400,'Ficha técnica inválida ou com ingredientes repetidos.');
  for(const x of recipe){
   if(!Number.isFinite(Number(x.quantity))||Number(x.quantity)<=0)fail(400,'Quantidade de ingrediente inválida.');
   const i=await stmt(db,"SELECT id FROM records WHERE tenant_id=? AND kind='ingredients' AND id=?",s.tenant_id,x.ingredient).first();
   if(!i)fail(400,'Ingrediente da ficha não encontrado nesta empresa.');
  }
 }
 if(b.kind==='reservations'){
  if(!b.data.when||!Number.isFinite(Date.parse(b.data.when))||!Number.isInteger(Number(b.data.people))||Number(b.data.people)<1)fail(400,'Reserva inválida.');
  if(b.data.table){
   const tb=await stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='tables' AND id=?",s.tenant_id,b.data.table).first();if(!tb||JSON.parse(tb.data).capacity<Number(b.data.people))fail(409,'Mesa sem capacidade.');
   const reservations=await rows(stmt(db,"SELECT id,data FROM records WHERE tenant_id=? AND kind='reservations'",s.tenant_id));
   if(reservations.some(r=>{let d=JSON.parse(r.data);return r.id!==b.id&&d.table===b.data.table&&Math.abs(Date.parse(d.when)-Date.parse(b.data.when))<7200000&&d.active!==false}))fail(409,'Mesa já reservada nesse horário.');
  }
  if(s.role==='customer')b.data.session=s.token_hash;
 }
 const id=b.id||uid();if(b.kind==='tables'&&!b.data.qr)b.data.qr=uid();
 const extras=[];
 if(b.kind==='purchases'&&!b.id){const qty=Number(b.data.quantity);if(!b.data.ingredient||!Number.isFinite(qty)||qty<=0)fail(400,'Informe ingrediente e quantidade.');const ingredient=await stmt(db,"SELECT id FROM records WHERE tenant_id=? AND kind='ingredients' AND id=?",s.tenant_id,b.data.ingredient).first();if(!ingredient)fail(400,'Ingrediente inválido.');extras.push(stmt(db,"UPDATE records SET data=json_set(data,'$.quantity',CAST(json_extract(data,'$.quantity') AS REAL)+?),updated_at=? WHERE tenant_id=? AND kind='ingredients' AND id=?",qty,now(),s.tenant_id,b.data.ingredient),stmt(db,'INSERT INTO movements VALUES(?,?,?,?,?,?)',s.tenant_id,uid(),id,b.data.ingredient,qty,now()))}
 await db.batch([...extras,stmt(db,'INSERT INTO records VALUES(?,?,?,?,?) ON CONFLICT(tenant_id,kind,id) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at',s.tenant_id,b.kind,id,JSON.stringify(b.data),now()),audit(db,s.tenant_id,s.role,'registro.salvo',{kind:b.kind,id})]);
 return {id};
}
export default {async fetch(request,env){
 const origin=request.headers.get('Origin')||'',allowed=origin===env.APP_ORIGIN||origin==='https://mesai.netlify.app'||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
 const headers={'Access-Control-Allow-Origin':allowed?origin:'null','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET, POST, DELETE, OPTIONS','Vary':'Origin','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 const finish=r=>{for(const [k,v] of Object.entries(headers))r.headers.set(k,v);return r};
 if(request.method==='OPTIONS') return finish(new Response(null,{status:204}));
 if(origin&&!allowed) return finish(json({error:'Origem não autorizada.'},403));
 try{
  const path=new URL(request.url).pathname,db=env.DB;
  if(path==='/health') return finish(json({ok:true}));
  const b=request.method==='GET'?{}:await request.json().catch(()=>({}));
  if(['/login','/register','/logout','/accounts'].includes(path)&&['GET','POST'].includes(request.method))
   return finish(json(await auth(db,path,b,request,{stmt,rows,fail,uid,now,hash,issue,bootstrap,audit,session,throttle})));
  if(path==='/demo'&&request.method==='POST'){await throttle(db,request,'demo',12,3600000);return finish(json(await bootstrap(db)))}
  if(path==='/store-join'&&request.method==='POST'){
   const row=await stmt(db,"SELECT r.tenant_id,t.workspace_id FROM records r JOIN tenants t ON t.id=r.tenant_id WHERE r.kind='settings' AND r.id='main' AND json_extract(r.data,'$.publicCode')=? AND t.active=1",String(b.code||'')).first();
   if(!row)fail(404,'Cardápio não encontrado.');return finish(json(await issue(db,row.workspace_id,row.tenant_id,'customer')));
  }
  if(path==='/public-join'&&request.method==='POST'){const row=await stmt(db,"SELECT r.tenant_id,r.id,t.workspace_id FROM records r JOIN tenants t ON t.id=r.tenant_id WHERE r.kind='tables' AND json_extract(r.data,'$.qr')=? AND t.active=1",String(b.qr||'')).first();if(!row)fail(404,'QR Code inválido.');return finish(json(await issue(db,row.workspace_id,row.tenant_id,'customer','Cozinha',row.id)));}
  if(path==='/join'&&request.method==='POST'){
   const w=await stmt(db,"SELECT id FROM workspaces WHERE join_hash=? AND mode='demo'",await hash(String(b.key||''))).first();
   if(!w||!roles.includes(b.role)) fail(403,'Código ou perfil inválido.');
   const t=await stmt(db,'SELECT id FROM tenants WHERE workspace_id=? AND active=1 ORDER BY id LIMIT 1',w.id).first();
   return finish(json(await issue(db,w.id,t.id,b.role)));
  }
  const s=await session(db,request);
  if(path==='/revision'&&request.method==='GET'){const r=await stmt(db,'SELECT id FROM audit WHERE tenant_id=? ORDER BY created_at DESC LIMIT 1',s.tenant_id).first();return finish(json({revision:r?.id||''}));}
  if(path==='/data'&&request.method==='GET') return finish(json(await snapshot(db,s)));
  if(path==='/switch'&&request.method==='POST'){
   if(s.identity_id||s.table_scope||s.role==='customer')fail(403,'A sessão do cliente não pode trocar de perfil.');
   const t=await stmt(db,'SELECT id FROM tenants WHERE id=? AND workspace_id=? AND active=1',b.tenant,s.workspace_id).first();
   if(!t||!roles.includes(b.role)) fail(403,'Empresa ou perfil inválido.');
   const sector=['Cozinha','Pizzaria','Fritadeira','Bar','Sobremesas'].includes(b.sector)?b.sector:'Cozinha'; return finish(json(await issue(db,s.workspace_id,t.id,b.role,sector)));
  }
  if(path==='/agent'&&request.method==='POST') return finish(json(await agent(db,s,b,{stmt,rows,fail,uid,now,audit})));
  if(path==='/orders'&&request.method==='POST') return finish(json(await order(db,s,b)));
  if(path==='/payments'&&request.method==='POST') return finish(json(await pay(db,s,b)));
  if(path==='/status'&&request.method==='POST') return finish(json(await status(db,s,b)));
  if(path==='/operation'&&request.method==='POST') return finish(json(await operation(db,s,b)));
  if(path==='/records'&&['POST','DELETE'].includes(request.method)) return finish(json(await record(db,s,b,request.method)));
  if(path==='/print'&&request.method==='POST'){
   if(!['owner','manager','cashier','kitchen','waiter'].includes(s.role)) fail(403,'Perfil sem permissão.');
   const job=await stmt(db,'SELECT id FROM jobs WHERE tenant_id=? AND id=?',s.tenant_id,b.id).first();if(!job) fail(404,'Trabalho não encontrado.');
   await db.batch([stmt(db,"UPDATE jobs SET copies=copies+1,status='Processado' WHERE tenant_id=? AND id=?",s.tenant_id,b.id),audit(db,s.tenant_id,s.role,'impressao.processada',{id:b.id})]);return finish(json({ok:true}));
  }
  fail(404,'Rota não encontrada.');
 }catch(e){return finish(json({error:e.status?e.message:'Não foi possível concluir a operação. Verifique os dados e tente novamente.'},e.status||409))}
}};
