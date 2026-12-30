const API='https://mesai-api-netlify.treinador-jhonysmariani-941.workers.dev';
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.addEventListener('appinstalled',()=>{installPrompt=null;toast('Mesaí instalado.')});
async function installPwa(){
 if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt();return}
 modal('Instalar Mesaí','<p>Em Android ou computador, abra o menu do navegador e escolha Instalar aplicativo ou Adicionar à tela inicial. No iPhone, abra no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.</p><div class="row-actions">'+btn('Entendi','close','primary')+'</div>');
}
const root=document.querySelector('#app'), overlay=document.querySelector('#overlay');
const paths={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 chart:'<path d="M3 19h18M5 15l5-6 4 3 6-8"/>',table:'<circle cx="12" cy="12" r="6"/><path d="M9 2h6M9 22h6M2 9v6M22 9v6"/>',
 order:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',cook:'<path d="M6 14c-4-1-4-7 0-8 1-4 6-4 7-1 4-2 8 1 8 5 0 2-1 3-3 4v6H6zM6 16h12"/>',
 box:'<path d="M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7 4.8l9 5"/>',truck:'<path d="M2 5h13v12H2zM15 9h4l3 4v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2c0-6 16-6 16 0v2"/>',wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M16 11h5v5h-5a2.5 2.5 0 0 1 0-5zM5 5l12-3"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="M6 6l12 12M18 6L6 18"/>',plus:'<path d="M12 4v16M4 12h16"/>',
 bell:'<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M9 21h6"/>',settings:'<path d="M12 2l2 3 4-1 1 4 3 2-2 3 1 4-4 1-3 4-3-3-4 1-1-4-3-2 2-3-1-4 4-1z"/><circle cx="12" cy="12" r="3"/>',
 food:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="5"/>',printer:'<path d="M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6z"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',spark:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 11h18"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
 check:'<path d="M4 12l5 5L20 6"/>',shield:'<path d="M12 2l9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6z"/>',logout:'<path d="M9 4H4v16h5M13 8l4 4-4 4M8 12h9"/>',
 edit:'<path d="M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3"/>',download:'<path d="M12 3v12M7 10l5 5 5-5M3 17v4h18v-4"/>'
};
const icon=(n)=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(paths[n]||paths.grid)+'</svg>';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const featuredFrames=[0,1,2,7,8,9,3,10,11,4,5,6,11,8,9,10,13,14];
const frameSrc=(family,n)=>'./assets/frame-'+family+'-'+String(n).padStart(2,'0')+'.webp';
const foodSrc=i=>{
 const n=Number(i);
 if(n<18)return frameSrc('featured',featuredFrames[n]??0);
 if(n<34)return frameSrc('pizza-a',n-18);
 if(n<50)return frameSrc('dish',n-34);
 if(n<66)return frameSrc('pizza-b',n-50);
 if(n<82)return frameSrc('burger',n-66);
 return frameSrc('extra',n-82);
};
const normalized=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const photoNames={
 'margherita':0,'calabresa artesanal':1,'frango cremoso':2,'pepperoni':6,'portuguesa':9,'quatro queijos':10,'rucula e tomate seco':11,
 'burrata':19,'palmito':21,'brocolis e bacon':22,'atum':23,'lombo canadense':24,'abobrinha':25,'gorgonzola':26,'frango barbecue':27,'carne seca':28,'tomate e manjericao':29,'milho e catupiry':30,'mediterranea':31,'berinjela':32,'pesto':33,
 'siciliana':50,'napolitana':51,'alho e oleo':52,'provolone':53,'gorgonzola':54,'presunto e queijo':55,'tres queijos':56,'romeu e julieta':64,'doce de leite':65,'banana e canela':63,'chocolate':62,
 'hamburguer da casa':3,'cheeseburger':34,'batata rustica':4,'limonada com hortela':5,'brownie com sorvete':7,'salada de frango':8,'suco de laranja':94,'cogumelos':25,'tomate confitado':11,'parma':24,'cebola caramelizada':22,'pizza pepperoni':6,'agua mineral':97,'refrigerante':96
};
const photoPools={
 'burger classico':[66,67,70,71,72,73,74,75],
 'sanduiche artesanal':[68,69,81,75],
 'prato executivo':[76,77,78,79,80],
 'salada especial':[74,75,80],
 'porcao da casa':[82,83,84,85,86,87],
 'hamburguer da casa':[66,67,70,71,72,73,74,75],
 'batata rustica':[82], 'limonada com hortela':[93],
 'brownie com sorvete':[88], 'salada de frango':[74],
 'pizza pepperoni':[6], 'cheeseburger':[66],
 'suco de laranja':[94], 'agua mineral':[97], 'refrigerante':[96]
};
function productPhoto(p){
 if(!p)return '';
 const n=normalized(p.name),mapped=photoNames[n];
 if(mapped!==undefined)return foodSrc(mapped);
 const match=n.match(/^(.*) (\d+)$/),base=match?match[1]:n,pool=photoPools[base];
 if(pool)return foodSrc(pool[match?(Number(match[2])-1)%pool.length:0]??pool[0]);
 return p.img!==null&&p.img!==undefined&&Number.isInteger(Number(p.img))&&Number(p.img)>=0&&Number(p.img)<98?foodSrc(p.img):'';
}
function photoMarkup(p,cls='product-img'){
 const src=productPhoto(p);
 return src?'<img class="'+cls+'" loading="lazy" decoding="async" width="308" height="308" src="'+src+'" alt="'+esc(p.name)+'">':'<div class="photo-empty"><span>Foto do produto</span><small>Escolha uma imagem no cadastro</small></div>';
}

const money=c=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format((Number(c)||0)/100);
const date=s=>s?new Date(s).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'—';
const id=()=>crypto.randomUUID();
const state={session:JSON.parse(sessionStorage.getItem('mesai-session')||localStorage.getItem('mesai-remember')||'null'),data:null,page:'overview',period:30,limit:16,query:'',filter:'Todos',menu:false,cart:[],role:'owner',tenant:'',modal:'',busy:false,online:navigator.onLine};
const save=()=>sessionStorage.setItem('mesai-session',JSON.stringify(state.session));
let toastTimer;function toast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className='',4000)}
async function api(path,body,method){if(!navigator.onLine)throw Error('Sem conexão.');let r=await fetch(API+path,{signal:AbortSignal.timeout(35000),method:method||(body?'POST':'GET'),headers:{...(body?{'Content-Type':'application/json'}:{}),...(state.session?{Authorization:'Bearer '+state.session.token}:{})},...(body?{body:JSON.stringify(body)}:{})});let data=await r.json();if(!r.ok)throw Error(data.error||'Falha na operação.');return data}
const btn=(label,act,cls='primary',extra='')=>'<button type="button" class="btn '+cls+'" data-act="'+act+'" '+extra+'>'+label+'</button>';
const footer=()=>'<footer class="footer"><span>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</span><span>DEMO</span></footer>';
const logo=()=>'<img class="logo" src="./assets/mesai-logo.png" alt="Mesaí">';
const accessRoles={owner:'Proprietário',manager:'Gerente',cashier:'Caixa',waiter:'Garçom',kitchen:'Cozinha',dispatcher:'Expedição',courier:'Entregador',stock:'Estoque',platform:'Administrador da plataforma',customer:'Cliente'};
const roleDetails={
 owner:'Indicadores e gestão da casa',manager:'Rotina e acompanhamento',
 cashier:'Vendas e fechamento',waiter:'Mesas e comandas',kitchen:'Preparo por setor',
 dispatcher:'Saída dos pedidos',courier:'Acompanhamento de entregas',
 stock:'Insumos e compras',platform:'Gestão de empresas',customer:'Cardápio e pedidos'
};
const landingFeatures=[
 ['Salão','scene-1.webp','Salão e atendimento','Organize mesas e comandas por ambiente. O atendimento acompanha o pedido desde a abertura até o fechamento.',['Ocupação e capacidade das mesas','Comandas e QR Code por mesa','Transferência de comanda']],
 ['Produção','scene-0.webp','Produção por setor','Acompanhe os itens em preparo em quadros de trabalho, com a etapa atual de cada item.',['Filas por etapa e setor','Pausa e retomada do preparo','Finalização e envio para entrega']],
 ['Delivery','module-0.webp','Delivery e expedição','Veja os pedidos destinados à entrega, consulte o endereço informado e atribua um entregador antes da saída.',['Dados do cliente e destino','Atribuição de entregador','Saída e confirmação da entrega']],
 ['Caixa','module-3.webp','PDV e caixa','Registre vendas, acompanhe saldos das comandas e controle movimentos do turno.',['Recebimentos por forma de pagamento','Abertura, sangria e suprimento','Fechamento e consulta de saldo']],
 ['Estoque','module-1.webp','Estoque e compras','Vincule ingredientes às fichas técnicas e acompanhe as entradas e os níveis de reposição.',['Quantidade e estoque mínimo','Compras com entrada de ingrediente','Consumo associado à ficha técnica']],
 ['Cardápio','burger-hero.webp','Cardápio digital','Organize produtos por categoria, preço e setor. O cardápio público apresenta os itens ativos do estabelecimento.',['Fotos e descrições dos produtos','Preço, tempo e ficha técnica','Pedidos pelo cardápio público']],
 ['Gestão','scene-3.webp','Financeiro e relatórios','Consulte valores recebidos, saldos e canais de venda para acompanhar os resultados disponíveis.',['Recebimentos e valores pendentes','Indicadores por canal','Exportação de pedidos em CSV']],
 ['Reservas','module-2.webp','Reservas e clientes','Consulte reservas por data e horário e vincule mesas que comportem o número de pessoas.',['Data, horário e quantidade de pessoas','Capacidade e conflito de mesa','Cadastros de clientes']]
];
let featureIndex=0;
function featureDetail(){
 const f=landingFeatures[featureIndex];
 const size=f[1].startsWith('module-')?[881,437]:f[1]==='burger-hero.webp'?[1600,900]:[762,506];
 return '<div class="feature-image"><img src="./assets/'+f[1]+'" alt="'+esc(f[2])+'" loading="lazy" width="'+size[0]+'" height="'+size[1]+'"></div><div class="feature-detail-copy"><span class="brand-kicker">'+esc(f[0])+'</span><h3>'+esc(f[2])+'</h3><p>'+esc(f[3])+'</p><ul class="feature-points">'+f[4].map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>';
}
function landing(){
 const dishes=[['frame-featured-00.webp','Margherita','Pizza'],['frame-featured-07.webp','Hambúrguer da casa','Hambúrguer'],['frame-dish-06.webp','Pasta da casa','Prato'],['frame-featured-09.webp','Limonada com hortelã','Bebida']];
 const profiles=[['Atendimento','Garçom e caixa','Mesas, comandas e recebimentos.'],['Produção','Cozinha e expedição','Preparo por setor e saída dos pedidos.'],['Gestão','Proprietário e gerente','Indicadores, estoque e configurações.']];
 const faq=[['Como funciona um pedido de delivery?','Informe o cliente e o endereço ao montar o pedido. Após o preparo, a expedição pode atribuir um entregador, registrar a saída e confirmar a entrega.'],['É possível separar o trabalho por perfil?','A demonstração oferece perfis de proprietário, gerente, caixa, garçom, cozinha, expedição, entregador, estoque, administrador e cliente. Cada perfil apresenta áreas próprias.'],['Como os ingredientes são controlados?','A ficha técnica vincula ingredientes ao produto. Ao registrar um pedido, a quantidade vinculada é descontada; novas compras registradas atualizam o estoque.'],['O que posso testar?','Escolha um perfil para entrar em um ambiente demonstrativo isolado. Você pode abrir comandas, acompanhar o preparo, registrar pagamentos e consultar os dados salvos. Pagamentos e integrações externas são simulados.']];
 root.innerHTML='<div class="landing-v3"><header class="market-nav"><a href="#" aria-label="Mesaí início">'+logo()+'</a><nav aria-label="Navegação principal"><a href="#recursos">Recursos</a><a href="#fluxo">Como funciona</a><a href="#perfis">Perfis</a><a href="#duvidas">Dúvidas</a><a href="#instalar">Instalar app</a></nav>'+btn('Acessar painel','login','primary')+'</header>'+
 '<main class="market-main"><section class="market-hero-v3"><div class="market-hero-copy"><span class="brand-kicker">Restaurantes e pizzarias</span><h1>Da mesa à cozinha, <em>tudo conectado.</em></h1><p>Gestão de pedidos, produção, caixa e delivery em uma plataforma para sua operação.</p><div class="market-cta">'+btn('Acessar painel','login','accent')+'<a href="#recursos">Conhecer recursos</a></div></div><div class="market-hero-image"><img src="./assets/hero.webp" alt="Pizza artesanal servida no restaurante" fetchpriority="high" width="1600" height="900"></div></section>'+
 '<div class="market-modules" aria-label="Áreas da plataforma">'+['Salão e PDV','Cozinha','Delivery','Estoque','Financeiro'].map(x=>'<span>'+x+'</span>').join('')+'</div>'+
 '<section class="market-block" id="recursos"><div class="compact-heading"><div><span class="brand-kicker">Recursos</span><h2>Uma operação conectada</h2></div><p>Selecione uma área para conhecer os recursos.</p></div>'+
 '<div class="feature-tabs" role="tablist" aria-label="Áreas da operação">'+landingFeatures.map((f,i)=>'<button type="button" role="tab" aria-selected="'+(i===featureIndex)+'" class="'+(i===featureIndex?'selected':'')+'" data-act="landing-feature" data-value="'+i+'">'+esc(f[0])+'</button>').join('')+'</div>'+
 '<div class="feature-detail" id="feature-detail" role="tabpanel">'+featureDetail()+'</div></section>'+
 '<section class="flow-band" id="fluxo"><div><span class="brand-kicker">Como funciona</span><h2>O caminho do pedido</h2></div><div class="flow-steps">'+[['01','Receber','Mesa, balcão ou online'],['02','Preparar','Itens nas filas de produção'],['03','Finalizar','Pagamento, retirada ou entrega']].map(([n,t,d])=>'<div><b>'+n+'</b><span><strong>'+t+'</strong><small>'+d+'</small></span></div>').join('')+'</div></section>'+
 '<section class="market-block story-block"><div class="compact-heading"><div><span class="brand-kicker">Exemplo de operação</span><h2>Um delivery do início ao fim</h2></div></div><div class="story-steps">'+[['01','Receber','O atendimento registra os itens, o cliente e o endereço de entrega.'],['02','Preparar','A cozinha acompanha os itens e marca o preparo como pronto.'],['03','Despachar','A expedição atribui o entregador e registra a saída.'],['04','Confirmar','A entrega é confirmada e o pagamento fica disponível no histórico.']].map(([n,t,d])=>'<article><span>'+n+'</span><h3>'+t+'</h3><p>'+d+'</p></article>').join('')+'</div></section>'+
 '<section class="market-block" id="perfis"><div class="compact-heading"><div><span class="brand-kicker">Acesso por perfil</span><h2>Cada equipe acompanha sua área</h2></div></div><div class="profile-story">'+profiles.map(([a,b,c])=>'<article><span class="brand-kicker">'+a+'</span><h3>'+b+'</h3><p>'+c+'</p></article>').join('')+'</div></section>'+
 '<section class="market-block" id="vitrine"><div class="compact-heading"><div><span class="brand-kicker">Cardápio digital</span><h2>Vitrine de especialidades</h2></div>'+btn('Explorar cardápio','menu-public','primary')+'</div><div class="menu-showcase-v3">'+dishes.map(([img,n,c])=>'<article><img loading="lazy" decoding="async" src="./assets/'+img+'" alt="'+esc(n)+'"><div><small>'+esc(c)+'</small><h3>'+esc(n)+'</h3></div></article>').join('')+'</div></section>'+
 '<section class="market-block" id="duvidas"><div class="compact-heading"><div><span class="brand-kicker">Perguntas frequentes</span><h2>Antes de acessar</h2></div></div><div class="market-faq">'+faq.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div></section>'+
 '<section class="access-band" id="instalar"><div><span class="brand-kicker">Aplicativo PWA</span><h2>Instale o Mesaí</h2><p>Acesse pelo celular ou computador. O aplicativo mantém a interface disponível offline após a primeira visita.</p></div>'+btn('Instalar aplicativo','install-pwa','primary')+'</section>'+
 '<section class="access-band"><div><span class="brand-kicker">Mesaí</span><h2>Explore o painel por perfil</h2></div>'+btn('Escolher perfil','login','primary')+'</section></main>'+footer()+'</div>';
}
const demoEmails={owner:'proprietario@demo.mesai',manager:'gerente@demo.mesai',cashier:'caixa@demo.mesai',waiter:'garcom@demo.mesai',kitchen:'cozinha@demo.mesai',dispatcher:'expedicao@demo.mesai',courier:'entregador@demo.mesai',stock:'estoque@demo.mesai',platform:'plataforma@demo.mesai',customer:'cliente@demo.mesai'};
function login(publicMenu=false,chosen='owner',mode='demo'){
 if(publicMenu){chosen='customer';mode='demo'}
 const choices=mode==='demo'&&!publicMenu?'<div class="role-choices" role="radiogroup" aria-label="Perfil de acesso">'+Object.entries(accessRoles).map(([k,n])=>'<label class="role-choice"><input type="radio" name="role" value="'+k+'" '+(k===chosen?'checked':'')+'><span><strong>'+esc(n)+'</strong><small>'+esc(roleDetails[k])+'</small></span></label>').join('')+'</div>':'';
 const tabs=publicMenu?'':'<div class="row-actions auth-tabs">'+[['demo','Demonstrar'],['live','Entrar com conta'],['register','Criar estabelecimento']].map(([v,n])=>btn(n,'auth-mode',mode===v?'primary small':'light small','data-value="'+v+'"')).join('')+'</div>';
 const fields=(mode==='register'?field('Nome do estabelecimento','name','text','','required maxlength="100"')+select('Tipo de estabelecimento','kind',[['pizza','Pizzaria'],['burger','Restaurante']],'pizza'):'')+
 field('E-mail','email','email',mode==='demo'?demoEmails[chosen]:'','required autocomplete="username"')+
 field('Senha','password','password',mode==='demo'?'MesaiDemo2026!':'','required minlength="'+(mode==='demo'?1:12)+'" maxlength="128" autocomplete="'+(mode==='register'?'new-password':'current-password')+'"')+
 (mode==='demo'&&!publicMenu?'<details class="session-details"><summary>Usar código de sessão demonstrativa</summary>'+field('Código de sessão','key','text','','autocomplete="off"')+'</details>':'')+
 (mode==='live'?'<label class="checkline"><input type="checkbox" name="remember"> Manter conectado neste dispositivo confiável</label>':'');
 modal(publicMenu?'Acessar cardápio':'Acesso ao Mesaí','<form class="form access-dialog" data-form="auth" data-mode="'+mode+'">'+tabs+
 '<p class="dialog-intro">'+(mode==='demo'?'Selecione o perfil para preencher o acesso demonstrativo.':mode==='register'?'Crie o espaço do seu estabelecimento.':'Entre com sua conta individual.')+'</p>'+choices+fields+
 '<p class="access-status" role="status" aria-live="polite"></p><button class="btn primary" type="submit">'+(mode==='register'?'Criar estabelecimento':'Entrar')+'</button></form>',mode==='demo'&&!publicMenu);
}
async function signIn(data,mode){
 const body=Object.fromEntries(data);const r=await api(mode==='register'?'/register':'/login',body);
 state.session=r;save();if(mode==='live'&&data.has('remember'))localStorage.setItem('mesai-remember',JSON.stringify(r));else localStorage.removeItem('mesai-remember');
 await refresh();state.page=defaultPage();state.query='';state.filter='Todos';close();render();window.scrollTo(0,0);
}
async function signOut(){
 const queue=JSON.parse(localStorage.getItem('mesai-queue')||'[]');
 if(queue.some(x=>x.token===state.session?.token)){toast('Sincronize os pedidos pendentes antes de sair.');return}
 if(navigator.onLine)try{await api('/logout',{})}catch(e){toast(e.message);return}
 localStorage.removeItem('mesai-remember');localStorage.removeItem('mesai-offline');sessionStorage.removeItem('mesai-session');sessionStorage.removeItem('mesai-snapshot');sessionStorage.removeItem('mesai-last-session');
 state.session=null;state.data=null;state.cart=[];close();landing();
}
function modal(title,content,wide=false){state.modal=title;overlay.innerHTML='<div class="modal-bg"><section class="modal '+(wide?'wide':'')+'" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="modal-head"><h2>'+esc(title)+'</h2><button class="close" data-act="close" aria-label="Fechar">'+icon('close')+'</button></div>'+content+'</section></div>';(overlay.querySelector('input[type=radio]:checked')||overlay.querySelector('input:not([type=hidden]),select')||overlay.querySelector('button'))?.focus()}
function close(){if(recognition){recognition.stop();recognition=null}state.modal='';overlay.innerHTML=''}
const field=(label,name,type='text',value='',extra='')=>'<label class="field-label">'+esc(label)+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
const select=(label,name,options,value='')=>'<label class="field-label">'+esc(label)+'<select name="'+name+'">'+options.map(([v,n])=>'<option value="'+esc(v)+'" '+(String(v)===String(value)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
const form=(type,body,label='Salvar')=>'<form class="form" data-form="'+type+'">'+body+'<button class="btn primary" type="submit">'+label+'</button></form>';
async function begin(role,key,publicMenu){
 if(!state.session&&!key){try{state.session=JSON.parse(sessionStorage.getItem('mesai-last-session')||'null')}catch{}}
 if(state.session&&!key){try{await api('/revision')}catch{state.session=null;sessionStorage.removeItem('mesai-last-session')}}
 if(state.session&&!key&&state.session.role==='customer'&&!publicMenu){state.session=null;sessionStorage.removeItem('mesai-last-session')}
 if(state.session&&!key){role=publicMenu?'customer':role;if(state.session.role!==role){const r=await api('/switch',{tenant:state.session.tenant,role,sector:role==='kitchen'?'Pizzaria':undefined});state.session={...state.session,...r}}save()}
 else if(key){const r=await api('/join',{key,role:publicMenu?'customer':role});state.session={...r,workspaceKey:key};save()}
 else{const r=await api('/demo',{});state.session=r;save();if(role!=='owner'||publicMenu){const s=await api('/switch',{tenant:r.tenant,role:publicMenu?'customer':role,sector:role==='kitchen'?'Pizzaria':undefined});state.session={...r,...s};save()}}
 await refresh();state.page=publicMenu?'public':defaultPage();state.query='';state.filter='Todos';close();render();window.scrollTo(0,0);
}
function defaultPage(){return ({waiter:'tables',kitchen:'kitchen',courier:'courier',dispatcher:'delivery',stock:'ingredients',customer:'public',cashier:'pos',platform:'platform'})[state.session?.role]||'overview'}
async function refresh(){
 const token=state.session?.token;if(!token)return false;
 const data=await api('/data');if(state.session?.token!==token)return false;
 state.data=data;try{sessionStorage.setItem('mesai-snapshot',JSON.stringify({token,data}));
 if(data.role==='waiter'&&localStorage.getItem('mesai-remember'))localStorage.setItem('mesai-offline',JSON.stringify({token,data:{...data,orders:[],items:[],payments:[],jobs:[],audit:[],records:data.records.filter(r=>['products','tables','settings','coupons'].includes(r.kind))}}));
 }catch{}
 state.session.tenant=data.tenant.id;state.session.role=data.role;save();return true
}
const groups=[
 ['Operação',[['overview','Visão geral','grid'],['tables','Salão e mesas','table'],['orders','Pedidos e comandas','order'],['pos','PDV e caixa','wallet'],['kitchen','Produção','cook'],['delivery','Delivery','truck'],['courier','Entregas','truck']]],
 ['Gestão',[['products','Cardápio','food'],['ingredients','Estoque','box'],['purchases','Compras','box'],['suppliers','Fornecedores','user'],['reservations','Reservas','calendar'],['customers','Clientes','user'],['staff','Equipe','user'],['promotions','Promoções','spark'],['coupons','Cupons','order']]],
 ['Controle',[['finance','Financeiro','wallet'],['reports','Relatórios','chart'],['printers','Impressão','printer'],['assistant','Assistente','spark'],['notifications','Notificações','bell'],['settings','Configurações','settings'],['platform','Plataforma SaaS','shield'],['public','Página pública','food']]]];
const rolePages={
 owner:groups.flatMap(g=>g[1].map(x=>x[0])).filter(x=>x!=='platform'),manager:groups.flatMap(g=>g[1].map(x=>x[0])).filter(x=>x!=='platform'),
 waiter:['tables','orders','products','notifications','public'],kitchen:['kitchen','orders','notifications'],cashier:['pos','orders','tables','printers','notifications'],dispatcher:['delivery','courier','orders','notifications'],courier:['courier','notifications'],stock:['ingredients','purchases','suppliers','notifications'],customer:['public','orders'],platform:['platform','settings','staff','reports','overview']
};
const titles=Object.fromEntries(groups.flatMap(g=>g[1].map(([k,n])=>[k,n])));
function shell(){
 const d=state.data,allowed=rolePages[d.role]||[], role=d.roles[d.role];
 root.innerHTML='<div class="shell"><div class="mobile-shade '+(state.menu?'open':'')+'" data-act="menu-toggle"></div><aside class="sidebar '+(state.menu?'open':'')+'"><button class="navitem" data-act="home" aria-label="Voltar ao início"><span class="sidebar-logo">'+logo()+'</span></button>'+
 groups.map(([g,links])=>{const l=links.filter(x=>allowed.includes(x[0]));return l.length?'<div class="sidebar-label">'+g+'</div>'+l.map(([k,n,i])=>'<button class="navitem '+(state.page===k?'active':'')+'" data-act="page" data-page="'+k+'">'+icon(i)+n+'</button>').join(''):''}).join('')+
 '<div class="footer-side">Mesaí · Gestão integrada</div></aside>'+
 '<main class="main"><header class="topbar"><div class="top-actions"><button class="btn light menu-toggle" data-act="menu-toggle" aria-label="Abrir menu">'+icon('menu')+'</button><b>'+esc(d.tenant.name)+'</b></div><div class="top-actions">'+
 (d.tableScope||d.role==='customer'||d.mode==='live'?'': '<select aria-label="Empresa" data-change="tenant">'+d.tenants.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===d.tenant.id?'selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select>'+
 '<select aria-label="Perfil" data-change="role">'+Object.entries(d.roles).map(([k,n])=>'<option value="'+k+'" '+(k===d.role?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'+
 (d.role==='kitchen'?'<select aria-label="Setor de produção" data-change="sector">'+['Cozinha','Pizzaria','Fritadeira','Bar','Sobremesas'].map(x=>'<option '+(d.sector===x?'selected':'')+'>'+x+'</option>').join('')+'</select>':'')+
 '<button class="btn light small" data-act="share" title="Sessão">'+icon('shield')+'<span>Sessão</span></button>')+btn('Sair','signout','light small')+'</div></header>'+
 '<div class="content">'+pageContent()+'</div>'+footer()+'</main></div>';
}
function render(){if(!state.session||!state.data)landing();else shell()}
const rec=k=>state.data?.records.filter(x=>x.kind===k)||[];
const get=(k,id)=>rec(k).find(x=>x.id===id);
const itemsFor=o=>state.data.items.filter(i=>i.order_id===o);
const badge=s=>'<span class="status '+(['Pronto','Concluído','Livre','Conectada','Disponível','Entregue'].includes(s)?'good':['Atrasado','Pausado','Pendente','Em rota'].includes(s)?'warn':'')+'">'+esc(s)+'</span>';
const head=(title,desc,action='')=>'<div class="page-head"><div><h1 class="page-title">'+esc(title)+'</h1><p>'+esc(desc)+'</p></div>'+action+'</div>'+moduleGuide(state.page);
const moduleInfo={
 overview:['Visão geral','Receita, pedidos e ocupação em uma leitura do período.',['Acompanhe recebimentos e ticket médio.','Compare os canais de venda.','Abra comandas em andamento.']],
 tables:['Salão e mesas','Organize os ambientes e o atendimento presencial.',['Consulte capacidade e ocupação de cada mesa.','Abra comandas e acompanhe o atendimento.','Gere o QR Code vinculado à mesa.']],
 orders:['Pedidos e comandas','Consulte itens, valores e situação de cada pedido.',['Filtre por status ou busque por item e canal.','Abra a comanda para ver os dados do cliente e da entrega.','Consulte o saldo e registre pagamentos quando autorizado.']],
 pos:['PDV e caixa','Controle vendas e movimentos do turno.',['Abra ou feche o caixa.','Registre sangrias, suprimentos e despesas.','Consulte comandas com saldo e registre pagamentos.']],
 kitchen:['Produção','Acompanhe o preparo por setor e etapa.',['Veja os itens recebidos, em preparo e prontos.','Inicie, pause ou finalize o preparo.','Consulte o setor e as observações de cada item.']],
 delivery:['Delivery','Acompanhe pedidos para entrega e organize a saída.',['Consulte cliente, endereço e itens nos detalhes do pedido.','Atribua um entregador quando o pedido estiver pronto.','Registre a saída e confirme a entrega.']],
 courier:['Entregas','Consulte o destino e a situação das entregas.',['Abra os detalhes para consultar o endereço informado.','Acompanhe o entregador e o status da rota.','Confirme a entrega após a saída.']],
 products:['Cardápio','Mantenha os produtos disponíveis nos canais de venda.',['Consulte preço, categoria e setor de preparo.','Edite foto, descrição e tempo de preparo.','Vincule ingredientes na ficha técnica.']],
 ingredients:['Estoque','Acompanhe ingredientes e níveis de reposição.',['Consulte unidade, quantidade e mínimo.','Identifique itens abaixo do estoque mínimo.','Registre custos e ajuste o cadastro.']],
 purchases:['Compras','Registre entradas de ingredientes.',['Selecione o ingrediente recebido.','Informe quantidade e valor da compra.','A entrada atualiza o estoque ao criar a compra.']],
 suppliers:['Fornecedores','Mantenha os fornecedores organizados.',['Consulte os dados cadastrados.','Abra um cadastro para ver seus detalhes.','Atualize a situação e as informações do fornecedor.']],
 reservations:['Reservas','Organize horários, pessoas e mesas.',['Consulte data e horário de cada reserva.','Confira a capacidade da mesa selecionada.','Evite conflitos de horário na mesma mesa.']],
 customers:['Clientes','Consulte os cadastros de clientes.',['Busque pelo nome.','Abra o cadastro para consultar os dados disponíveis.','Atualize os dados conforme a autorização do perfil.']],
 staff:['Equipe','Consulte os integrantes e seus perfis.',['Confira o perfil associado a cada cadastro.','Atualize a situação do integrante.','Abra o cadastro para consultar os dados disponíveis.']],
 promotions:['Promoções','Organize as ofertas cadastradas.',['Consulte o desconto de cada promoção.','Edite o nome e a situação da oferta.','Abra os detalhes para revisar os dados salvos.']],
 coupons:['Cupons','Gerencie os descontos disponíveis nos pedidos.',['Consulte o valor do desconto.','Ative ou desative o cupom no cadastro.','Selecione um cupom ativo ao montar o pedido.']],
 finance:['Financeiro','Acompanhe valores recebidos e saldos.',['Consulte os pagamentos registrados.','Compare o recebido com o saldo dos pedidos.','Exporte os pedidos em CSV.']],
 reports:['Relatórios','Consulte os resultados disponíveis e exporte os registros.',['Veja os totais do período disponível.','Confira os pagamentos recentes.','Exporte os dados dos pedidos em CSV.']],
 printers:['Impressão','Organize documentos e a fila de impressão.',['Consulte o setor e a largura do papel.','Abra a prévia da comanda.','Processe a fila virtual ou imprima pelo navegador.']],
 assistant:['Assistente','Consulte indicadores disponíveis na operação.',['Pergunte sobre recebimentos.','Consulte pedidos em atraso e estoque baixo.','Veja os produtos mais vendidos nos registros disponíveis.']],
 notifications:['Notificações','Acompanhe pedidos que ainda exigem atenção.',['Consulte o canal e o status.','Abra a comanda relacionada.','Acompanhe as mudanças de etapa.']],
 settings:['Configurações','Personalize a operação do estabelecimento.',['Atualize endereço, contato e horários.','Defina taxas de entrega e serviço.','Configure a regra de preço de pizzas com vários sabores.']],
 platform:['Plataforma SaaS','Acompanhe os estabelecimentos do espaço.',['Consulte os estabelecimentos vinculados.','Crie um novo estabelecimento.','Gerencie a situação das empresas disponíveis.']],
 public:['Página pública','Apresente o cardápio do estabelecimento.',['Consulte os produtos ativos por categoria.','Abra o fluxo de pedido ou reserva.','Confira endereço, horários e taxa de entrega nas informações.']]
};
function moduleGuide(key){
 const m=moduleInfo[key];if(!m)return '';
 return '<details class="module-guide"><summary><span>'+esc(m[1])+'</span><small>Ver recursos</small></summary><div><ul>'+m[2].map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div></details>';
}
function pageContent(){
 return pageBody()+(state.page==='public'?moduleGuide('public'):'');
}
function pageBody(){
 if(state.page==='overview')return overview();
 if(state.page==='tables')return tables();
 if(['orders','pos','kitchen','delivery','courier'].includes(state.page))return operations();
 if(state.page==='public')return publicPage();
 if(state.page==='reports'||state.page==='finance')return finance();
 if(state.page==='assistant')return assistant();
 if(state.page==='platform')return platform();
 if(state.page==='notifications')return notifications();
 if(state.page==='printers')return printPage();
 if(state.page==='settings')return settingsPage();
 return recordsPage();
}
function overview(){
 const d=state.data,cut=Date.now()-state.period*86400000,orders=d.orders.filter(o=>Date.parse(o.created_at)>=cut);
 const paid=orders.reduce((s,o)=>s+o.paid,0),active=d.orders.filter(o=>!['Concluído','Cancelado'].includes(o.status));
 const occupied=new Set(active.filter(o=>o.table_id).map(o=>o.table_id)).size,totalTables=rec('tables').length;
 const buckets=Array(7).fill(0);for(const o of orders){const n=Math.min(6,Math.max(0,Math.floor((Date.parse(o.created_at)-cut)/(state.period*86400000)*7)));buckets[n]+=o.paid}
 const max=Math.max(...buckets,1),pts=buckets.map((v,i)=>[36+i*76,146-v/max*112]);
 const line='M'+pts.map(p=>p.join(' ')).join(' L');
 const chart='<svg class="chart" viewBox="0 0 520 180" role="img" aria-label="Recebimentos em sete intervalos do período"><defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#4939bf" stop-opacity=".35"/><stop offset="1" stop-color="#4939bf" stop-opacity=".02"/></linearGradient></defs>'+
 [34,71,109,146].map(y=>'<line class="chart-grid" x1="36" x2="492" y1="'+y+'" y2="'+y+'"/>').join('')+
 '<path d="'+line+' L492 146 L36 146 Z" fill="url(#chart-fill)"/><path d="'+line+'" fill="none" stroke="#4939bf" stroke-width="3.5" stroke-linejoin="round"/>'+
 pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#4939bf"><title>'+money(buckets[i])+'</title></circle>').join('')+
 '<text class="chart-label" x="36" y="170">Início</text><text class="chart-label" x="492" y="170" text-anchor="end">Hoje</text></svg>';
 const channels=['Salão','Delivery','Balcão','Online','Marketplace'],colors=['#4939bf','#e9582a','#8872d2','#d6a34c','#937c67'];
 const values=channels.map(c=>orders.filter(o=>o.channel===c).reduce((s,o)=>s+o.paid,0)),sum=values.reduce((a,b)=>a+b,0);
 let acc=0;const stops=values.map((v,i)=>{const a=acc;acc+=sum?v/sum*100:0;return colors[i]+' '+a+'% '+acc+'%'});
 const metrics=[['Recebimentos',money(paid),'finance'],['Pedidos ativos',active.length,'orders'],['Mesas ocupadas',occupied+' / '+totalTables,'tables'],['Ticket médio',money(orders.filter(o=>o.paid>0).length?Math.round(paid/orders.filter(o=>o.paid>0).length):0),'reports']];
 return head('Visão geral','')+
 '<div class="overview-period">'+select('Período','period',[['7','Últimos 7 dias'],['30','Últimos 30 dias'],['90','Últimos 90 dias']],state.period).replace('<select name="period">','<select data-change="period">')+'</div>'+
 '<div class="metrics">'+metrics.map(([l,v,p],i)=>'<button class="metric metric-'+i+'" data-act="page" data-page="'+p+'"><span class="metric-top">'+l+'</span><strong>'+v+'</strong><span class="metric-rule"></span></button>').join('')+'</div>'+
 '<div class="dashboard-grid"><section class="panel chart-panel"><div class="panel-head"><h2>Recebimentos</h2>'+btn('Relatórios','go-reports','light small')+'</div>'+chart+'</section>'+
 '<section class="panel channel-panel"><div class="panel-head"><h2>Receita por canal</h2></div><div class="ring-wrap"><div class="ring" style="background:'+(sum?'conic-gradient('+stops.join(',')+')':'#e5dfed')+'"><div class="ring-inner">'+money(sum)+'</div></div><div class="legend">'+channels.map((c,i)=>values[i]||i<2?'<span><i class="dot" style="background:'+colors[i]+'"></i>'+c+' <b>'+(sum?Math.round(values[i]/sum*100):0)+'%</b></span>':'').join('')+'</div></div></section></div>'+
 '<div class="section-head"><h2>Operação agora</h2>'+btn('Ver pedidos','go-orders','light small')+'</div><div class="list-grid order-grid">'+active.slice(0,3).map(orderCard).join('')+'</div>'+
 '<div class="quick-actions">'+[['Novo pedido','new-order'],['Produção','go-kitchen'],['Página pública','go-public']].map(([n,a])=>btn(n,a,'light')).join('')+'</div>';
}
function orderCard(o){
 const items=itemsFor(o.id),label=o.table_id?(get('tables',o.table_id)?.name||o.table_id):o.channel;
 const p=get('products',items[0]?.product_id),src=productPhoto(p);
 return '<article class="data-card order-card-v3"><div class="card-line"><span class="card-kicker">Comanda · '+esc(o.id.slice(0,6))+'</span>'+badge(o.status)+'</div>'+
 '<div class="order-card-body">'+(src?'<img class="order-thumb" loading="lazy" src="'+src+'" alt="'+esc(p.name)+'">':'')+'<div><h3>'+esc(label)+'</h3><p>'+esc(items.map(x=>x.quantity+' × '+x.name).join(' · ')||o.channel)+'</p></div></div>'+
 (deliveryOrder(o)?'<div class="card-destination"><b>Destino</b><span>'+esc(orderDetails(o).address||'Endereço não informado')+'</span></div>':'')+
 '<div class="card-bottom"><strong>'+money(o.total)+'</strong>'+btn('Detalhes','order-detail','light small','data-id="'+esc(o.id)+'"')+'</div>'+ (deliveryActions(o)?'<div class="row-actions">'+deliveryActions(o)+'</div>':'')+'</article>';
}
function tables(){
 const active=state.data.orders.filter(o=>!['Concluído','Cancelado'].includes(o.status)),areas=[...new Set(rec('tables').map(t=>t.area))];
 const canCreate=['owner','manager'].includes(state.data.role);
 return head('Salão e mesas','',canCreate?btn('Nova mesa','new-record','primary','data-kind="tables"'):'')+
 areas.map(area=>'<section class="card-section"><div class="section-head"><h2>'+esc(area)+'</h2></div><div class="table-grid">'+rec('tables').filter(t=>t.area===area).map(t=>{
  const o=active.find(o=>o.table_id===t.id),occupied=!!o||t.status==='Ocupada';
  return '<article class="data-card table-card-v3 '+(occupied?'occupied':'')+'"><div class="card-line"><span class="table-number">'+esc(String(t.number||'').padStart(2,'0'))+'</span>'+badge(occupied?'Ocupada':'Livre')+'</div><h3>'+esc(t.name)+'</h3><p>'+esc(t.capacity||4)+' lugares</p>'+
 '<div class="card-bottom">'+btn(o?'Ver comanda':'Abrir pedido',o?'order-detail':'new-order','light small','data-id="'+esc(o?.id||t.id)+'"')+
 '<details class="card-menu"><summary>Opções</summary><div>'+btn('Detalhes','record-detail','quiet small','data-kind="tables" data-id="'+esc(t.id)+'"')+(!occupied?btn('Ocupar','table-open','quiet small','data-id="'+esc(t.id)+'"'):'')+(occupied&&!o?btn('Liberar','table-close','quiet small','data-id="'+esc(t.id)+'"'):'')+btn('QR Code','table-qr','quiet small','data-id="'+esc(t.id)+'"')+'</div></details></div></article>';
 }).join('')+'</div></section>').join('');
}
const kindLabels={products:'Produto',ingredients:'Ingrediente',purchases:'Compra',suppliers:'Fornecedor',reservations:'Reserva',customers:'Cliente',staff:'Funcionário',promotions:'Promoção',coupons:'Cupom',printers:'Impressora',settings:'Configuração',tables:'Mesa',expenses:'Despesa'};
const writable={owner:Object.keys(kindLabels),manager:['products','ingredients','tables','reservations','staff','promotions','coupons','purchases','printers'],stock:['ingredients','purchases','suppliers'],customer:['reservations'],platform:['settings']};
async function showAccounts(){
 const r=await api('/accounts');
 modal('Contas da equipe','<div class="list-grid">'+r.accounts.map(a=>utilityCard(accessRoles[a.role]||a.role,a.email,a.sector||'',a.active?'Ativa':'Desativada',a.active?btn('Desativar','account-disable','light small','data-id="'+esc(a.id)+'"'):'')).join('')+'</div><div class="row-actions">'+btn('Criar conta','account-new','primary')+'</div>',true);
}
function accountEditor(){
 modal('Criar conta da equipe',form('account-create',field('E-mail','email','email','','required')+field('Senha inicial','password','password','','required minlength="12" maxlength="128" autocomplete="new-password"')+
 select('Perfil','role',Object.entries(accessRoles).filter(([k])=>['manager','cashier','waiter','kitchen','dispatcher','courier','stock'].includes(k)),'waiter')+
 select('Setor da cozinha','sector',['Cozinha','Pizzaria','Fritadeira','Bar','Sobremesas'].map(x=>[x,x]),'Cozinha')+
 select('Entregador (para perfil Entregador)','courier',[['','Selecione'],...rec('couriers').map(x=>[x.id,x.name])]),'Criar conta'));
}
function recordsPage(){
 const k=state.page,arr=rec(k),can=(writable[state.data.role]||[]).includes(k);
 const cats=k==='products'?['Todos',...new Set(arr.map(r=>r.category).filter(Boolean))]:[];
 const filtered=arr.filter(r=>(!state.query||normalized(r.name).includes(normalized(state.query)))&&(!cats.length||state.filter==='Todos'||r.category===state.filter));
 return head(titles[k]||kindLabels[k]||k,'',(k==='staff'&&state.data.mode==='live'&&state.data.role==='owner'?btn('Gerenciar contas','accounts','light'):'')+(can?btn('Cadastrar '+(kindLabels[k]||'registro'),'new-record','primary','data-kind="'+k+'"'):'')) +
 '<div class="filter-bar"><input placeholder="Buscar '+esc((kindLabels[k]||'registro').toLowerCase())+'" aria-label="Pesquisar registros" data-search value="'+esc(state.query)+'"><span>'+filtered.length+' registros</span></div>'+
 (cats.length?'<div class="scrollline filter-chips">'+cats.map(c=>'<button class="chip '+(state.filter===c?'active':'')+'" data-act="filter-chip" data-value="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>':'')+
 '<div class="'+(k==='products'?'product-grid-v3':'list-grid')+'">'+filtered.slice(0,state.limit).map(r=>recordCard(k,r,can)).join('')+'</div>'+
 (filtered.length>state.limit?'<div class="load-more">'+btn('Mostrar mais','load-more','light')+'</div>':'')+(!filtered.length?'<div class="empty">Nenhum registro encontrado.</div>':'');
}

function recordMeta(k,r){
 if(k==='products')return '';
 if(k==='ingredients')return 'Mínimo '+(r.minimum??'—')+' '+(r.unit||'');
 if(k==='reservations')return [r.when?date(r.when):'',r.people?r.people+' pessoas':'',r.table?get('tables',r.table)?.name:''].filter(Boolean).join(' · ');
 if(k==='staff')return accessRoles[r.role]||r.role||'';
 if(k==='printers')return [r.sector,r.width?r.width+' mm':''].filter(Boolean).join(' · ');
 return r.sector||r.address||r.category||'';
}
function recordCard(k,r,can){
 const meta=recordMeta(k,r),product=k==='products',low=k==='ingredients'&&Number(r.quantity)<=Number(r.minimum);
 const status=r.active===false?'Inativo':low?'Estoque baixo':r.status||'';
 const value=r.price!==undefined?money(r.price):r.quantity!==undefined?esc(r.quantity)+' '+esc(r.unit||''):r.discount!==undefined?money(r.discount):'';
 return '<article class="'+(product?'product-card-v3':'data-card record-card-v3')+'">'+(product?photoMarkup(r):'')+
 '<div class="record-content">'+((product||status)?'<div class="card-line">'+(product?'<span class="card-kicker">'+esc(r.category||'Produto')+'</span>':'<span></span>')+(status?badge(status):'')+'</div>':'')+
 '<h3>'+esc(r.name)+'</h3>'+(meta?'<p>'+esc(meta)+'</p>':'')+
 (k==='ingredients'?'<div class="stock-bar"><i style="width:'+Math.min(100,Math.max(0,Number(r.quantity)/(Math.max(1,Number(r.minimum))*3)*100))+'%"></i></div>':'')+
 '<div class="card-bottom">'+(value?'<strong>'+value+'</strong>':'<span></span>')+'<div class="row-actions">'+btn('Detalhes','record-detail','light small','data-kind="'+k+'" data-id="'+esc(r.id)+'"')+(can?btn('Editar','edit-record','light small','data-kind="'+k+'" data-id="'+esc(r.id)+'"'):'')+'</div>'+'</div></div></article>';
}
function operations(){
 const p=state.page,d=state.data;
 if(p==='kitchen'){
  const all=d.items.filter(i=>!['Entregue','Cancelado'].includes(i.status)&&d.orders.some(o=>o.id===i.order_id&&!['Concluído','Cancelado'].includes(o.status)));
  return head('Produção da cozinha','',btn('Tela cheia','fullscreen','light'))+
  '<div class="kanban">'+['Recebido','Em preparo','Pronto'].map(st=>{
   const items=all.filter(i=>i.status===st||(st==='Em preparo'&&i.status==='Pausado'));
   return '<div class="lane"><h3>'+st+' · '+items.length+'</h3>'+items.map(i=>{
    const product=get('products',i.product_id),src=productPhoto(product);
    const act=(label,status,cls)=>btn(label,'item-status',cls+' small','data-id="'+esc(i.id)+'" data-status="'+status+'"');
    return '<article class="data-card kitchen-tile">'+(src?'<img class="order-photo" loading="lazy" src="'+src+'" alt="'+esc(i.name)+'">':'')+
    '<div class="kitchen-info"><h3>'+esc(i.quantity+' × '+i.name)+'</h3><p>'+esc(i.sector)+'</p>'+(itemOptions(i)?'<p>'+esc(itemOptions(i))+'</p>':'')+badge(i.status)+'</div><div class="row-actions">'+
    btn('Detalhes','item-detail','light small','data-id="'+esc(i.id)+'"')+(i.status==='Recebido'?act('Iniciar','Em preparo','primary'):i.status==='Em preparo'?act('Finalizar','Pronto','primary')+act('Pausar','Pausado','light'):i.status==='Pausado'?act('Retomar','Em preparo','light'):act('Entregar','Entregue','light'))+'</div></article>';
   }).join('')+(!items.length?'<p class="lane-empty">Sem itens nesta etapa</p>':'')+'</div>';
  }).join('')+'</div>';
 }
 let orders=d.orders;
 if(p==='delivery'||p==='courier')orders=orders.filter(deliveryOrder);
 if(p==='pos')return head('PDV e caixa','',btn('Nova venda','new-order'))+cashPanel()+
 '<div class="list-grid">'+orders.filter(o=>o.paid<o.total).slice(0,state.limit).map(orderCard).join('')+'</div>';
 const filtered=orders.filter(o=>(state.filter==='Todos'||o.status===state.filter)&&(!state.query||normalized([o.id,o.channel,o.table_id,...itemsFor(o.id).map(i=>i.name)].join(' ')).includes(normalized(state.query))));
 return head(titles[p]||'Pedidos','',p==='courier'?'':btn('Novo pedido','new-order')+(p==='delivery'&&['owner','manager'].includes(d.role)?btn('Simular marketplace','marketplace','light'):''))+
 '<div class="filter-bar"><input aria-label="Buscar pedido" placeholder="Buscar pedido" data-search value="'+esc(state.query)+'"><select data-change="filter" aria-label="Status">'+['Todos','Recebido','Em preparo','Pronto','Concluído'].map(s=>'<option '+(s===state.filter?'selected':'')+'>'+s+'</option>').join('')+'</select></div>'+
 '<div class="list-grid">'+filtered.slice(0,state.limit).map(orderCard).join('')+'</div>'+
 (filtered.length>state.limit?'<div class="load-more">'+btn('Mostrar mais','load-more','light')+'</div>':'')+(!filtered.length?'<div class="empty">Nenhum pedido encontrado.</div>':'');
}
function utilityCard(label,title,meta,status,action=''){
 return '<article class="data-card utility-card"><div class="card-line"><span class="card-kicker">'+esc(label)+'</span>'+(status?badge(status):'')+'</div><h3>'+esc(title)+'</h3>'+(meta?'<p>'+esc(meta)+'</p>':'')+(action?'<div class="card-bottom">'+action+'</div>':'')+'</article>';
}
function finance(){
 const d=state.data,paid=d.orders.reduce((s,o)=>s+o.paid,0),pending=d.orders.reduce((s,o)=>s+o.total-o.paid,0);
 return head(titles[state.page],'',btn('Exportar CSV','export','light')+(state.page==='finance'&&['owner','manager','cashier'].includes(d.role)?btn('Conferir caixa','reconcile','light'):''))+
 (state.page==='finance'&&['owner','manager'].includes(d.role)?'<section class="panel"><h2>Comissões</h2><div class="list-grid">'+rec('commissions').map(c=>utilityCard('Comissão',c.name,money(c.amount),c.status,c.status==='Pendente'?btn('Marcar paga','commission-paid','light small','data-id="'+esc(c.id)+'"'):'')).join('')+'</div></section>':'')+
 (state.page==='finance'?'<section class="panel"><h2>Conferências</h2><div class="list-grid">'+rec('reconciliations').map(c=>utilityCard('Conferência',c.name,'Diferença '+money(c.difference),'Registrada')).join('')+'</div></section>':'')+
 '<div class="metrics">'+[['Recebido',money(paid)],['A receber',money(pending)],['Pedidos',d.orders.length],['Pagamentos',d.payments.length]].map(([l,v],i)=>'<div class="metric metric-'+i+'"><span class="metric-top">'+l+'</span><strong>'+v+'</strong><span class="metric-rule"></span></div>').join('')+'</div>'+
 '<div class="section-head"><h2>Recebimentos recentes</h2></div><div class="list-grid">'+d.payments.slice(0,state.limit).map(p=>utilityCard('Pagamento',p.method,date(p.created_at),'Recebido','<strong>'+money(p.amount)+'</strong>'+btn('Detalhes','payment-detail','light small','data-id="'+esc(p.id)+'"'))).join('')+'</div>'+
 (d.payments.length>state.limit?'<div class="load-more">'+btn('Mostrar mais','load-more','light')+'</div>':'');
}
function platform(){
 return head('Administração da plataforma','',btn('Nova empresa','tenant-new'))+'<div class="list-grid">'+
 state.data.tenants.map(t=>utilityCard('Estabelecimento',t.name,'',t.active?'Ativo':'Suspenso',btn(t.active?'Suspender':'Ativar','tenant-toggle','light small','data-id="'+esc(t.id)+'"'))).join('')+'</div>';
}
function notifications(){
 const notices=rec('notifications').filter(n=>n.status!=='Atendida'),all=state.data.orders.filter(o=>!['Concluído','Cancelado'].includes(o.status));
 return head('Notificações','')+'<div class="list-grid">'+
 notices.map(n=>utilityCard(n.source||'Solicitação',n.name,n.created?date(n.created):'',n.status||'Pendente',
 ['owner','manager'].includes(state.data.role)?btn('Marcar como atendida','notification-read','light small','data-id="'+esc(n.id)+'"'):'')).join('')+
 all.slice(0,state.limit).map(o=>utilityCard(o.channel,'Pedido '+o.id.slice(0,6),date(o.created_at),o.status,btn('Ver pedido','order-detail','light small','data-id="'+esc(o.id)+'"'))).join('')+'</div>'+
 (!all.length&&!notices.length?'<div class="empty">Nenhuma notificação pendente.</div>':'')+(all.length>state.limit?'<div class="load-more">'+btn('Mostrar mais','load-more','light')+'</div>':'');
}
function assistant(){
 return head('Assistente Mesaí','')+agentPanel();
}
function publicPage(){
 const d=state.data,settings=rec('settings')[0]||{},all=rec('products').filter(p=>p.active);
 const cats=['Todos',...new Set(all.map(p=>p.category))],products=all.filter(p=>(state.filter==='Todos'||p.category===state.filter)&&(!state.query||p.name.toLowerCase().includes(state.query.toLowerCase())));
 const color=/^#[0-9a-f]{6}$/i.test(settings.brandColor||'')?settings.brandColor:'#4939bf';
 return '<div class="storefront" style="--brand:'+color+'"><div class="store-hero"><img src="./assets/'+(d.tenant.kind==='pizza'?'hero.webp':'burger-hero.webp')+'" alt="Ambiente e especialidades do estabelecimento"><div class="store-heading"><span class="status '+(settings.open!==false?'good':'warn')+'">'+(settings.open!==false?'Aberto':'Fechado')+'</span><h1>'+esc(settings.name||d.tenant.name)+'</h1><p>Conheça nosso cardápio e acompanhe seu pedido.</p><div class="actions">'+btn('Fazer pedido','new-order')+btn('Reservar mesa','reserve','light')+btn('Meus pedidos','go-orders','light')+btn('Assistente','agent-open','light')+(d.tableScope?btn('Solicitar conta','request-bill','light'):'')+'</div></div></div>'+
 '<div class="section-head"><div><span class="eyebrow">Cardápio</span><h2>Escolha seus favoritos</h2></div></div>'+
 '<div class="toolbar"><input placeholder="Buscar no cardápio" data-search value="'+esc(state.query)+'"></div><div class="scrollline" style="margin-bottom:16px">'+cats.map(c=>'<button class="chip '+(state.filter===c?'active':'')+'" data-act="filter-chip" data-value="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>'+
 '<div class="product-grid-v3">'+products.slice(0,state.limit).map(p=>'<article class="product-card-v3">'+photoMarkup(p)+'<div class="record-content"><span class="card-kicker">'+esc(p.category)+'</span><h3>'+esc(p.name)+'</h3><div class="card-bottom"><strong>'+money(p.price)+'</strong>'+btn('Adicionar','new-order','light small','data-id="'+p.id+'"')+'</div></div></article>').join('')+'</div>'+(products.length>state.limit?'<div class="load-more">'+btn('Mostrar mais','load-more','light')+'</div>':'')+
 '<section class="panel" style="margin-top:22px"><h2>Informações do estabelecimento</h2><p class="subtle" style="margin-top:10px">'+esc(settings.address||'Endereço não informado')+'</p><p class="subtle">'+esc(settings.hours||'Terça a domingo, 18h às 23h')+'</p><p class="subtle">'+esc(settings.phone||'')+'</p><p class="subtle">Entrega a partir de '+money(settings.deliveryFee||0)+'</p></section></div>';
}
function orderEditor(tableOrProduct=''){
 state.cart=[];
 const table=rec('tables').some(t=>t.id===tableOrProduct)?tableOrProduct:'';
 const product=rec('products').some(p=>p.id===tableOrProduct)?tableOrProduct:'';
 state.orderTable=state.data.tableScope||table;
 cartModal(product);
}
function cartModal(product=''){
 const products=rec('products').filter(p=>p.active),pizza=products.filter(p=>p.category==='Pizzas');
 const options=products.map(p=>[p.id,p.name+' · '+money(p.price)]);
 modal('Montar pedido','<div class="notice">Selecione os itens e confira o pedido antes de enviar.</div>'+
 '<form class="form" data-form="add-cart">'+select('Produto','product',options,product||products[0]?.id)+
 '<div class="form-row">'+field('Quantidade','quantity','number',1,'min="1" max="99" required')+
 select('Tamanho','size',[['0.75','Pequeno'],['1','Padrão'],['1.25','Grande'],['1.5','Família']],'1')+'</div>'+
 '<label class="checkline"><input type="checkbox" name="edge"> Borda recheada (+ R$ 10,00)</label>'+
 '<div id="pizza-preview"></div>'+(pizza.length?select('Segundo sabor (opcional, para pizza)','flavor',[['','Sabor único'],...pizza.map(p=>[p.id,p.name])])+select('Terceiro sabor (opcional)','flavor3',[['','Sem terceiro sabor'],...pizza.map(p=>[p.id,p.name])]):'')+
 field('Observações','note','text','','maxlength="300"')+'<button class="btn light">Adicionar ao pedido</button></form>'+
 '<div style="margin:18px 0"><h3>Itens selecionados</h3>'+(state.cart.length?state.cart.map((x,i)=>'<div class="order-item"><span>'+esc(x.quantity+' × '+x.name)+'<br><small class="muted">'+money(x.preview)+'</small></span>'+btn('Remover','remove-cart','quiet small','data-index="'+i+'"')+'</div>').join(''):'<p class="muted">Nenhum item adicionado.</p>')+'</div>'+
 (state.cart.length?form('submit-order',select('Canal','channel',state.data.tableScope?[['Salão','Mesa']]:state.data.role==='customer'?[['Online','Pedido online']]:[['Salão','Salão'],['Delivery','Delivery'],['Balcão','Balcão'],['Online','Online']],state.orderTable?'Salão':state.data.role==='customer'?'Online':'Balcão')+
 '<div data-order-fulfillment>'+select('Modalidade','fulfillment',[['Retirada','Retirada'],['Delivery','Delivery']])+'</div>'+
 select('Mesa (se aplicável)','table',[['','Sem mesa'],...rec('tables').map(t=>[t.id,t.name])],state.orderTable||'')+
 field('Nome do cliente','customer','text','','maxlength="100"')+
 (state.data.role==='customer'?'<label class="checkline"><input name="loyaltyOptIn" type="checkbox"> Criar cartão de fidelidade</label>'+field('Código de fidelidade existente (opcional)','loyaltyCode','text','','maxlength="100"'):'')+
 '<div data-online-payment>'+select('Preferência de pagamento','payment',[['','Na entrega ou retirada'],['Dinheiro','Dinheiro'],['Pix','Pix'],['Débito','Débito'],['Crédito','Crédito']],'')+
 field('Troco para (R$), se necessário','changeFor','number','','min="0" step="0.01"')+'</div>' +
 '<div data-delivery-address>'+field('Endereço completo para entrega','address','text','','maxlength="200" placeholder="Rua, número, bairro, complemento e referência"')+'<small class="field-hint">Informe o número e o bairro para orientar a entrega.</small></div>'+
 select('Cupom','coupon',[['','Sem cupom'],...rec('coupons').filter(c=>c.active).map(c=>[c.id,c.name])])+
 '<label class="checkline"><input type="checkbox" name="service"> Incluir taxa de serviço</label><b>Total dos itens '+money(state.cart.reduce((s,x)=>s+x.preview,0))+'</b>','Enviar pedido'):'')
 ,true);
 syncOrderFields();
}
function syncOrderFields(){
 const f=overlay.querySelector('[data-form="submit-order"]');if(!f)return;
 const channel=f.elements.channel?.value,mode=f.elements.fulfillment,box=f.querySelector('[data-order-fulfillment]'),addr=f.querySelector('[data-delivery-address]');
 if(!mode||!addr)return;
 if(channel==='Delivery')mode.value='Delivery';
 else if(channel==='Salão'||channel==='Balcão')mode.value='Retirada';
 box.hidden=channel!=='Online';
 const delivery=channel==='Delivery'||(channel==='Online'&&mode.value==='Delivery');
 addr.hidden=!delivery;const input=addr.querySelector('input');input.required=delivery;input.disabled=!delivery;
 const payment=f.querySelector('[data-online-payment]');if(payment){payment.hidden=channel!=='Online';for(const el of payment.querySelectorAll('input,select'))el.disabled=channel!=='Online'}
 const table=f.elements.table;if(table){table.closest('label').hidden=channel!=='Salão';table.disabled=channel!=='Salão'}
}
function addCart(f){
 const p=get('products',f.get('product')),qty=Number(f.get('quantity')),size=Number(f.get('size')),flavor=f.get('flavor'),edge=f.has('edge');
 if(!p||!qty)return;
 let flavors=[];let unit=p.price;
 if(p.category==='Pizzas'){const ids=[...new Set([p.id,flavor,f.get('flavor3')].filter(Boolean))];if(ids.length>1){flavors=ids;const pricing=rec('settings').find(x=>x.id==='main')?.pricing,prices=ids.map(id=>get('products',id)?.price||0);unit=pricing==='Maior sabor'?Math.max(...prices):pricing==='Preço fixo'?p.price:Math.round(prices.reduce((a,c)=>a+c,0)/prices.length)}}
 unit=Math.round(unit*size)+(edge&&p.category==='Pizzas'?1000:0);
 state.cart.push({product:p.id,name:p.name,quantity:qty,size,flavors,edge:edge&&p.category==='Pizzas',note:f.get('note'),preview:unit*qty});cartModal(p.id);
}
function orderDetails(o){
 try{return typeof o.details==='string'?JSON.parse(o.details):o.details||{}}catch{return {}}
}
function deliveryOrder(o){
 const d=orderDetails(o);
 return o.channel==='Delivery'||o.channel==='Marketplace'||(o.channel==='Online'&&d.fulfillment==='Delivery');
}
function detailRows(rows){
 return '<dl class="detail-rows">'+rows.filter(([,v])=>v!==undefined&&v!==null&&v!=='').map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';
}
function itemOptions(i){
 try{
  const o=typeof i.options==='string'?JSON.parse(i.options):i.options||{};
  const flavors=(o.flavors||[]).map(id=>get('products',id)?.name||id).join(' / ');
  const size=({0.75:'Pequeno',1:'Padrão',1.25:'Grande',1.5:'Família'})[o.size];
  return [flavors?'Sabores '+flavors:'',size||'',o.edge?'Borda recheada':''].filter(Boolean).join(' · ');
 }catch{return ''}
}
function itemNote(i){
 try{return (typeof i.options==='string'?JSON.parse(i.options):i.options||{}).note||''}catch{return ''}
}
function orderDestination(o){
 const d=orderDetails(o),courier=get('couriers',d.courier);
 return detailRows([['Cliente',d.customer||'Não informado'],['Modalidade',d.fulfillment||(deliveryOrder(o)?'Delivery':o.channel)],...(deliveryOrder(o)?[['Endereço de entrega',d.address||'Não informado neste pedido'],['Entregador',courier?.name||'Não atribuído']]:[]),['Canal externo',d.external]]);
}
function recordDetail(k,id){
 const r=get(k,id);if(!r)return;
 const labels={products:[['Categoria','category'],['Setor','sector'],['Tempo de preparo (min)','minutes'],['Descrição','description']],ingredients:[['Quantidade','quantity'],['Unidade','unit'],['Estoque mínimo','minimum']],purchases:[['Quantidade','quantity'],['Ingrediente','ingredient']],suppliers:[['Contato','contact'],['Telefone','phone'],['E-mail','email'],['Endereço','address']],reservations:[['Data e horário','when'],['Pessoas','people'],['Mesa','table'],['Contato','phone']],customers:[['Telefone','phone'],['E-mail','email'],['Endereço','address']],staff:[['Perfil','role'],['Telefone','phone'],['E-mail','email']],promotions:[['Descrição','description'],['Desconto','discount']],coupons:[['Desconto','discount']],printers:[['Setor','sector'],['Papel (mm)','width']],tables:[['Ambiente','area'],['Capacidade','capacity']],settings:[['Endereço','address']]};
 const rows=(labels[k]||[]).map(([label,key])=>{
  let v=r[key];
  if(key==='when'&&v)v=date(v);
  if(key==='table'&&v)v=get('tables',v)?.name||v;
  if(key==='ingredient'&&v)v=get('ingredients',v)?.name||v;
  if(key==='role'&&v)v=accessRoles[v]||v;
  if(key==='discount'&&v!==undefined)v=money(v);
  return [label,v];
 });
 if(r.status)rows.push(['Situação',r.status]);
 if(r.active!==undefined)rows.push(['Cadastro',r.active?'Ativo':'Inativo']);
 if(r.price!==undefined)rows.push(['Preço',money(r.price)]);
 if(r.cost!==undefined)rows.push(['Custo unitário',money(r.cost)]);
 if(r.amount!==undefined)rows.push(['Valor',money(r.amount)]);
 const recipe=k==='products'&&(r.recipe||[]).length?'<h3>Ficha técnica</h3>'+detailRows(r.recipe.map(x=>[get('ingredients',x.ingredient)?.name||x.ingredient,x.quantity+' '+(get('ingredients',x.ingredient)?.unit||'')])):'';
 modal(r.name||kindLabels[k],(k==='products'&&productPhoto(r)?'<img class="detail-product-photo" src="'+productPhoto(r)+'" alt="'+esc(r.name)+'">':'')+
 detailRows(rows.length?rows:[['Cadastro',r.name]])+recipe+(k==='products'&&(r.recipe||[]).length?detailRows([['Custo estimado da ficha',money(Math.round(recipeCost(r.recipe)))],['Margem bruta estimada',r.price?((r.price-recipeCost(r.recipe))/r.price*100).toFixed(1)+'%':'Sem preço']]):'')+
 (k==='ingredients'&&['owner','manager','stock'].includes(state.data.role)?'<div class="row-actions">'+btn('Registrar perda','waste-open','light','data-id="'+esc(id)+'"')+'</div>':'')+
 ((writable[state.data.role]||[]).includes(k)?'<div class="row-actions">'+btn('Editar cadastro','edit-record','primary','data-kind="'+esc(k)+'" data-id="'+esc(id)+'"')+'</div>':''));
}
function detail(orderId){
 const o=state.data.orders.find(x=>x.id===orderId);if(!o)return;
 const items=itemsFor(o.id),balance=o.total-o.paid,info=orderDetails(o);
 modal('Comanda '+o.id.slice(0,8),'<div class="notice">'+esc(o.channel)+' · '+esc(o.status)+' · '+date(o.created_at)+'</div>'+
 orderDestination(o)+
 '<h3 class="detail-heading">Itens do pedido</h3>'+
 items.map(i=>'<div class="order-item"><span>'+esc(i.quantity+' × '+i.name)+'<br><small class="muted">'+esc(i.sector)+' · '+esc(i.status)+(itemOptions(i)?' · '+esc(itemOptions(i)):'')+(itemNote(i)?' · '+esc(itemNote(i)):'')+'</small></span><b>'+money(i.unit*i.quantity)+'</b></div>').join('')+
 (info.fee||info.discount||info.service?detailRows([['Taxa de entrega',info.fee?money(info.fee):''],['Desconto',info.discount?money(info.discount):''],['Serviço',info.service?money(info.service):'']]):'')+
 '<div class="order-item"><b>Total</b><b>'+money(o.total)+'</b></div><div class="order-item"><span>Recebido</span><b>'+money(o.paid)+'</b></div><div class="order-item"><span>Saldo</span><b>'+money(balance)+'</b></div>'+
 (balance>0&&(['owner','manager','cashier'].includes(state.data.role)||(state.data.role==='courier'&&o.status==='Saiu para entrega'))?'<details class="payment-details"><summary>Registrar pagamento</summary>'+form('pay',field('Valor em reais','amount','number',(balance/100).toFixed(2),'min="0.01" step="0.01" max="'+balance/100+'" required')+
 select('Forma de pagamento','method',[['Pix','Pix'],['Dinheiro','Dinheiro'],['Crédito','Crédito'],['Débito','Débito'],['Vale','Vale']])+ '<input type="hidden" name="order" value="'+o.id+'">'+
 field('Dividir igualmente entre pessoas (opcional)','people','number','','min="1" max="100"')+
 field('Valor entregue em dinheiro (R$, opcional)','tendered','number','','min="0.01" step="0.01"'),'Registrar pagamento')+'</details>':'')+
 '<div class="row-actions" style="margin-top:15px">'+(deliveryOrder(o)&&['owner','manager','dispatcher'].includes(state.data.role)?btn('Editar endereço','delivery-address','light','data-id="'+esc(o.id)+'"'):'')+(state.data.role==='customer'?'':btn('Imprimir pré-conta','print-order','light','data-id="'+o.id+'"'))+
 (o.status==='Recebido'&&!o.paid&&['owner','manager','cashier'].includes(state.data.role)?btn('Cancelar pedido','cancel-order','light','data-id="'+o.id+'"'):'')+
 (state.data.role==='customer'?btn('Solicitar conta','request-bill','light','data-id="'+esc(o.id)+'"'):'')+
 (state.data.role==='customer'&&['Entregue','Concluído'].includes(o.status)&&!info.review?btn('Avaliar pedido','review-order','light','data-id="'+o.id+'"'):'')+(o.table_id&&['owner','manager','waiter'].includes(state.data.role)&&!['Concluído','Cancelado'].includes(o.status)?btn('Transferir mesa','transfer','light','data-id="'+o.id+'"'):'')+'</div>',true);
}
function recipeLine(ingredient='',quantity=0.1){
 return '<div class="recipe-line">'+select('Ingrediente','recipeIngredient',[['','Selecione'],...rec('ingredients').map(i=>[i.id,i.name])],ingredient)+field('Quantidade na unidade do estoque','recipeQuantity','number',quantity,'min="0.001" step="0.001" required')+btn('Remover','recipe-remove','quiet small')+'</div>';
}
function recipeCost(recipe=[]){return recipe.reduce((sum,r)=>sum+(Number(get('ingredients',r.ingredient)?.cost)||0)*Number(r.quantity||0),0)}
function editRecord(k,r={}){
 let body=field('Nome','name','text',r.name||'','required maxlength="150"');
 if(k==='products')body+=select('Categoria','category',[...new Set(['Pizzas','Pratos','Bebidas','Porções','Sobremesas','Combos','Complementos',...rec('products').map(p=>p.category)])].map(x=>[x,x]),r.category||'Pizzas')+
 '<div class="form-row">'+field('Preço em reais','price','number',((r.price||0)/100).toFixed(2),'min="0" step="0.01" required')+field('Tempo de preparo (min)','minutes','number',r.minutes||20,'min="1" required')+'</div>'+
 select('Setor','sector',['Pizzaria','Cozinha','Fritadeira','Bar','Sobremesas'].map(x=>[x,x]),r.sector||'Cozinha')+
 select('Foto','img',[['','Sem foto'],...Array.from({length:98},(_,i)=>[String(i),'Imagem '+(i+1)])],r.img??'')+
 field('Descrição','description','text',r.description||'')+
 '<section class="recipe-editor"><h3>Ficha técnica</h3><div data-recipe-lines>'+((r.recipe||[]).length?r.recipe.map(x=>recipeLine(x.ingredient,x.quantity)).join(''):recipeLine())+'</div>'+btn('Adicionar ingrediente','recipe-add','light small')+'</section>';
 if(k==='ingredients')body+='<div class="form-row">'+field('Quantidade atual','quantity','number',r.quantity??0,'min="0" step="0.01" required')+field('Estoque mínimo','minimum','number',r.minimum??5,'min="0" step="0.01"')+'</div>'+field('Unidade','unit','text',r.unit||'kg')+field('Custo unitário em reais','cost','number',((r.cost||0)/100).toFixed(2),'min="0" step="0.01"');
 if(k==='tables')body+=field('Ambiente','area','text',r.area||'Salão','required')+field('Capacidade','capacity','number',r.capacity||4,'min="1" required');
 if(k==='reservations')body+=field('Data e horário','when','datetime-local',r.when||'','required')+field('Pessoas','people','number',r.people||2,'min="1" max="30" required')+select('Mesa','table',[['','A definir'],...rec('tables').map(t=>[t.id,t.name])],r.table||'');
 if(k==='staff')body+=select('Perfil','role',Object.entries(state.data.roles),r.role||'waiter');
 if(k==='printers')body+=field('Setor','sector','text',r.sector||'Cozinha')+select('Conexão','status',[['Conectada','Conectada'],['Desconectada','Desconectada']],r.status||'Conectada')+select('Papel','width',[[58,'58 mm'],[80,'80 mm']],r.width||80);
 if(k==='coupons'||k==='promotions')body+=field('Desconto em reais','discount','number',((r.discount||0)/100).toFixed(2),'min="0" step="0.01"');
 if(k==='settings')body+=field('Endereço','address','text',r.address||'')+field('Taxa de entrega em reais','deliveryFee','number',((r.deliveryFee||0)/100).toFixed(2),'min="0" step="0.01"')+field('Taxa de serviço (%)','serviceRate','number',r.serviceRate||10,'min="0" max="100"');
 if(['suppliers','customers','staff'].includes(k))body+=field('Telefone','phone','tel',r.phone||'')+field('E-mail','email','email',r.email||'')+(k!=='staff'?field('Endereço','address','text',r.address||''):'');
 if(k==='suppliers')body+=field('Pessoa de contato','contact','text',r.contact||'');
 if(k==='reservations')body+=field('Telefone de contato','phone','tel',r.phone||'');
 if(k==='promotions')body+=field('Descrição','description','text',r.description||'');
 if(k==='purchases')body+=select('Ingrediente recebido','ingredient',[['','Selecione'],...rec('ingredients').map(i=>[i.id,i.name])],r.ingredient||'')+field('Quantidade recebida','quantity','number',r.quantity||1,'min="0.01" step="0.01" required');
 if(k==='expenses'||k==='purchases')body+=field('Valor em reais','amount','number',((r.amount||0)/100).toFixed(2),'min="0" step="0.01"');
 body+='<label class="checkline"><input type="checkbox" name="active" '+(r.active===false?'':'checked')+'> Ativo</label><input type="hidden" name="kind" value="'+k+'"><input type="hidden" name="id" value="'+esc(r.id||'')+'">';
 modal((r.id?'Editar ':'Cadastrar ')+(kindLabels[k]||'registro'),form('record',body,'Salvar registro')+(r.id&&k!=='settings'?'<div class="row-actions" style="margin-top:12px">'+btn('Excluir registro','delete-record','quiet small','data-kind="'+k+'" data-id="'+esc(r.id)+'"')+'</div>':''));
}
function readRecord(f){
 const k=f.get('kind'),old=get(k,f.get('id'))||{},d={...old};delete d.id;delete d.kind;
 for(const [key,v] of f.entries()){
  if(['kind','id','active','recipeQty','recipeIngredient','recipeQuantity'].includes(key))continue;
  if(['price','cost','discount','deliveryFee','amount'].includes(key))d[key]=Math.round(Number(v)*100);
  else if(['quantity','minimum','capacity','people','minutes','serviceRate','width'].includes(key))d[key]=Number(v);
  else if(key==='img')d.img=v===''?null:Number(v);
  else d[key]=v;
 }
 d.active=f.has('active');
 if(k==='products')d.recipe=f.getAll('recipeIngredient').map((ingredient,i)=>({ingredient,quantity:Number(f.getAll('recipeQuantity')[i])})).filter(x=>x.ingredient);
 return {kind:k,id:f.get('id')||undefined,data:d};
}
async function changeSession(role,tenant,sector){
 const r=await api('/switch',{role,tenant,sector});state.session={...state.session,...r};save();await refresh();state.page=defaultPage();state.query='';state.filter='Todos';state.menu=false;close();render();
}
async function reload(){await refresh();render()}
function navigate(page){if(!rolePages[state.data.role]?.includes(page)){toast('Acesso indisponível para este perfil.');return}state.page=page;state.limit=16;state.query='';state.filter='Todos';state.menu=false;close();render();window.scrollTo(0,0);if(page==='assistant')loadAgent().catch(e=>agentStatus(e.message))}
const agentState={token:'',messages:[],loaded:false,busy:false,autoRead:false};
let recognition=null;
function agentPanel(){
 const customer=state.data?.role==='customer';
 const hints=customer?['Quais pizzas custam até R$ 60?','Quais são as promoções?','Qual a taxa de entrega?','Acompanhar meu pedido']:['Resumo de hoje','Faturamento de hoje','Pedidos atrasados','Estoque baixo','Mais vendidos hoje','Vendas por canal'];
 const voice=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
 return '<section class="agent-panel panel" id="agent-chat"><div class="panel-head"><div><h2>Conversa em português</h2><p class="subtle">Respostas com dados deste estabelecimento.</p></div></div>'+
 '<div class="agent-hints">'+hints.map(q=>'<button class="chip" data-act="agent-suggest" data-value="'+esc(q)+'">'+esc(q)+'</button>').join('')+'</div>'+
 '<div class="agent-messages" id="agent-messages" role="log" aria-live="polite">'+agentMessages()+'</div>'+
 '<form class="agent-form" data-form="agent"><label class="field-label">Sua pergunta<input name="question" maxlength="500" minlength="2" required autocomplete="off" placeholder="Escreva sua pergunta"></label>'+
 '<div class="row-actions"><button class="btn primary" type="submit">Enviar</button>'+btn('Falar','agent-mic','light small',voice?'':'disabled title="Reconhecimento de voz indisponível neste navegador"')+
 btn('Limpar conversa','agent-clear','quiet small')+'</div></form>'+
 '<label class="checkline agent-read"><input type="checkbox" data-change="agent-read" '+(agentState.autoRead?'checked':'')+'> Ler respostas em voz alta</label>'+
 '<p class="field-hint">Voz em português. O microfone depende do navegador e da sua permissão. O navegador pode usar um serviço de reconhecimento de voz.</p>'+
 '<p id="agent-status" class="field-hint" role="status" aria-live="polite">'+(!voice?'Reconhecimento de voz indisponível neste navegador.':'')+'</p></section>';
}
function agentMessages(){
 if(!agentState.messages.length)return '<p class="subtle">Faça uma pergunta ou escolha uma consulta acima.</p>';
 return agentState.messages.map((m,i)=>'<article class="agent-exchange"><p class="agent-question">'+esc(m.question)+'</p><div class="agent-answer">'+esc(m.answer).replace(/\n/g,'<br>')+'</div>'+
 '<div class="row-actions">'+btn('Ouvir','agent-speak','light small','data-index="'+i+'"')+(m.actions||[]).map(a=>a.type==='product'?btn(a.label,'agent-product','light small','data-id="'+esc(a.id)+'" data-size="'+esc(a.size||1)+'"'):a.type==='cart'?btn(a.label,'agent-cart','light small'):a.type==='human'?btn(a.label,'agent-human','light small'):'').join('')+'</div></article>').join('');
}
function agentStatus(msg){const el=document.querySelector('#agent-status');if(el)el.textContent=msg}
function updateAgentMessages(){
 const el=document.querySelector('#agent-messages');if(el){el.innerHTML=agentMessages();el.scrollTop=el.scrollHeight}
}
async function loadAgent(){
 const token=state.session?.token;if(!token)return;
 if(agentState.token!==token){agentState.token=token;agentState.messages=[];agentState.loaded=false}
 if(agentState.loaded)return;
 const r=await api('/agent',{action:'history'});
 if(agentState.token!==token)return;
 agentState.messages=r.messages;agentState.loaded=true;updateAgentMessages();
}
async function agentAsk(question){
 const q=String(question||'').trim();if(q.length<2||agentState.busy)return;
 agentState.busy=true;agentStatus('Consultando os dados do estabelecimento…');
 const token=state.session?.token;
 try{
  await loadAgent();
  const r=await api('/agent',{action:'ask',question:q});
  if(state.session?.token!==token)return;
  agentState.messages.push(r);agentState.messages=agentState.messages.slice(-30);updateAgentMessages();
  const input=document.querySelector('#agent-chat [name=question]');if(input)input.value='';
  agentStatus('Resposta recebida.');if(agentState.autoRead)speakPortuguese(r.answer);
 }catch(err){agentStatus(err.message);toast(err.message)}finally{agentState.busy=false}
}
async function speakPortuguese(text){
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){toast('Leitura por voz indisponível neste navegador.');return}
 const synth=window.speechSynthesis;
 let voices=synth.getVoices();
 if(!voices.length){await new Promise(resolve=>{const done=()=>{synth.removeEventListener('voiceschanged',done);resolve()};synth.addEventListener('voiceschanged',done,{once:true});setTimeout(done,1200)});voices=synth.getVoices()}
 const voice=voices.find(v=>/^pt[-_]BR$/i.test(v.lang))||voices.find(v=>/^pt(?:[-_]|$)/i.test(v.lang));
 if(!voice){toast('Nenhuma voz em português está disponível neste dispositivo.');return}
 synth.cancel();const speech=new SpeechSynthesisUtterance(String(text));speech.lang=voice.lang;speech.voice=voice;
 speech.onerror=()=>agentStatus('Não foi possível reproduzir a voz em português.');synth.speak(speech);
}
function startAgentMic(){
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){agentStatus('Reconhecimento de voz indisponível neste navegador.');return}
 if(recognition){recognition.stop();recognition=null;return}
 const r=new Recognition();recognition=r;r.lang='pt-BR';r.interimResults=false;r.continuous=false;
 r.onstart=()=>agentStatus('Ouvindo em português…');
 r.onresult=e=>{const input=document.querySelector('#agent-chat [name=question]');if(input){input.value=e.results[0][0].transcript;input.focus()}agentStatus('Confira a transcrição e pressione Enviar.')};
 r.onerror=e=>agentStatus(e.error==='not-allowed'?'Permissão do microfone negada.':'Não foi possível reconhecer a fala. Tente novamente.');
 r.onend=()=>{if(recognition===r)recognition=null};
 try{r.start()}catch{recognition=null;agentStatus('Não foi possível iniciar o microfone.')}
}
function openCustomerAgent(){
 modal('Assistente Mesaí',agentPanel(),true);
 loadAgent().catch(e=>agentStatus(e.message));
}

function settingsPage(){
 const s=rec('settings').find(x=>x.id==='main')||{};
 return head('Configurações','Personalize a identidade e as regras do estabelecimento.',s.publicCode?btn('Copiar link do cardápio','copy-store','light','data-value="'+esc(s.publicCode)+'"'):'')+
 '<section class="panel"><div class="panel-head"><h2>Identidade e operação</h2></div>'+form('settings',
 field('Nome comercial','name','text',s.name||state.data.tenant.name,'required')+field('Endereço','address','text',s.address||'')+
 field('Telefone de contato','phone','text',s.phone||'')+field('Horários de funcionamento','hours','text',s.hours||'Terça a domingo, 18h às 23h')+
 '<div class="form-row">'+field('Cor principal','brandColor','color',/^#[0-9a-f]{6}$/i.test(s.brandColor||'')?s.brandColor:'#4939bf')+field('Taxa de entrega em reais','deliveryFee','number',((s.deliveryFee||0)/100).toFixed(2),'min="0" step="0.01"')+'</div>'+
 field('Taxa de serviço (%)','serviceRate','number',s.serviceRate??10,'min="0" max="100"')+
 field('Comissão do garçom (%)','commissionRate','number',s.commissionRate||0,'min="0" max="100" step="0.1"')+
 select('Preço de pizzas com mais de um sabor','pricing',[['Média proporcional','Média proporcional'],['Maior sabor','Maior sabor'],['Preço fixo','Preço fixo']],s.pricing||'Média proporcional')+
 '<label class="checkline"><input name="open" type="checkbox" '+(s.open!==false?'checked':'')+'> Estabelecimento aberto</label>','Salvar configurações')+'</section>';
}
function cashPanel(){
 const c=rec('cash').find(x=>x.id==='current')||{status:'Fechado',balance:0,entries:[]};
 return '<section class="panel" style="margin-bottom:18px"><div class="panel-head"><h2>Caixa do turno</h2>'+badge(c.status)+'</div><strong style="font-size:28px">'+money(c.balance)+'</strong><div class="row-actions" style="margin-top:12px">'+(c.status==='Aberto'?['Sangria','Suprimento','Despesa','close'].map(a=>btn(a==='close'?'Fechar caixa':a,'cash-action','light small','data-value="'+a+'"')).join(''):btn('Abrir caixa','cash-action','primary','data-value="open"'))+'</div></section>';
}
function deliveryActions(o){
 if(!deliveryOrder(o)||!['owner','manager','dispatcher','courier'].includes(state.data.role))return '';
 if(o.status==='Pronto'&&state.data.role!=='courier')return btn('Atribuir','delivery-assign','quiet small','data-id="'+o.id+'"')+btn('Sair para entrega','delivery-route','light small','data-id="'+o.id+'"');
 if(o.status==='Saiu para entrega')return btn('Confirmar entrega','delivery-done','primary small','data-id="'+o.id+'"');
 return '';
}
function printPage(){
 return head('Central de impressão','',btn('Configurar impressora','new-record','primary','data-kind="printers"'))+
 '<div class="section-head"><h2>Impressoras</h2></div><div class="list-grid">'+rec('printers').map(p=>utilityCard('Impressora',p.name,recordMeta('printers',p),p.status,btn('Editar','edit-record','light small','data-kind="printers" data-id="'+esc(p.id)+'"'))).join('')+'</div>'+
 '<div class="section-head" style="margin-top:16px"><h2>Fila de documentos</h2></div><div class="list-grid">'+state.data.jobs.slice(0,state.limit).map(j=>utilityCard('Documento',j.sector,j.copies+' processamento(s)',j.status,btn('Prévia','job-preview','light small','data-id="'+esc(j.id)+'"')+btn(j.copies?'Segunda via':'Processar','print-job','primary small','data-id="'+esc(j.id)+'"'))).join('')+'</div>'+
 (state.data.jobs.length>state.limit?'<div class="load-more">'+btn('Mostrar mais','load-more','light')+'</div>':'');
}

function printOrder(orderId){
 const o=state.data.orders.find(x=>x.id===orderId);if(!o)return;
 const w=window.open('','_blank','width=420,height=650');if(!w){toast('Permita a janela de impressão no navegador.');return}
 w.document.write('<!doctype html><html lang="pt-BR"><head><title>Comanda</title><style>body{font:16px Arial;max-width:300px;margin:20px auto}p{margin:8px 0}hr{border:0;border-top:1px dashed} @page{margin:6mm}</style></head><body><h2>'+esc(state.data.tenant.name)+'</h2><p>Pré-conta · '+esc(o.id.slice(0,8))+'</p><p>'+date(o.created_at)+'</p><hr>'+itemsFor(o.id).map(i=>'<p>'+esc(i.quantity+' × '+i.name)+' · '+money(i.quantity*i.unit)+'</p>').join('')+'<hr><b>Total '+money(o.total)+'</b><p>Documento não fiscal</p></body></html>');w.document.close();w.focus();w.print();
}
function exportCsv(){
 const rows=[['Pedido','Canal','Status','Total em centavos','Recebido em centavos','Data'],...state.data.orders.map(o=>[o.id,o.channel,o.status,o.total,o.paid,o.created_at])];
 const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='mesai-relatorio.csv';a.click();URL.revokeObjectURL(url);
}
async function submitOrder(f){
 const body={key:id(),loyaltyCode:f.get('loyaltyCode'),loyaltyOptIn:f.has('loyaltyOptIn'),payment:f.get('payment'),changeFor:Math.round(Number(f.get('changeFor')||0)*100),channel:f.get('channel'),fulfillment:f.get('channel')==='Delivery'?'Delivery':f.get('channel')==='Salão'?'Salão':f.get('fulfillment'),service:f.has('service'),table:f.get('table')||null,customer:f.get('customer'),address:f.get('address'),coupon:f.get('coupon'),items:state.cart.map(({product,quantity,size,flavors,edge,note})=>({product,quantity,size,flavors,edge,note}))};
 if(!navigator.onLine){
  if(state.data.role!=='waiter'){toast('Conecte-se para enviar este pedido.');return}
  const q=JSON.parse(localStorage.getItem('mesai-queue')||'[]');q.push({body,tenant:state.session.tenant,token:state.session.token});localStorage.setItem('mesai-queue',JSON.stringify(q));close();toast('Pedido pendente de sincronização.');return;
 }
 const result=await api('/orders',body);close();state.cart=[];await reload();
 if(result.loyaltyCode)modal('Cartão de fidelidade','<p>Guarde este código para seus próximos pedidos.</p><p class="notice" style="overflow-wrap:anywhere">'+esc(result.loyaltyCode)+'</p>'+btn('Fechar','close','primary'));
 else toast('Pedido enviado à produção.');
}
async function syncQueue(){
 if(!navigator.onLine)return;
 const q=JSON.parse(localStorage.getItem('mesai-queue')||'[]'),remaining=[];
 for(const e of q){try{
  let token=e.token;if(state.session?.tenant===e.tenant&&state.session.role==='waiter')token=state.session.token;
  const r=await fetch(API+'/orders',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(e.body)});
  if(!r.ok)remaining.push({...e,token})
 }catch{remaining.push(e)}}
 localStorage.setItem('mesai-queue',JSON.stringify(remaining));if(q.length)toast(remaining.length?'Há pedidos pendentes que precisam de revisão.':'Pedidos sincronizados.');
}
async function action(el){
 const a=el.dataset.act,k=el.dataset.kind,i=el.dataset.id,v=el.dataset.value;
 switch(a){
 case 'login':login();break;
 case 'install-pwa':await installPwa();break;
 case 'auth-mode':login(false,'owner',v);break;
 case 'signout':await signOut();break;
 case 'accounts':await showAccounts();break;
 case 'account-new':accountEditor();break;
 case 'account-disable':await api('/accounts',{action:'disable',id:i});await showAccounts();toast('Conta desativada.');break;
 case 'landing-feature':{
  featureIndex=Number(v);document.querySelector('#feature-detail').innerHTML=featureDetail();
  document.querySelectorAll('.feature-tabs [role=tab]').forEach(t=>{const active=Number(t.dataset.value)===featureIndex;t.classList.toggle('selected',active);t.setAttribute('aria-selected',String(active))});break
 }
 case 'tenant-new':modal('Cadastrar empresa',form('tenant-new',field('Nome do estabelecimento','name','text','','required'),'Criar empresa'));break;
 case 'tenant-toggle':await api('/operation',{type:'tenant',action:'toggle',id:i});await reload();break;
 case 'marketplace':{const key=id();state.marketKey=key;modal('Simulador de marketplace',form('marketplace',select('Produto','product',rec('products').filter(p=>p.active).map(p=>[p.id,p.name]))+select('Canal externo','external',[['iFood','iFood'],['99Food','99Food'],['Rappi','Rappi']])+field('Endereço de entrega','address','text','','required minlength="8" maxlength="200"')+ '<p class="muted">Reenvios desta simulação usam o mesmo identificador.</p>','Receber pedido simulado'));break}
 case 'cash-action':modal(v==='open'?'Abrir caixa':v==='close'?'Fechar caixa':v,form('cash',((v==='close')?'<p>Confirme o fechamento do turno.</p>':field('Valor em reais','amount','number','0.00','min="0" step="0.01" required'))+field('Observação','note')+'<input type="hidden" name="action" value="'+esc(v)+'">','Confirmar'));break;
 case 'table-qr':{const t=get('tables',i);if(!t?.qr){toast('Edite e salve a mesa para gerar o QR Code.');break}const u=new URL(location.href);u.hash='';u.search='';u.searchParams.set('qr',t.qr);const qr=window.qrcode(0,'M');qr.addData(u.href);qr.make();modal('QR Code · '+t.name,'<div style="display:grid;place-items:center;gap:12px">'+qr.createSvgTag({cellSize:5,margin:4,scalable:true})+'<p class="muted">Acesso ao cardápio desta mesa.</p></div>');break}
 case 'table-open':modal('Ocupar mesa',form('table-open',field('Pessoas','people','number',2,'min="1" max="20" required')+'<input type="hidden" name="id" value="'+esc(i)+'">','Confirmar'));break;
 case 'table-close':await api('/operation',{type:'table',action:'close',id:i});await reload();break;
 case 'delivery-address':{const o=state.data.orders.find(x=>x.id===i);if(!o)break;modal('Endereço de entrega',form('delivery-address',field('Endereço completo','address','text',orderDetails(o).address||'','required minlength="8" maxlength="200" placeholder="Rua, número, bairro e referência"')+'<input type="hidden" name="id" value="'+esc(i)+'">','Salvar endereço'));break}
 case 'delivery-assign':modal('Atribuir entregador',form('assign',select('Entregador','courier',rec('couriers').map(c=>[c.id,c.name]))+'<input type="hidden" name="id" value="'+esc(i)+'">','Atribuir'));break;
 case 'delivery-route':await api('/operation',{type:'delivery',action:'route',id:i});await reload();break;
 case 'delivery-done':await api('/operation',{type:'delivery',action:'delivered',id:i});await reload();break;
 case 'menu-public':login(true);break;
 case 'close':close();break;
 case 'home':close();if(state.session&&!state.data?.tableScope)sessionStorage.setItem('mesai-last-session',JSON.stringify(state.session));state.session=null;state.data=null;sessionStorage.removeItem('mesai-snapshot');save();landing();window.scrollTo(0,0);break;
 case 'menu-toggle':state.menu=!state.menu;render();break;
 case 'page':navigate(el.dataset.page);break;
 case 'go-reports':navigate('reports');break;
 case 'go-orders':navigate('orders');break;
 case 'go-kitchen':navigate('kitchen');break;
 case 'go-public':navigate('public');break;
 case 'filter-chip':state.filter=v;state.limit=16;render();break;
 case 'load-more':state.limit+=16;render();break;
 case 'new-order':orderEditor(i);break;
 case 'remove-cart':state.cart.splice(Number(el.dataset.index),1);cartModal();break;
 case 'order-detail':detail(i);break;
 case 'request-bill':await api('/operation',{type:'bill',id:i});toast('Solicitação de conta enviada.');break;
 case 'commission-paid':await api('/operation',{type:'commission-paid',id:i});await reload();toast('Comissão marcada como paga.');break;
 case 'reconcile':modal('Conferir recebimentos',form('reconcile',select('Forma de pagamento','method',['Dinheiro','Pix','Crédito','Débito','Vale','Marketplace'].map(x=>[x,x]))+
 field('Data','day','date',new Date().toLocaleDateString('sv-SE'),'required')+field('Valor conferido (R$)','counted','number','','min="0" step="0.01" required'),'Registrar conferência'));break;
 case 'cancel-order':modal('Cancelar pedido',form('cancel-order','<input type="hidden" name="id" value="'+esc(i)+'">'+field('Motivo','reason','text','','required maxlength="150"'),'Confirmar cancelamento'));break;
 case 'review-order':modal('Avaliar pedido',form('review-order','<input type="hidden" name="id" value="'+esc(i)+'">'+select('Nota','rating',[[5,'5 — Excelente'],[4,'4 — Muito bom'],[3,'3 — Regular'],[2,'2 — Ruim'],[1,'1 — Muito ruim']])+field('Comentário','comment','text','','maxlength="300"'),'Enviar avaliação'));break;
 case 'transfer':modal('Transferir comanda',form('transfer',select('Mesa de destino','table',rec('tables').map(t=>[t.id,t.name]))+'<input type="hidden" name="id" value="'+esc(i)+'">','Transferir'));break;
 case 'print-order':printOrder(i);break;
 case 'new-record':editRecord(k);break;
 case 'item-detail':{
  const item=state.data.items.find(x=>x.id===i);if(!item)break;
  const order=state.data.orders.find(o=>o.id===item.order_id);
  modal(item.name,detailRows([['Comanda',item.order_id.slice(0,8)],['Quantidade',item.quantity],['Setor',item.sector],['Etapa',item.status],['Montagem',itemOptions(item)],['Observações',itemNote(item)||'Sem observações'],['Recebido em',order?date(order.created_at):'']])+'<div class="row-actions">'+btn('Ver comanda','order-detail','light','data-id="'+esc(item.order_id)+'"')+'</div>');break
 }
 case 'payment-detail':{
  const payment=state.data.payments.find(x=>x.id===i);if(!payment)break;
  modal('Pagamento',detailRows([['Valor',money(payment.amount)],['Forma',payment.method],['Valor entregue',payment.tendered?money(payment.tendered):''],['Troco',payment.change_amount?money(payment.change_amount):''],['Data',date(payment.created_at)],['Comanda',payment.order_id.slice(0,8)]])+'<div class="row-actions">'+btn('Ver comanda','order-detail','light','data-id="'+esc(payment.order_id)+'"')+'</div>');break
 }
 case 'record-detail':recordDetail(k,i);break;
 case 'edit-record':editRecord(k,get(k,i)||{});break;
 case 'delete-record':
  modal('Confirmar exclusão','<p>Excluir este registro do estabelecimento?</p><div class="actions">'+btn('Cancelar','close','light')+btn('Confirmar exclusão','confirm-delete','primary','data-kind="'+esc(k)+'" data-id="'+esc(i)+'"')+'</div>');break;
 case 'confirm-delete':await api('/records',{kind:k,id:i},'DELETE');close();await reload();toast('Registro excluído.');break;
 case 'item-status':await api('/status',{item:i,status:el.dataset.status});await reload();toast('Produção atualizada.');break;
 case 'share':
  modal('Sessão de acesso','<p class="subtle">Use este código em outra aba ou dispositivo para acessar o mesmo ambiente com outro perfil. Compartilhe apenas com quem deve testar esta sessão.</p><div class="notice" style="margin-top:14px;overflow-wrap:anywhere">'+esc(state.session.workspaceKey||'Código indisponível nesta sessão')+'</div>'+btn('Copiar código','copy','primary')+'<p class="muted" style="margin-top:14px">Pedidos offline pendentes: '+JSON.parse(localStorage.getItem('mesai-queue')||'[]').length+'</p>'+btn('Sincronizar pendências','sync','light'));break;
 case 'copy-store':await navigator.clipboard.writeText(location.origin+'/?loja='+encodeURIComponent(v));toast('Link do cardápio copiado.');break;
 case 'copy':await navigator.clipboard.writeText(state.session.workspaceKey||'');toast('Código copiado.');break;
 case 'sync':await syncQueue();close();await reload();break;
 case 'switch-tenant':await changeSession(state.data.role,i);break;
 case 'fullscreen':if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();break;
 case 'reserve':editRecord('reservations');break;
 case 'waste-open':{const ing=get('ingredients',i);if(ing)modal('Registrar perda de '+ing.name,form('waste','<input type="hidden" name="ingredient" value="'+esc(i)+'">'+field('Quantidade em '+(ing.unit||'unidades'),'quantity','number','','min="0.001" step="0.001" required')+field('Motivo','reason','text','','maxlength="150" required'),'Registrar perda'));break}
 case 'recipe-add':el.closest('.recipe-editor').querySelector('[data-recipe-lines]').insertAdjacentHTML('beforeend',recipeLine());break;
 case 'recipe-remove':el.closest('.recipe-line').remove();break;
 case 'notification-read':{const n=get('notifications',i);if(!n)break;const data={...n,status:'Atendida'};delete data.id;delete data.kind;await api('/records',{kind:'notifications',id:i,data});await reload();toast('Solicitação atendida.');break}
 case 'agent-open':openCustomerAgent();break;
 case 'agent-suggest':await agentAsk(v);break;
 case 'agent-speak':await speakPortuguese(agentState.messages[Number(el.dataset.index)]?.answer||'');break;
 case 'agent-mic':startAgentMic();break;
 case 'agent-clear':modal('Limpar conversa','<p>Excluir o histórico deste assistente na sessão atual?</p><div class="row-actions">'+btn('Cancelar','close','light')+btn('Limpar','agent-clear-confirm','primary')+'</div>');break;
 case 'agent-clear-confirm':await api('/agent',{action:'clear'});agentState.messages=[];agentState.loaded=true;close();render();toast('Histórico removido.');break;
 case 'agent-human':modal('Solicitar atendimento','<p>Enviar uma solicitação à equipe deste estabelecimento?</p><div class="row-actions">'+btn('Cancelar','agent-return','light')+btn('Confirmar solicitação','agent-human-confirm','primary')+'</div>');break;
 case 'agent-return':openCustomerAgent();break;
 case 'agent-human-confirm':await api('/agent',{action:'handoff'});openCustomerAgent();toast('Solicitação enviada à equipe.');break;
 case 'agent-product':{const product=i,size=Number(el.dataset.size||1);orderEditor(product);const sel=overlay.querySelector('[data-form=add-cart] [name=size]');if(sel&&[...sel.options].some(o=>Number(o.value)===size))sel.value=String(size);break}
 case 'agent-cart':orderEditor();break;
 case 'export':exportCsv();break;
 case 'print-job':await api('/print',{id:i});await reload();toast('Impressão virtual processada.');break;
 case 'job-preview':{const j=state.data.jobs.find(x=>x.id===i);if(j)printOrder(j.order_id);break}
 default:break;
 }
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 if(el.disabled)return;
 try{el.disabled=true;await action(el)}catch(err){toast(err.message||'Falha na operação.')}finally{el.disabled=false}
});
document.addEventListener('change',async e=>{
 if(e.target.closest('[data-form="submit-order"]')&&['channel','fulfillment'].includes(e.target.name)){syncOrderFields();return}
 const el=e.target;
 if(el.matches('[data-form=auth] [name=role]')){const f=el.closest('form');f.elements.email.value=demoEmails[el.value];f.elements.password.value='MesaiDemo2026!';return}
 const k=el.dataset.change;if(!k)return;
 try{
  if(k==='agent-read'){agentState.autoRead=el.checked;return}
  if(k==='sector')await changeSession('kitchen',state.data.tenant.id,el.value);
  else if(k==='tenant')await changeSession(state.data.role,el.value);
  else if(k==='role')await changeSession(el.value,state.data.tenant.id);
  else if(k==='period'){state.period=Number(el.value);render()}
  else if(k==='filter'){state.filter=el.value;render()}
 }catch(err){toast(err.message);render()}
});
document.addEventListener('input',e=>{
 if(!e.target.matches('[data-search]'))return;
 const pos=e.target.selectionStart;state.query=e.target.value;state.limit=16;render();const input=document.querySelector('[data-search]');input?.focus();input?.setSelectionRange(pos,pos);
});
document.addEventListener('submit',async e=>{
 const f=e.target;if(!f.dataset.form)return;e.preventDefault();const data=new FormData(f),submit=f.querySelector('[type=submit],button:not([type=button])');
 try{
  if(submit)submit.disabled=true;
  if(f.dataset.form==='auth'){if(submit)submit.textContent='Conectando ao painel…';const status=f.querySelector('.access-status');if(status)status.textContent='Preparando seu ambiente. Isso pode levar alguns segundos.'}
  switch(f.dataset.form){
   case 'auth':await signIn(data,f.dataset.mode);break;
   case 'account-create':await api('/accounts',Object.fromEntries(data));await showAccounts();toast('Conta criada.');break;
   case 'add-cart':addCart(data);break;
   case 'submit-order':await submitOrder(data);break;
   case 'pay':{
    let amount=Math.round(Number(data.get('amount'))*100),people=Number(data.get('people'));if(people>1)amount=Math.floor(amount/people)+(amount%people?1:0);
    await api('/payments',{key:id(),order:data.get('order'),amount,method:data.get('method'),tendered:data.get('method')==='Dinheiro'&&data.get('tendered')?Math.round(Number(data.get('tendered'))*100):amount});close();await reload();toast('Pagamento registrado.');break;
   }
   case 'table-open':await api('/operation',{type:'table',action:'open',id:data.get('id'),people:Number(data.get('people'))});close();await reload();break;
   case 'settings':{const old=rec('settings').find(x=>x.id==='main')||{};const d={...old};delete d.id;delete d.kind;for(const [k,v] of data)d[k]=v;d.open=data.has('open');d.deliveryFee=Math.round(Number(data.get('deliveryFee'))*100);d.serviceRate=Number(data.get('serviceRate'));d.commissionRate=Number(data.get('commissionRate')||0);await api('/records',{kind:'settings',id:'main',data:d});await reload();toast('Configurações salvas.');break}
   case 'marketplace':await api('/orders',{key:state.marketKey,channel:'Marketplace',external:data.get('external'),address:data.get('address'),items:[{product:data.get('product'),quantity:1,size:1}]});close();await reload();toast('Pedido externo recebido.');break;
   case 'transfer':await api('/operation',{type:'transfer',id:data.get('id'),table:data.get('table')});close();await reload();break;
   case 'cash':await api('/operation',{type:'cash',action:data.get('action'),amount:Math.round(Number(data.get('amount')||0)*100),note:data.get('note')});close();await reload();break;
   case 'tenant-new':await api('/operation',{type:'tenant',action:'create',name:data.get('name')});close();await reload();break;
   case 'delivery-address':await api('/operation',{type:'delivery',action:'address',id:data.get('id'),address:data.get('address')});close();await reload();toast('Endereço atualizado.');break;
   case 'assign':await api('/operation',{type:'delivery',action:'assign',id:data.get('id'),courier:data.get('courier')});close();await reload();break;
   case 'record':await api('/records',readRecord(data));close();await reload();toast('Registro salvo.');break;
   case 'reconcile':await api('/operation',{type:'reconcile',method:data.get('method'),day:data.get('day'),counted:Math.round(Number(data.get('counted'))*100)});close();await reload();toast('Conferência registrada.');break;
   case 'cancel-order':await api('/operation',{type:'cancel-order',id:data.get('id'),reason:data.get('reason')});close();await reload();toast('Pedido cancelado.');break;
   case 'review-order':await api('/operation',{type:'review',id:data.get('id'),rating:Number(data.get('rating')),comment:data.get('comment')});close();await reload();toast('Avaliação registrada.');break;
   case 'waste':await api('/operation',{type:'waste',ingredient:data.get('ingredient'),quantity:Number(data.get('quantity')),reason:data.get('reason')});close();await reload();toast('Perda registrada.');break;
   case 'agent':await agentAsk(data.get('question'));break;
  }
 }catch(err){const status=f.querySelector('.access-status');if(status)status.textContent='Não foi possível entrar. '+(err.message||'Tente novamente.');toast(err.message||'Falha na operação.')}finally{if(submit){submit.disabled=false;if(f.dataset.form==='auth')submit.textContent=f.querySelector('[name=public]')?.value==='1'?'Abrir cardápio':'Entrar'}}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();if(state.menu){state.menu=false;render()}}});
window.addEventListener('online',()=>{state.online=true;syncQueue().catch(()=>{})});
window.addEventListener('offline',()=>{state.online=false;toast('Sem conexão. Pedidos do garçom podem ficar pendentes.')});
async function init(){
 landing();
 const store=new URL(location.href).searchParams.get('loja');
 if(store){try{state.session=await api('/store-join',{code:store});save();await refresh();state.page='public';render();history.replaceState(null,'',location.pathname);return}catch(e){toast(e.message)}}
 const qr=new URL(location.href).searchParams.get('qr');if(qr){try{state.session=await api('/public-join',{qr});save();await refresh();state.page='public';render();history.replaceState(null,'',location.pathname);return}catch(e){toast(e.message)}}
 if(state.session&&!navigator.onLine){try{const cached=JSON.parse(sessionStorage.getItem('mesai-snapshot')||localStorage.getItem('mesai-offline')||'null');if(cached?.token===state.session.token){state.data=cached.data;state.page=defaultPage();render();return}}catch{}}
 if(state.session){
  const token=state.session.token;
  try{const cached=JSON.parse(sessionStorage.getItem('mesai-snapshot')||localStorage.getItem('mesai-offline')||'null');
   if(cached?.token===token){state.data=cached.data;state.page=defaultPage();render()}
   const updated=await refresh();if(!updated||state.session?.token!==token)return;
   state.page=defaultPage();render();await syncQueue();
  }catch{if(state.session?.token===token){state.session=null;state.data=null;save();landing()}}
 }

}
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
init();

let revision=null;
setInterval(async()=>{if(!state.session||!navigator.onLine||state.modal||document.hidden)return;try{const r=await api('/revision');if(revision!==null&&r.revision!==revision){await refresh();render()}revision=r.revision}catch{}},25000);
