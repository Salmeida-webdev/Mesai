export const roles = ['platform','owner','manager','cashier','waiter','kitchen','dispatcher','courier','stock','customer'];
export const names = {platform:'Administrador da plataforma',owner:'Proprietário',manager:'Gerente',cashier:'Caixa',waiter:'Garçom',kitchen:'Cozinha',dispatcher:'Expedição',courier:'Entregador',stock:'Estoque',customer:'Cliente'};
export function seed(kind) {
 const pizzas=['Margherita','Calabresa artesanal','Frango cremoso','Pepperoni','Portuguesa','Quatro queijos','Rúcula e tomate seco','Burrata','Siciliana','Napolitana','Alho e óleo','Palmito','Brócolis e bacon','Atum','Cogumelos','Lombo canadense','Tomate confitado','Parma','Abobrinha','Provolone','Gorgonzola','Frango barbecue','Carne seca','Tomate e manjericão','Três queijos','Milho e catupiry','Mediterrânea','Berinjela','Pesto','Cebola caramelizada','Presunto e queijo','Chocolate','Banana e canela','Romeu e Julieta','Doce de leite'];
 const foods=['Hambúrguer da casa','Batata rústica','Limonada com hortelã','Brownie com sorvete','Salada de frango','Pizza pepperoni','Cheeseburger','Suco de laranja','Água mineral','Refrigerante'];
 const products=[];
 const add=(name,category,sector,price,img)=>products.push({id:'p'+(products.length+1),name,category,sector,price,img,active:true,minutes:sector==='Bar'?5:20,recipe:category==='Pizzas'?[{ingredient:'i1',quantity:0.25},{ingredient:'i2',quantity:0.18},{ingredient:'i3',quantity:0.12}]:[{ingredient:sector==='Bar'?'i3':'i7',quantity:0.2}],description:'Preparado na casa com ingredientes selecionados.'});
 if(kind==='pizza') pizzas.forEach((n,i)=>add(n,'Pizzas','Pizzaria',6000+i*100,({0:0,1:1,2:2,3:6,4:9,5:10,6:11})[i]??null));
 else ['Hambúrguer da casa','Salada de frango','Batata rústica',...Array.from({length:47},(_,i)=>['Burger clássico','Sanduíche artesanal','Prato executivo','Salada especial','Porção da casa'][i%5]+' '+(Math.floor(i/5)+1))].forEach((n,i)=>add(n,i===1?'Saladas':i===2?'Porções':'Pratos','Cozinha',3000+(i%12)*250,({0:3,1:8,2:4,3:13,4:14,5:15})[i]??null));
 const extra=kind==='pizza'?65:10;
 for(let i=0;i<extra;i++) add(i===0?'Batata rústica':i===1?'Limonada com hortelã':i===2?'Brownie com sorvete':i===3?'Hambúrguer da casa':foods[i%foods.length]+' '+(Math.floor(i/foods.length)+1),i===0?'Porções':i===1?'Bebidas':i===2?'Sobremesas':'Complementos',i===1?'Bar':i===0?'Fritadeira':'Cozinha',700+(i%18)*150,(kind==='pizza'?{0:4,1:5,2:7,3:3,4:12,5:16,6:17}:{0:17,1:5,2:7})[i]??null);
 const records=[];
 const put=(kind,id,data)=>records.push({kind,id,data});
 products.forEach(p=>put('products',p.id,p));
 const ingredients=['Farinha de trigo','Muçarela','Tomate','Manjericão','Calabresa','Frango','Carne bovina','Batata','Cebola','Azeite','Sal','Fermento'];
 for(let i=0;i<(kind==='pizza'?80:70);i++) put('ingredients','i'+(i+1),{name:ingredients[i%ingredients.length]+(i>=12?' · lote '+(Math.floor(i/12)+1):''),quantity:12+i%30,unit:'kg',minimum:5,cost:800+i*35});
 for(let i=1;i<=(kind==='pizza'?25:18);i++) put('tables','t'+i,{name:'Mesa '+String(i).padStart(2,'0'),number:i,area:['Salão','Varanda','Reservado'][i%3],capacity:4,status:'Livre'});
 for(let i=0;i<(kind==='pizza'?300:200);i++) put('customers','c'+i,{name:['Mariana','Rafael','Camila','Pedro','Ana','Lucas','Juliana','Bruno'][i%8]+' '+['Silva','Costa','Almeida','Santos','Oliveira'][Math.floor(i/8)%5]+' '+(Math.floor(i/40)+1)});
 for(let i=0;i<(kind==='pizza'?15:10);i++) put('suppliers','s'+i,{name:['Distribuidora','Alimentos','Atacado'][i%3]+' '+['Central','Boa Serra','Vale','Norte','Sul'][Math.floor(i/3)%5],active:true});
 ['Pizzaria','Cozinha','Fritadeira','Bar','Expedição'].forEach((n,i)=>put('sectors','sec'+i,{name:n}));
 ['Ana','Bruno','Carla','Diego'].forEach((n,i)=>put('couriers','d'+i,{name:n+' Entregas',status:i===0?'Em rota':'Disponível'}));
 roles.forEach((role,i)=>put('staff','u'+i,{name:names[role],role,active:true}));
 put('settings','main',{name:kind==='pizza'?'Forno Alto Pizzaria':'Pátio Burger',address:'Rua das Flores, 120',deliveryFee:800,serviceRate:10,open:true});
 put('printers','pr1',{name:'Cozinha térmica',sector:'Cozinha',status:'Conectada',width:80});
 put('coupons','cp1',{name:'MESA10',discount:1000,active:true});
 return records;
}
