const SES='ana_session',KX='ana_productos',KO='ana_ov',KC='ana_cart';
const USERS={ana:{pass:'admin123',role:'admin',name:'Ana'},cliente:{pass:'cliente123',role:'cliente',name:'Cliente'}};
const J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch{return d}};
const S=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const getSes=()=>J(SES,null);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=n=>'USD $'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const CATIMG={Computadoras:'img/laptop.svg',Móviles:'img/phone.svg',Audio:'img/headphones.svg',Periféricos:'img/keyboard.svg',Wearables:'img/watch.svg'};
const imgDe=p=>p.imagen||CATIMG[p.categoria]||'img/laptop.svg';
const contar=()=>Object.values(J(KC,{})).reduce((a,b)=>a+b,0);
const badge=()=>{const e=document.getElementById('cartCount');if(e)e.textContent=contar()};
function toast(m){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t)}
  t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2200)}
/* ---- menú según sesión + carrito ---- */
(()=>{const ul=document.querySelector('nav ul'),s=getSes(),cur=location.pathname.split('/').pop()||'index.html';
  const add=h=>{const li=document.createElement('li');li.innerHTML=h;ul.appendChild(li);return li};
  add('<a class="cart" href="cart.html"'+(cur==='cart.html'?' aria-current="page"':'')+'>🛒 Carrito<span id="cartCount">0</span></a>');
  if(s){
    if(s.role==='admin')add('<a href="admin.html"'+(cur==='admin.html'?' aria-current="page"':'')+'>Panel admin</a>');
    add('<span class="user">👤 '+s.name+' · '+(s.role==='admin'?'Admin':'Cliente')+'</span>');
    add('<a href="#" id="logout">Salir</a>').querySelector('a').onclick=e=>{e.preventDefault();localStorage.removeItem(SES);location.href='index.html'};
  }else add('<a href="login.html"'+(cur==='login.html'?' aria-current="page"':'')+'>Iniciar sesión</a>');
  badge();
})();
/* ---- acceso: hay que iniciar sesión para pasar entre vistas ---- */
(()=>{if(getSes())return;
  const cur=location.pathname.split('/').pop()||'index.html';
  if(cur==='index.html'){location.replace('login.html');return}
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');
    if(h.startsWith('#')||h.split(/[?#]/)[0]==='login.html')return;
    e.preventDefault();location.href='login.html?need=login'},true);
})();
/* ---- datos: XML base + cambios del admin ---- */
const okr=r=>{if(!r.ok)throw 0;return r.text()};
async function fuentes(){
  try{const[x,s]=await Promise.all([fetch('datos.xml').then(okr),fetch('catalogo.xsl').then(okr)]);return{x,s}}
  catch{if(typeof EMBED!=='undefined')return{x:EMBED.xml,s:EMBED.xsl};throw 0}
}
const tx=(e,k)=>{const n=e.querySelector(k);return n?n.textContent.trim():''};
async function cargar(){
  const{x,s}=await fuentes(),d=new DOMParser().parseFromString(x,'application/xml'),ov=J(KO,{});
  const base=[...d.querySelectorAll('producto')].map(e=>({id:e.getAttribute('id'),nombre:tx(e,'nombre'),categoria:tx(e,'categoria'),descripcion:tx(e,'descripcion'),precio:tx(e,'precio'),stock:tx(e,'stock'),imagen:tx(e,'imagen')}));
  const lista=base.filter(p=>!(ov[p.id]&&ov[p.id].eliminado)).map(p=>({...p,...(ov[p.id]||{})})).concat(J(KX,[]));
  return{lista,xsl:s};
}
function toXml(lista){
  const doc=new DOMParser().parseFromString('<catalogo/>','application/xml'),r=doc.documentElement;
  lista.forEach(p=>{const e=doc.createElement('producto');e.setAttribute('id',p.id);
    const add=(k,v,m)=>{const c=doc.createElement(k);c.textContent=v;if(m)c.setAttribute('moneda','USD');e.appendChild(c)};
    add('nombre',p.nombre);add('categoria',p.categoria);add('descripcion',p.descripcion);add('precio',Number(p.precio).toFixed(2),1);add('stock',p.stock);
    add('imagen',imgDe(p));r.appendChild(e)});
  return doc;
}
function actualizar(id,campos){
  const ex=J(KX,[]),i=ex.findIndex(p=>p.id===id);
  if(i>=0){ex[i]={...ex[i],...campos};return S(KX,ex)}
  const ov=J(KO,{});ov[id]={...(ov[id]||{}),...campos};return S(KO,ov);
}
function eliminar(id){const ex=J(KX,[]);return ex.some(p=>p.id===id)?S(KX,ex.filter(p=>p.id!==id)):actualizar(id,{eliminado:true})}
function agregar(p){const c=J(KC,{}),q=(c[p.id]||0)+1;
  if(q>Number(p.stock)){toast('No hay más unidades disponibles');return false}
  c[p.id]=q;S(KC,c);badge();toast('✔ '+p.nombre+' agregado al carrito');return true}
/* ---- validación ---- */
function validar(form,msgs){
  const check=el=>{const e=document.getElementById('e-'+el.id);const v=el.checkValidity();el.classList.toggle('invalid',!v);e.textContent=v?'':msgs[el.id];return v};
  form.querySelectorAll('input:not([type=file]),select,textarea').forEach(el=>el.addEventListener('blur',()=>check(el)));
  return()=>[...form.querySelectorAll('input:not([type=file]),select,textarea')].map(check).every(Boolean);
}
/* ---- contacto ---- */
const f=document.getElementById('contactForm');
if(f){const val=validar(f,{nombre:'Escribe tu nombre (mínimo 3 letras).',email:'Ingresa un correo válido.',asunto:'Selecciona un asunto.',mensaje:'El mensaje debe tener al menos 10 caracteres.'});
  f.addEventListener('submit',ev=>{ev.preventDefault();if(val()){document.getElementById('ok').hidden=false;f.reset()}})}
/* ---- login ---- */
const lf=document.getElementById('loginForm');
if(lf){
  {const n=new URLSearchParams(location.search).get('need');if(n)document.getElementById('e-login').textContent=n==='admin'?'Debes iniciar sesión como administrador.':'Inicia sesión para continuar.'}
  lf.addEventListener('submit',ev=>{ev.preventDefault();const u=USERS[lf.usuario.value.trim().toLowerCase()];
    if(u&&u.pass===lf.clave.value){S(SES,{name:u.name,role:u.role});location.href=u.role==='admin'?'admin.html':'catalog.html'}
    else document.getElementById('e-login').textContent='Usuario o contraseña incorrectos.'});
}
/* ---- panel admin: agregar, editar, eliminar ---- */
const af=document.getElementById('adminForm');
if(af){
  const s=getSes();if(!s||s.role!=='admin')location.replace('login.html?need=admin');
  const val=validar(af,{'p-nombre':'Escribe el nombre (mínimo 3 letras).','p-categoria':'Elige o escribe una categoría.','p-descripcion':'Describe el producto (mínimo 10 caracteres).','p-precio':'Ingresa un precio mayor que 0.','p-stock':'Ingresa un stock entero (0 o más).'});
  let editId=null,imgData=null,ADM={};
  const prev=document.getElementById('preview'),pf=document.getElementById('p-foto'),body=document.getElementById('lista');
  const reset=()=>{af.reset();editId=null;imgData=null;prev.hidden=true;document.getElementById('formTitulo').textContent='Nuevo producto';document.getElementById('guardar').textContent='Agregar al catálogo';document.getElementById('cancelar').hidden=true;af.querySelectorAll('.invalid').forEach(x=>x.classList.remove('invalid'));af.querySelectorAll('.error').forEach(x=>x.textContent='')};
  const reducir=file=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.78))};im.onerror=rej;im.src=r.result};r.onerror=rej;r.readAsDataURL(file)});
  pf.onchange=()=>{const fl=pf.files[0];if(!fl)return;reducir(fl).then(d=>{imgData=d;prev.src=d;prev.hidden=false}).catch(()=>toast('No se pudo leer la imagen'))};
  async function lista(){const{lista:L}=await cargar();ADM=Object.fromEntries(L.map(p=>[p.id,p]));
    body.innerHTML=L.map(p=>'<tr><td><img class="mini" src="'+esc(imgDe(p))+'" alt="Foto de '+esc(p.nombre)+'"></td><td>'+p.id+'</td><th scope="row">'+esc(p.nombre)+'</th><td>'+esc(p.categoria)+'</td><td>'+money(p.precio)+'</td><td>'+p.stock+'</td><td class="acts"><button class="btn dark sm" data-ed="'+p.id+'">Editar</button><button class="btn danger" data-rm="'+p.id+'">Eliminar</button></td></tr>').join('')||'<tr><td colspan="7">No hay productos.</td></tr>'}
  body.addEventListener('click',e=>{
    const ed=e.target.dataset.ed,rm=e.target.dataset.rm;
    if(ed){const p=ADM[ed];editId=ed;imgData=p.imagen||null;
      af['p-nombre'].value=p.nombre;af['p-categoria'].value=p.categoria;af['p-descripcion'].value=p.descripcion;af['p-precio'].value=p.precio;af['p-stock'].value=p.stock;
      prev.src=imgDe(p);prev.hidden=false;document.getElementById('formTitulo').textContent='Editar producto '+ed;document.getElementById('guardar').textContent='Guardar cambios';document.getElementById('cancelar').hidden=false;af.scrollIntoView({behavior:'smooth'})}
    if(rm&&confirm('¿Eliminar "'+ADM[rm].nombre+'" del catálogo?')){eliminar(rm);if(editId===rm)reset();lista()}
  });
  document.getElementById('cancelar').onclick=reset;
  af.addEventListener('submit',ev=>{ev.preventDefault();if(!val())return;
    const d={nombre:af['p-nombre'].value.trim(),categoria:af['p-categoria'].value.trim(),descripcion:af['p-descripcion'].value.trim(),precio:af['p-precio'].value,stock:af['p-stock'].value,imagen:imgData||''};
    let ok;
    if(editId)ok=actualizar(editId,d);else{const a=J(KX,[]);a.push({id:'P'+String(Date.now()).slice(-6),...d});ok=S(KX,a)}
    if(!ok){toast('No hay espacio para guardar. Usa una foto más pequeña.');return}
    const m=document.getElementById('ok');m.textContent=editId?'¡Cambios guardados!':'¡Producto agregado!';m.hidden=false;setTimeout(()=>m.hidden=true,2500);reset();lista()});
  document.getElementById('restaurar').onclick=()=>{if(confirm('Se borrarán tus cambios y se restaurará el catálogo original. ¿Continuar?')){localStorage.removeItem(KX);localStorage.removeItem(KO);reset();lista()}};
  document.getElementById('exportar').onclick=async()=>{const{lista:L}=await cargar();
    const xml='<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(toXml(L).documentElement);
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([xml],{type:'application/xml'}));a.download='datos.xml';a.click()};
  lista();
}
/* ---- catálogo (XSLT) ---- */
const box=document.getElementById('catalogo');
if(box){
  let MAP={};
  const filtros=()=>{const q=document.getElementById('buscar').value.trim().toLowerCase(),act=document.querySelector('.chip.active').dataset.cat;let n=0;
    box.querySelectorAll('[data-cat]').forEach(el=>{const v=(act==='todas'||el.dataset.cat===act)&&el.dataset.name.toLowerCase().includes(q);el.classList.toggle('hidden',!v);if(v&&el.classList.contains('card'))n++});
    document.getElementById('empty').classList.toggle('hidden',n>0)};
  cargar().then(({lista,xsl})=>{
    MAP=Object.fromEntries(lista.map(p=>[p.id,p]));
    const proc=new XSLTProcessor();proc.importStylesheet(new DOMParser().parseFromString(xsl,'application/xml'));
    box.replaceChildren(proc.transformToFragment(toXml(lista),document));
    const cats=[...new Set(lista.map(p=>p.categoria))],chips=document.getElementById('chips');
    ['todas',...cats].forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.className='chip'+(i?'':' active');b.dataset.cat=c;b.textContent=c==='todas'?'Todas':c;
      b.onclick=()=>{chips.querySelectorAll('.chip').forEach(k=>k.classList.remove('active'));b.classList.add('active');filtros()};chips.appendChild(b)});
    document.getElementById('buscar').addEventListener('input',filtros);document.getElementById('toolbar').hidden=false;
    box.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b)return;const p=MAP[b.dataset.id];if(!getSes()){location.href='login.html?need=login';return}if(p&&agregar(p)&&b.dataset.act==='buy')location.href='cart.html'});
  }).catch(()=>{box.innerHTML='<div class="notice"><strong>No se pudo cargar el catálogo.</strong> Revisa que <code>datos.xml</code> y <code>catalogo.xsl</code> estén junto a <code>catalog.html</code>.</div>'});
}
/* ---- carrito ---- */
const cb=document.getElementById('cartBox');
if(cb){
  let M={};
  async function pintar(){
    const{lista}=await cargar();M=Object.fromEntries(lista.map(p=>[p.id,p]));
    const c=J(KC,{});Object.keys(c).forEach(id=>{if(!M[id])delete c[id]});S(KC,c);badge();
    const ids=Object.keys(c);
    if(!ids.length){cb.innerHTML='<div class="success"><h2 style="color:inherit">Tu carrito está vacío</h2><p><a href="catalog.html">Ir al catálogo</a></p></div>';return}
    let total=0;
    cb.innerHTML='<div class="cart-list">'+ids.map(id=>{const p=M[id],q=c[id],sub=p.precio*q;total+=sub;
      return '<article class="cart-item"><img src="'+esc(imgDe(p))+'" alt="'+esc(p.nombre)+'"><div><h3>'+esc(p.nombre)+'</h3><p>'+money(p.precio)+' c/u</p></div><div class="qty"><button data-d="-1" data-id="'+id+'" aria-label="Quitar una unidad">−</button><span>'+q+'</span><button data-d="1" data-id="'+id+'" aria-label="Agregar una unidad">+</button></div><strong>'+money(sub)+'</strong><button class="btn danger" data-del="'+id+'">Quitar</button></article>'}).join('')+
      '</div><div class="cart-total"><div><span>Total a pagar</span><br><strong>'+money(total)+'</strong></div><div><button class="btn dark" id="vaciar">Vaciar</button> <button class="btn" id="pagar">Confirmar compra</button></div></div>';
  }
  cb.addEventListener('click',e=>{const t=e.target,c=J(KC,{});
    if(t.dataset.d){const id=t.dataset.id,q=(c[id]||0)+Number(t.dataset.d);if(q<1)delete c[id];else if(q>Number(M[id].stock)){toast('No hay más unidades disponibles');return}else c[id]=q;S(KC,c);pintar()}
    else if(t.dataset.del){delete c[t.dataset.del];S(KC,c);pintar()}
    else if(t.id==='vaciar'){S(KC,{});pintar()}
    else if(t.id==='pagar'){let total=0;Object.keys(c).forEach(id=>{total+=M[id].precio*c[id];actualizar(id,{stock:String(Math.max(0,Number(M[id].stock)-c[id]))})});
      S(KC,{});badge();cb.innerHTML='<div class="success"><h2>¡Compra confirmada! ✔</h2><p>Pedido <strong>AT-'+String(Date.now()).slice(-6)+'</strong> por <strong>'+money(total)+'</strong>.</p><p>Gracias por comprar en Ana TechStore (compra simulada).</p><p><a class="btn" style="background:var(--primary);color:#fff" href="catalog.html">Seguir comprando</a></p></div>'}
  });
  pintar();
}
