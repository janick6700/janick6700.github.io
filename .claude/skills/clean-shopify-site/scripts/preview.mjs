// Rendert het echte thema met een nagemaakte winkel tot één voorbeeldpagina.
import fs from 'node:fs'; import path from 'node:path'; import {Liquid,Tokenizer} from 'liquidjs';
// Gebruik: node preview.mjs <themamap> <uitvoermap>. Vereist: npm i liquidjs
const [T,OUT]=process.argv.slice(2).map(p=>path.resolve(p));
const loc=JSON.parse(fs.readFileSync(T+'/locales/nl.default.json'));
const e=new Liquid({root:[T+'/snippets'],partials:[T+'/snippets'],extname:'.liquid',jsTruthy:false});
const missing=new Set();
e.registerFilter('t',(k,...a)=>{const o=Object.fromEntries(a);let v=k.split('.').reduce((x,y)=>x?.[y],loc);if(v&&typeof v=='object')v=o.count===1?v.one:v.other;if(v==null){missing.add(k);return k}return v.replace(/{{\s*(\w+)\s*}}/g,(_,n)=>o[n]??'')});
e.registerFilter('asset_url',n=>{if(!fs.existsSync(T+'/assets/'+n))missing.add('asset '+n);return 'assets/'+n});
e.registerFilter('image_url',i=>i?.src??i); 
e.registerFilter('image_tag',(s,...a)=>{const o=Object.fromEntries(a);return `<img src="${s}" alt="${o.alt??'The Golden Set'}" loading="${o.loading||'lazy'}" width="1000" height="1000" class="${o.class||''}">`});
e.registerFilter('json',v=>JSON.stringify(v??null));e.registerFilter('media_tag',()=>'');e.registerFilter('stylesheet_tag',u=>`<link rel="stylesheet" href="${u}">`);
e.registerFilter('money',c=>'€'+(c/100).toFixed(2).replace('.',','));
e.registerFilter('structured_data',()=>'{}');e.registerFilter('default_errors',()=>'');e.registerFilter('payment_button',()=>'');e.registerFilter('payment_type_svg_tag',()=>'');
const block=(name,open,close)=>e.registerTag(name,{parse(t,r){this.args=t.args;this.tpl=[];const s=this.liquid.parser.parseStream(r);s.on('tag:end'+name,()=>s.stop()).on('template',x=>this.tpl.push(x)).on('end',()=>{throw Error(name)});s.start()},*render(c,em){em.write(open(this.args));yield this.liquid.renderer.renderTemplates(this.tpl,c,em);em.write(close)}});
block('form',a=>`<form method="post" action="#"${/id: '([^']+)'/.test(a)?` id="${RegExp.$1}"`:''}>`,'</form>');
block('paginate',()=>'','');
e.registerTag('schema',{parse(t,r){while(r.length){const x=r.shift();if(x.name==='endschema')return}},render(){return ''}});
const schema=n=>JSON.parse(fs.readFileSync(`${T}/sections/${n}.liquid`,'utf8').match(/{% schema %}([\s\S]*?){% endschema %}/)[1]);
const img=s=>({src:'assets/'+s});
const mk=(id,title,url,price,imgs,vs)=>{const variants=vs.map((o,i)=>({id:id*10+i,title:o,options:[o],available:true,featured_media:{id:null},price,compare_at_price:null}));
 return {id,title,url,price,price_min:price,price_varies:false,featured_image:img(imgs[0]),media:imgs.map((s,i)=>({id:id*100+i,media_type:'image',...img(s)})),variants,selected_or_first_available_variant:variants[0],has_only_default_variant:vs.length<2,options_with_values:[{name:'Maat',position:1,selected_value:vs[0],values:vs}],description:''}};
const set=mk(1,'The Golden Set','#product',3495,['foto-set.jpg','foto-hero.jpg','foto-satijn.jpg','foto-avond.jpg','foto-ochtend.jpg'],['Regular','Long & Thick']);
const duo=mk(2,'The Golden Duo','#collectie',5495,['foto-duo.jpg'],['Eén']);
const menu={links:[{title:'The Golden Set',url:'#product'},{title:'Alle producten',url:'#collectie'},{title:'Zo werkt het',url:'#zo-werkt-het'}]};
const g=cart=>({shop:{name:'Soleine',enabled_payment_types:[]},request:{locale:{iso_code:'nl'}},routes:{root_url:'#home',cart_url:'#mand',search_url:'#collectie',all_products_collection_url:'#collectie'},settings:{instagram:'',tiktok:''},product:set,cart,collection:{handle:'all',products:[set,duo]},paginate:{pages:1}});
const vol={item_count:1,total_price:3495,items:[{url:'#product',image:img('foto-set.jpg'),product:set,variant:set.variants[0],quantity:1,final_line_price:3495,url_to_remove:'#leeg'}]};
async function sec(id,s,ctx,extra={}){const sc=schema(s.type);const d=Object.fromEntries((sc.settings||[]).filter(x=>x.id).map(x=>[x.id,x.default]));const st={...d,...s.settings,...extra};if(sc.settings?.some(x=>x.id==='menu'))st.menu=menu;if(st.link)st.link='#product';
 const blocks=(s.block_order||[]).map(b=>({id:b,...s.blocks[b],shopify_attributes:''}));
 return `<div id="shopify-section-${id}">${await e.parseAndRender(fs.readFileSync(`${T}/sections/${s.type}.liquid`,'utf8'),{...ctx,section:{id,settings:st,blocks}})}</div>`}
async function tpl(n,ctx){const j=JSON.parse(fs.readFileSync(`${T}/templates/${n}.json`));let h='';for(const k of j.order){const ex=k==='set'?{product:set}:k==='duo'?{product:duo}:{};h+=await sec(n+'-'+k,j.sections[k],ctx,ex)}return h}
const c=g({item_count:0});
const v={home:await tpl('index',c),product:(await tpl('product',c)).replace('id="zo-werkt-het"',''),collectie:await tpl('collection',c),mand:await tpl('cart',g(vol)),leeg:await tpl('cart',c)};
for(const n of ['404','password','page','search','list-collections'])await tpl(n,{...c,page:{},search:{},collections:[]});
const cs=JSON.parse(fs.readFileSync(T+'/config/settings_schema.json'))[1].settings.map(s=>s.default);
const names=['wit','linnen','zand','klei','bruin','espresso'];
const head=await sec('header',{type:'header',settings:{}},c), foot=await sec('footer',{type:'footer',settings:{text:'Krullen zonder hitte, terwijl je slaapt.'}},c);
const html=`<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><title>Soleine webshop</title>
<meta name="claude:search" content="Voorbeeld van een webshop voor Soleine, een satijnen krulband voor krullen zonder hitte. Je klikt door de startpagina, productpagina, productlijst en winkelmand. Wit, beige en bruin, met een scrollmoment van avond naar ochtend.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>@font-face{font-family:"Tenor Sans";src:url("assets/tenor-sans.woff2") format("woff2");font-display:swap}@font-face{font-family:"Instrument Sans";src:url("assets/instrument-sans.woff2") format("woff2");font-weight:400 700;font-display:swap}
:root{color-scheme:light;${names.map((n,i)=>`--${n}:${cs[i]}`).join(';')}}[data-view][hidden]{display:none}.proef{margin:0;padding:.5rem 1rem;background:var(--espresso);color:var(--wit);font-size:.875rem;text-align:center}</style>
<link rel="stylesheet" href="assets/theme.css"></head><body>
<p class="proef">Voorbeeld met AI-foto's. Bestellen werkt pas in Shopify.</p>
${head}<main id="main" tabindex="-1">${Object.entries(v).map(([k,h])=>`<div data-view="${k}"${k==='home'?'':' hidden'}>${h}</div>`).join('\n')}</main>${foot}
<script src="assets/theme.js"></script><script src="preview.js"></script></body></html>`;
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT+'/assets',{recursive:true});
for(const f of fs.readdirSync(T+'/assets'))fs.copyFileSync(T+'/assets/'+f,OUT+'/assets/'+f);
fs.writeFileSync(OUT+'/index.html',html);
fs.writeFileSync(OUT+'/preview.js',`// Alleen voor dit voorbeeld: wisselt tussen de pagina's en speelt de winkelmand na.
{
  const views = [...document.querySelectorAll('[data-view]')], teller = document.querySelector('.teller');
  const euro = (n) => '€' + n.toFixed(2).replace('.', ',');
  const toon = (naam, scroll = true) => {
    views.forEach((v) => { v.hidden = v.dataset.view !== naam; });
    if (scroll) scrollTo({ top: 0, behavior: 'instant' });
    dispatchEvent(new Event('resize'));
  };
  const tel = (n) => { teller.textContent = n; teller.hidden = !n; };
  let inMand = 0;
  const mand = document.querySelector('[data-view=mand]'), aantal = mand.querySelector('input');
  const reken = () => {
    inMand = Math.max(0, parseInt(aantal.value, 10) || 0); tel(inMand);
    mand.querySelector('.regel > span').textContent = mand.querySelector('.groot span:last-child').textContent = euro(inMand * 34.95);
    if (!inMand) toon('leeg');
  };
  aantal.addEventListener('change', reken);
  addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('skip')) return;
    e.preventDefault();
    const doel = a.getAttribute('href').slice(1);
    if (doel === 'zo-werkt-het') { toon('home', false); document.getElementById(doel).scrollIntoView(); }
    else if (doel === 'leeg') { aantal.value = 0; reken(); }
    else toon(doel === 'mand' && !inMand ? 'leeg' : doel);
  });
  addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.matches('#koop-formulier')) {
      const maat = e.target.querySelector('fieldset input:checked').value;
      mand.querySelector('.regel p').textContent = maat;
      aantal.value = inMand + (parseInt(e.target.quantity.value, 10) || 1); reken(); toon('mand');
    } else if (e.submitter?.name === 'checkout') e.submitter.textContent = 'Afrekenen werkt in Shopify';
    else reken();
  });
}
`);
console.log('missing',[...missing]);
