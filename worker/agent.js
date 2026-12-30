// Assistente por intenções. Toda consulta é limitada à empresa e ao perfil da sessão.
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const brl=c=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format((Number(c)||0)/100);
const words=s=>norm(s).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(x=>x.length>3&&!['quero','quais','qual','para','hoje','uma','com','sobre','pedido','pedidos','preco','mais','custa','valor','tem','esta','esse','grande','pequena','medio','media'].includes(x));
const dayKey=d=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export async function agent(db,s,b,{stmt,rows,fail,uid,now,audit}){
 if(!['owner','manager','customer'].includes(s.role))fail(403,'Assistente indisponível para este perfil.');
 const t=s.tenant_id,session=s.token_hash,action=b.action||'ask';
 const readHistory=async()=>{
  const rs=await rows(stmt(db,"SELECT data FROM records WHERE tenant_id=? AND kind='agent_messages' AND json_extract(data,'$.session')=? ORDER BY updated_at DESC,rowid DESC LIMIT 30",t,session));
  return rs.map(r=>{const {question,answer,actions,created}=JSON.parse(r.data);return {question,answer,actions,created}}).reverse();
 };
 if(action==='history')return {messages:await readHistory()};
 if(action==='clear'){
  await stmt(db,"DELETE FROM records WHERE tenant_id=? AND kind='agent_messages' AND json_extract(data,'$.session')=?",t,session).run();return {ok:true};
 }
 if(action==='handoff'){
  if(s.role!=='customer')fail(403,'Solicitação disponível ao cliente.');
  const pending=await stmt(db,"SELECT id FROM records WHERE tenant_id=? AND kind='notifications' AND json_extract(data,'$.session')=? AND json_extract(data,'$.status')='Pendente'",t,session).first();
  if(pending)return {ok:true,duplicate:true};
  const id=uid(),created=now();
  await db.batch([stmt(db,"INSERT INTO records VALUES(?,'notifications',?,?,?)",t,id,JSON.stringify({name:'Atendimento solicitado pelo cliente',status:'Pendente',source:'Assistente',created,session}),created),audit(db,t,s.role,'assistente.atendimento.solicitado',{id})]);
  return {ok:true};
 }
 if(action!=='ask')fail(400,'Ação inválida.');
 const question=String(b.question||'').trim();
 if(question.length<2||question.length>500)fail(400,'Escreva uma pergunta de até 500 caracteres.');
 const q=norm(question);
 const records=await rows(stmt(db,"SELECT kind,id,data FROM records WHERE tenant_id=? AND kind IN ('products','ingredients','promotions','coupons','settings','cash','waste')",t));
 const list=k=>records.filter(r=>r.kind===k).map(r=>({id:r.id,...JSON.parse(r.data)}));
 const products=list('products').filter(p=>p.active!==false),settings=list('settings').find(x=>x.id==='main')||{};
 const ingredients=list('ingredients'),actions=[];
 const available=p=>(p.recipe||[]).every(r=>{const i=ingredients.find(x=>x.id===r.ingredient);return i&&Number(i.quantity)>=Number(r.quantity)});
 let answer='';
 const customer=s.role==='customer';
 const ownOrders=async()=> (await rows(stmt(db,'SELECT id,status,channel,total,paid,details,created_at FROM orders WHERE tenant_id=? ORDER BY created_at DESC LIMIT 500',t))).filter(o=>{
  if(!customer)return true;
  try{return JSON.parse(o.details).session===session}catch{return false}
 });
 const matches=()=>products.map(p=>({p,score:words(question).filter(w=>norm(p.name+' '+p.category).includes(w)).length})).filter(x=>x.score>0).sort((a,c)=>c.score-a.score).map(x=>x.p);
 const size=/familia/.test(q)?1.5:/grande/.test(q)?1.25:/pequena|pequeno/.test(q)?0.75:1;
 const productAction=p=>({type:'product',id:p.id,size,label:'Montar com '+p.name});
 const human=()=>actions.push({type:'human',label:'Solicitar atendimento'});
 if(/alerg|gluten|lactose|contaminacao|intoleran|amendoim|alergen/.test(q)){
  answer='Não consigo garantir ausência de alérgenos ou contaminação cruzada. Confirme os ingredientes e o preparo com a equipe antes de pedir.';
  if(customer)human();
 }else if(/atendimento humano|falar com|atendente|garcom|ajuda humana/.test(q)&&customer){
  answer='Posso solicitar atendimento para a equipe do estabelecimento.';human();
 }else if(customer&&/meu pedido|meus pedidos|andamento|saiu|status|acompanhar/.test(q)){
  const orders=await ownOrders();
  answer=orders.length?'Seus pedidos recentes: '+orders.slice(0,4).map(o=>o.id.slice(0,8)+' · '+o.status+' · '+brl(o.total)).join('; ')+'.':'Você ainda não tem pedidos nesta sessão.';
 }else if(/taxa|frete|entrega.*bairro|bairro.*entrega|retirada/.test(q)&&customer){
  answer='A taxa de entrega cadastrada é '+brl(settings.deliveryFee)+'. '+(settings.open===false?'O estabelecimento está fechado.':'Você pode escolher entrega ou retirada ao montar o pedido.')+' A taxa disponível é fixa para este estabelecimento.';
  actions.push({type:'cart',label:'Montar pedido'});
 }else if(/promoc|cupom|oferta/.test(q)&&customer){
  const offers=[...list('promotions'),...list('coupons')].filter(p=>p.active!==false);
  answer=offers.length?'Ofertas e cupons cadastrados: '+offers.slice(0,8).map(p=>p.name+(p.discount?' · '+brl(p.discount):'')).join('; ')+'. Confira a aplicação no carrinho.':'Não há ofertas ou cupons ativos cadastrados.';
 }else if(customer){
  const maxMatch=q.match(/(?:ate|menos de|no maximo)\s*(?:r\$\s*)?(\d+(?:[,.]\d{1,2})?)/);
  const max=maxMatch?Math.round(Number(maxMatch[1].replace(',','.'))*100):Infinity;
  let found=matches();
  if(/pizza/.test(q))found=found.length?found.filter(p=>p.category==='Pizzas'):products.filter(p=>p.category==='Pizzas');
  else if(/hamburg|burger/.test(q))found=found.length?found:products.filter(p=>/hamburg|burger/.test(norm(p.name)));
  else if(/combo/.test(q))found=products.filter(p=>/combo/.test(norm(p.name+' '+p.category)));
  else if(/bebida|suco|refrigerante/.test(q)&&!found.length)found=products.filter(p=>p.category==='Bebidas');
  else if(!found.length&&/cardapio|opcoes|sugir|recomen|prato|produto/.test(q))found=products;
  found=found.filter(p=>available(p)&&Math.round(Number(p.price)*size)<=max).slice(0,6);
  if(found.length){
   const details=/ingrediente|receita|composicao/.test(q);
   answer=found.map(p=>p.name+' · '+brl(Math.round(p.price*size))+(details?' · Ingredientes cadastrados: '+((p.recipe||[]).map(r=>ingredients.find(i=>i.id===r.ingredient)?.name).filter(Boolean).join(', ')||'não informados'):' · preparo estimado '+(p.minutes||20)+' min')).join('\n');
   if(/mont|quero|pedir|adicion|grande|sabor/.test(q))answer+='\nEscolha uma opção para revisar a montagem e confirmar no carrinho.';
   actions.push(...found.slice(0,4).map(productAction));
  }else{answer='Não encontrei um produto correspondente no cardápio ativo. Pergunte por uma categoria, nome, preço máximo ou promoção.';human()}
 }else{
  const orders=(await ownOrders()).filter(o=>o.status!=='Cancelado'),today=dayKey(new Date()),isToday=o=>dayKey(new Date(o.created_at))===today;
  const period=/hoje|diari/.test(q)?orders.filter(isToday):orders;
  if(/fatur|receita|recebimento|vendeu|vendas|delivery/.test(q)&&!/mais vendid|menos vendid|produto|horario/.test(q)){
   const filtered=/delivery/.test(q)?period.filter(o=>o.channel==='Delivery'||o.channel==='Marketplace'||(o.channel==='Online'&&(()=>{try{return JSON.parse(o.details).fulfillment==='Delivery'}catch{return false}})())):period;
   answer='Recebimentos '+(/hoje|diari/.test(q)?'de hoje':'nos registros disponíveis')+': '+brl(filtered.reduce((a,o)=>a+o.paid,0))+' em '+filtered.filter(o=>o.paid>0).length+' pedidos.';
  }else if(/atras|penden|producao/.test(q)){
   const late=period.filter(o=>!['Concluído','Cancelado','Entregue'].includes(o.status)&&Date.now()-Date.parse(o.created_at)>1800000);
   answer=late.length?late.length+' pedidos abertos há mais de 30 minutos. Comandas: '+late.slice(0,6).map(o=>o.id.slice(0,8)).join(', ')+'.':'Nenhum pedido aberto há mais de 30 minutos nos registros consultados.';
  }else if(/desperdicio|perdas|descarte/.test(q)){
   const waste=list('waste').sort((a,c)=>String(c.created).localeCompare(String(a.created)));
   answer=waste.length?'Perdas registradas: '+waste.slice(0,8).map(w=>w.name+' · '+w.quantity+' '+w.unit+' · '+w.reason).join('; ')+'.':'Não há perdas registradas neste estabelecimento.';
  }else if(/divergenc|conciliacao/.test(q)){
   answer='Para conferir divergências, compare os recebimentos registrados com o fechamento de cada meio de pagamento. A conciliação bancária automática não está configurada.';
  }else if(/estoque|ingrediente|reposicao|comprar|falta/.test(q)){
   const low=ingredients.filter(i=>Number(i.quantity)<=Number(i.minimum));
   answer=low.length?'Reposição sugerida: '+low.slice(0,10).map(i=>i.name+' ('+i.quantity+' '+i.unit+', mínimo '+i.minimum+')').join('; ')+'.':'Nenhum ingrediente abaixo do mínimo cadastrado.';
  }else if(/mais vendid|menos vendid|baixa saida|produto|horario|movimento/.test(q)){
   const ids=new Set(period.map(o=>o.id)),items=await rows(stmt(db,'SELECT order_id,name,quantity FROM order_items WHERE tenant_id=?',t));
   if(/horario|movimento/.test(q)){
    const hours={};for(const o of period){const h=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',hourCycle:'h23'}).format(new Date(o.created_at));hours[h]=(hours[h]||0)+1}
    const top=Object.entries(hours).sort((a,c)=>c[1]-a[1])[0];answer=top?'Maior movimento nos registros consultados às '+top[0]+'h, com '+top[1]+' pedidos.':'Sem pedidos no período.';
   }else{
    const counts={};if(/menos vendid|baixa saida/.test(q))for(const p of products)counts[p.name]=0;for(const i of items)if(ids.has(i.order_id))counts[i.name]=(counts[i.name]||0)+i.quantity;
    const ranked=Object.entries(counts).sort((a,c)=>/menos|baixa saida/.test(q)?a[1]-c[1]:c[1]-a[1]).slice(0,5);
    answer=ranked.length?ranked.map(([n,v])=>n+' · '+v+' unidades').join('\n'):'Sem itens vendidos no período.';
   }
  }else if(/canal/.test(q)){
   const sums={};for(const o of period)sums[o.channel]=(sums[o.channel]||0)+o.paid;
   answer=Object.entries(sums).map(([c,v])=>c+' · '+brl(v)).join('\n')||'Sem recebimentos por canal.';
  }else if(/caixa|fechamento/.test(q)){
   const cash=list('cash').find(x=>x.id==='current');answer=cash?'Caixa '+cash.status+' · saldo registrado '+brl(cash.balance)+'.':'Nenhum caixa de turno cadastrado.';
  }else if(/resumo|operacao|dia/.test(q)){
   answer='Hoje há '+orders.filter(isToday).length+' pedidos, '+brl(orders.filter(isToday).reduce((a,o)=>a+o.paid,0))+' recebidos e '+orders.filter(o=>!['Concluído','Cancelado','Entregue'].includes(o.status)).length+' pedidos em andamento nos registros disponíveis.';
  }else answer='Posso consultar faturamento, pedidos atrasados, estoque, produtos vendidos, horários de movimento, canais e caixa. Qual informação deseja?';
 }
 const created=now(),message={session,role:s.role,question,answer,actions,created};
 await db.batch([stmt(db,"INSERT INTO records VALUES(?,'agent_messages',?,?,?)",t,uid(),JSON.stringify(message),created),
  stmt(db,"DELETE FROM records WHERE tenant_id=? AND kind='agent_messages' AND json_extract(data,'$.session')=? AND id NOT IN (SELECT id FROM records WHERE tenant_id=? AND kind='agent_messages' AND json_extract(data,'$.session')=? ORDER BY updated_at DESC,rowid DESC LIMIT 30)",t,session,t,session)]);
 return {question,answer,actions,created};
}
