const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');
export const demoAccounts={
 owner:'proprietario@demo.mesai',manager:'gerente@demo.mesai',cashier:'caixa@demo.mesai',
 waiter:'garcom@demo.mesai',kitchen:'cozinha@demo.mesai',dispatcher:'expedicao@demo.mesai',
 courier:'entregador@demo.mesai',stock:'estoque@demo.mesai',platform:'plataforma@demo.mesai',customer:'cliente@demo.mesai'
};
const demoPassword='MesaiDemo2026!';
export function demoCredentials(){return {accounts:demoAccounts,password:demoPassword}}
async function derive(password,salt){
 const k=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},k,256));
}
async function passwordHash(password){const salt=hex(crypto.getRandomValues(new Uint8Array(16)));return 'pbkdf2$'+salt+'$'+await derive(password,salt)}
async function verify(password,stored){
 const [scheme,salt,expected]=String(stored||'').split('$');if(scheme!=='pbkdf2'||!salt||!expected)return false;
 const actual=await derive(password,salt);let diff=actual.length^expected.length;
 for(let i=0;i<actual.length;i++)diff|=actual.charCodeAt(i)^expected.charCodeAt(i);return diff===0;
}
export async function auth(db,path,b,req,h){
 const {stmt,rows,fail,uid,now,hash,issue,bootstrap,audit,throttle}=h;
 const email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');
 const roles=['owner','manager','cashier','waiter','kitchen','dispatcher','courier','stock'];
 const validEmail=e=>e.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
 const validPassword=p=>p.length>=12&&p.length<=128;
 const limitKey=await hash('auth:'+(req.headers.get('CF-Connecting-IP')||'local')+':'+email);
 const checkLimit=async()=>{const l=await stmt(db,'SELECT attempts,reset_at FROM auth_limits WHERE key=?',limitKey).first();if(l&&l.reset_at>Date.now()&&l.attempts>=8)fail(429,'Muitas tentativas. Tente novamente em 15 minutos.')};
 const failed=async()=>{const ts=Date.now();await stmt(db,'INSERT INTO auth_limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN reset_at<=? THEN 1 ELSE attempts+1 END,reset_at=CASE WHEN reset_at<=? THEN excluded.reset_at ELSE reset_at END',limitKey,ts+900000,ts,ts).run();fail(401,'E-mail ou senha inválidos.')};
 if(path==='/login'){
  await checkLimit();
  const demoRole=Object.keys(demoAccounts).find(r=>demoAccounts[r]===email);
  if(demoRole){
   if(password!==demoPassword)return failed();
   await throttle(db,req,'demo-login',12,3600000);
   const key=String(b.key||'').trim();
   if(key){const w=await stmt(db,"SELECT id FROM workspaces WHERE join_hash=? AND mode='demo'",await hash(key)).first();if(!w)return failed();const t=await stmt(db,'SELECT id FROM tenants WHERE workspace_id=? AND active=1 ORDER BY id LIMIT 1',w.id).first();if(!t)return failed();return {...await issue(db,w.id,t.id,demoRole,'Pizzaria'),workspaceKey:key,mode:'demo'}}
   const demo=await bootstrap(db);
   if(demoRole==='owner')return {...demo,mode:'demo'};
   const w=await stmt(db,'SELECT workspace_id FROM tenants WHERE id=?',demo.tenant).first();
   return {...demo,...await issue(db,w.workspace_id,demo.tenant,demoRole,'Pizzaria'),mode:'demo'};
  }
  if(!validEmail(email)||password.length>128)return failed();
  const id=await stmt(db,'SELECT i.*,t.active AS tenant_active FROM identities i JOIN tenants t ON t.id=i.tenant_id WHERE i.email=?',email).first();
  if(!id||!id.active||!id.tenant_active||!await verify(password,id.password_hash))return failed();
  await stmt(db,'DELETE FROM auth_limits WHERE key=?',limitKey).run();
  return {...await issue(db,id.workspace_id,id.tenant_id,id.role,id.sector||'Cozinha',null,id.id),mode:'live'};
 }
 if(path==='/register'){
  await throttle(db,req,'register',10,3600000);await checkLimit();
  const name=String(b.name||'').trim().slice(0,100);if(!name||!validEmail(email)||!validPassword(password))fail(400,'Informe estabelecimento, e-mail e senha de pelo menos 12 caracteres.');
  if(await stmt(db,'SELECT id FROM identities WHERE email=?',email).first())fail(409,'E-mail já cadastrado.');
  const w=uid(),t=uid(),id=uid(),date=now(),key=uid()+uid(),ph=await passwordHash(password);
  await db.batch([stmt(db,"INSERT INTO workspaces(id,join_hash,created_at,mode) VALUES(?,?,?,'live')",w,await hash(key),date),
   stmt(db,'INSERT INTO tenants(id,workspace_id,name,kind) VALUES(?,?,?,?)',t,w,name,b.kind==='pizza'?'pizza':'burger'),
   stmt(db,"INSERT INTO records VALUES(?,'settings','main',?,?)",t,JSON.stringify({name,open:true,deliveryFee:800,serviceRate:10,publicCode:uid()}),date),
   stmt(db,'INSERT INTO identities(id,workspace_id,tenant_id,email,password_hash,role,sector,active,created_at) VALUES(?,?,?,?,?,?,?,?,?)',id,w,t,email,ph,'owner',null,1,date),
   audit(db,t,'owner','conta.criada',{id})]);
  return {...await issue(db,w,t,'owner','Cozinha',null,id),mode:'live'};
 }
 if(path==='/logout'){
  const tok=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');if(tok)await stmt(db,'DELETE FROM sessions WHERE token_hash=?',await hash(tok)).run();return {ok:true};
 }
 if(path==='/accounts'){
  if(!['GET','POST'].includes(req.method))fail(405,'Método inválido.');
  const s=await h.session(db,req);if(s.role!=='owner'||!s.identity_id)fail(403,'Gestão de contas disponível ao proprietário autenticado.');
  if(req.method==='GET')return {accounts:await rows(stmt(db,'SELECT id,email,role,sector,courier_id,active,created_at FROM identities WHERE tenant_id=?',s.tenant_id))};
  if(b.action==='disable'){
   if(b.id===s.identity_id)fail(400,'Não é possível desativar a própria conta.');
   const target=await stmt(db,'SELECT id FROM identities WHERE id=? AND tenant_id=?',b.id,s.tenant_id).first();if(!target)fail(404,'Conta não encontrada.');
   await db.batch([stmt(db,'UPDATE identities SET active=0 WHERE id=? AND tenant_id=?',b.id,s.tenant_id),stmt(db,'DELETE FROM sessions WHERE identity_id=? AND tenant_id=?',b.id,s.tenant_id),audit(db,s.tenant_id,s.role,'conta.desativada',{id:b.id})]);return {ok:true};
  }
  if(!validEmail(email)||!validPassword(password)||!roles.includes(b.role))fail(400,'Informe e-mail, perfil e senha de pelo menos 12 caracteres.');
  if(await stmt(db,'SELECT id FROM identities WHERE email=?',email).first())fail(409,'E-mail já cadastrado.');
  let courierId=null;
  if(b.role==='courier'){
   const c=await stmt(db,"SELECT id FROM records WHERE tenant_id=? AND kind='couriers' AND id=?",s.tenant_id,String(b.courier||'')).first();
   if(!c)fail(400,'Vincule a conta a um entregador cadastrado.');courierId=c.id;
  }
  const id=uid(),sector=b.role==='kitchen'&&['Cozinha','Pizzaria','Fritadeira','Bar','Sobremesas'].includes(b.sector)?b.sector:null;
  await db.batch([stmt(db,'INSERT INTO identities(id,workspace_id,tenant_id,email,password_hash,role,sector,active,created_at) VALUES(?,?,?,?,?,?,?,?,?)',id,s.workspace_id,s.tenant_id,email,await passwordHash(password),b.role,sector,1,now()),stmt(db,'UPDATE identities SET courier_id=? WHERE id=?',courierId,id),audit(db,s.tenant_id,s.role,'conta.criada',{id,role:b.role})]);return {id};
 }
 fail(404,'Rota não encontrada.');
}
