(() => {
'use strict';
const {cards, periods} = window.PRICE_DATA;
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize = s => String(s).normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const fmt = n => { if(n===0)return '0円'; if(n===null||n===undefined)return '未確認'; if(n==='no')return '不可'; const a=Math.floor(n/10000),b=n%10000;return (a?a.toLocaleString('ja-JP')+'億':'')+(b?b.toLocaleString('ja-JP')+'万':'')+'円'; };
const tiers=[{from:1,to:16,m:1},{from:17,to:36,m:2},{from:37,to:56,m:4},{from:57,to:76,m:8},{from:77,to:100,m:16}];
const fiscal=(y,m)=>(y-1)*12+(m+8)%12;
const dateLabel=t=>Math.floor(t/12)+1+'年'+((t%12+3)%12+1)+'月';
const year=()=>Math.max(1,Math.min(100,Math.trunc(Number($('priceYear').value)||1)));
const region=()=>$('priceRegion').value;
const selectedPeriods=(from,to,card)=>periods.filter(p=>p.from<=to&&p.to>=from&&(region()==='両方'||region()===p.region)&&Object.hasOwn(p.stock,card.name));
const moneyRange=(values,m)=>values.length?[...new Set(values)].sort((a,b)=>a-b).map(v=>fmt(v*m)).join(' / '):'不可';
const sellAmount=(c,y,m)=>c.sell==='diamond'?y*100000:typeof c.sell==='number'?c.sell*m:c.sell;
const sell=(c,y,m)=>fmt(sellAmount(c,y,m));
const shopNames=(p,region)=>[...new Set(p.filter(x=>x.region===region).flatMap(x=>x.stations))];
const currentShops=(p)=>['東日本','西日本'].filter(r=>region()==='両方'||r===region()).map(r=>{const names=shopNames(p,r);return '<div class="shop-line">'+(region()==='両方'?'<span class="shop-region">'+r+'</span>':'')+'<span class="'+(!names.length?'price-unavailable':'')+'">'+(names.length?names.map(esc).join('、'):'なし')+'</span></div>'}).join('');
const currentBuy=(c,p,m)=>moneyRange(p.map(a=>a.stock[c.name]),m);
let visible=20, expandedId=null;
const saleBasket=new Map();
const saleMax=999;
function renderSale(){
 const y=year(),m=tiers.find(t=>y>=t.from&&y<=t.to).m;
 let sum=0,count=0;
 $('saleItems').innerHTML=[...saleBasket.entries()].map(([id,n])=>{
  const c=cards[id],amount=sellAmount(c,y,m);
  if(typeof amount!=='number')return '';
  sum+=amount*n;count+=n;
  return '<tr><th scope="row">'+esc(c.name)+'</th><td class="price-value">'+fmt(amount)+'</td><td><div class="sale-qty"><button type="button" class="secondary" data-sale-action="minus" data-sale-id="'+id+'" aria-label="'+esc(c.name)+'を1枚減らす">−</button><span class="price-value">'+n+'枚</span><button type="button" class="secondary" data-sale-action="plus" data-sale-id="'+id+'" aria-label="'+esc(c.name)+'を1枚増やす" '+(n>=saleMax?'disabled':'')+'>＋</button></div></td><td class="price-value">'+fmt(amount*n)+'</td><td><button class="secondary sale-delete" type="button" data-sale-action="remove" data-sale-id="'+id+'" aria-label="'+esc(c.name)+'を削除">×</button></td></tr>';
 }).join('');
 $('saleCount').textContent=count+'枚';$('saleTotal').textContent=fmt(sum);
 $('saleReset').disabled=count===0;$('saleEmpty').hidden=count!==0;$('saleItemsWrap').hidden=count===0;
 $('saleDiamondNote').hidden=![...saleBasket.keys()].some(id=>cards[id].sell==='diamond');
}
function addSale(id){
 if(!cards[id]||!(typeof cards[id].sell==='number'||cards[id].sell==='diamond'))return;
 saleBasket.set(id,Math.min(saleMax,(saleBasket.get(id)||0)+1));renderSale();
}
$('saleReset').onclick=()=>{saleBasket.clear();renderSale()};
$('saleItems').onclick=e=>{
 const b=e.target.closest('[data-sale-action]');if(!b||b.disabled)return;
 const id=Number(b.dataset.saleId),n=saleBasket.get(id)||0;
 if(b.dataset.saleAction==='plus'){addSale(id)}else if(b.dataset.saleAction==='remove'||n<=1){saleBasket.delete(id);renderSale()}else{saleBasket.set(id,n-1);renderSale()}
 const next=[...$('saleItems').querySelectorAll('[data-sale-action]')].find(x=>x.dataset.saleId===String(id)&&x.dataset.saleAction===b.dataset.saleAction&&!x.disabled);next?.focus({preventScroll:true});
};
const detail=(c,y,activeTier)=>{
 const matrix=tiers.map((t,i)=>{
 const from=fiscal(t.from,4), to=fiscal(t.to,3), ps=selectedPeriods(from,to,c), purchase=currentBuy(c,ps,t.m);
 const sale=c.sell==='diamond'?fmt(t.from*100000)+'〜'+fmt(t.to*100000):sell(c,t.from,t.m);
 return '<tr class="'+(i===activeTier?'price-tier-current':'')+'"><td>'+t.from+'〜'+t.to+'年目</td><td>×'+t.m+'</td><td>'+sale+'</td><td>'+purchase+'</td></tr>';
 }).join('');
 const entries=selectedPeriods(0,1199,c);
 // Consolidate stations with the same availability window and base price.
 const groups=new Map();
 for(const p of entries){const k=[p.region,p.from,p.to,p.stock[c.name]].join('|');if(!groups.has(k))groups.set(k,{...p,stations:[]});groups.get(k).stations.push(...p.stations)}
 const sales=[...groups.values()].sort((a,b)=>a.from-b.from||a.region.localeCompare(b.region,'ja')).map(p=>'<tr><td>'+esc(p.region)+'</td><td>'+dateLabel(p.from)+'〜'+(p.to===1199?'100年目':dateLabel(p.to))+'</td><td>'+[...new Set(p.stations)].map(esc).join('、')+'</td></tr>').join('');
 return '<div class="price-detail-grid"><div><h3>年数別の価格</h3><table class="price-detail-table"><thead><tr><th>年数</th><th>倍率</th><th>売値目安</th><th>買値</th></tr></thead><tbody>'+matrix+'</tbody></table><p class="price-small">買値は各期間内に販売がある場合の価格。販売時期は右の一覧で確認してください。</p></div><div><h3>販売期間・売り場</h3>'+(sales?'<table class="price-detail-table"><thead><tr><th>マップ</th><th>期間</th><th>駅名</th></tr></thead><tbody>'+sales+'</tbody></table>':'<p class="price-small">選択したマップでは通常販売されません。</p>')+'</div></div>';
};
function render(){
 const y=year(), month=4, time=fiscal(y,month), ti=tiers.findIndex(t=>y>=t.from&&y<=t.to), m=tiers[ti].m;
 $('priceTiers').innerHTML=tiers.map((t,i)=>'<button class="price-tier '+(i===ti?'active':'')+'" data-year="'+t.from+'" aria-pressed="'+(i===ti)+'"><span>'+t.from+'〜'+t.to+'年目</span><b>×'+t.m+'</b></button>').join('');
 $('pricePrev').disabled=y===1;$('priceNext').disabled=y===100;
 const q=normalize($('priceQuery').value);
 let results=cards.filter(c=>!q||normalize(c.name).includes(q)||(c.bookmark&&normalize('ブックマークカード').includes(q))).map(c=>({c,p:selectedPeriods(time,time,c)}));
 if($('priceAvailable').checked)results=results.filter(x=>x.p.length);
 if(q)results.sort((a,b)=>Number(normalize(b.c.name)===q)-Number(normalize(a.c.name)===q)||Number(normalize(b.c.name).startsWith(q))-Number(normalize(a.c.name).startsWith(q)));
 $('priceCount').textContent=results.length+'件 ・ '+y+'年目（'+region()+'）';
 const rows=results.slice(0,visible);
 $('priceRows').innerHTML=rows.map(({c,p})=>{
 const id=cards.indexOf(c), open=expandedId===id, s=sell(c,y,m), b=currentBuy(c,p,m), saleable=typeof sellAmount(c,y,m)==='number';
 return '<tr class="price-result-row"><th scope="row"><button class="price-card-link" data-price-detail="'+id+'" aria-expanded="'+open+'"><span class="price-arrow">'+(open?'▾':'▸')+'</span>'+esc(c.name)+'</button></th><td class="price-value '+(s==='不可'||s==='未確認'?'price-unavailable':'')+'">'+s+'</td><td class="price-value '+(b==='不可'?'price-unavailable':'')+'">'+b+'</td><td class="price-shops">'+currentShops(p)+'</td><td class="sale-add-cell"><button type="button" class="secondary sale-add" data-add-sale="'+id+'" aria-label="'+esc(c.name)+'を売却計算に追加" '+(!saleable?'disabled title="売値が未確認・売却不可"':'')+'>追加</button></td></tr>'+(open?'<tr class="price-detail-row"><td colspan="5">'+detail(c,y,ti)+'</td></tr>':'');
 }).join('')||'<tr><td colspan="5" class="price-empty">該当するカードがありません。</td></tr>';
 $('priceMore').hidden=results.length<=visible;$('priceMore').textContent='さらに表示（残り '+Math.max(0,results.length-visible)+' 件）';
 renderSale();
 try{localStorage.setItem('momo2-price-filters-v1',JSON.stringify({y,region:region()}))}catch{}
}
try{const s=JSON.parse(localStorage.getItem('momo2-price-filters-v1'));if(s){$('priceYear').value=Math.max(1,Math.min(100,Number(s.y)||1));if(['両方','東日本','西日本'].includes(s.region))$('priceRegion').value=s.region}}catch{}
$('priceQuery').addEventListener('input',()=>{visible=20;expandedId=null;const q=normalize($('priceQuery').value);const exact=cards.findIndex(c=>normalize(c.name)===q);if(exact>=0)expandedId=exact;render()});
$('priceClear').onclick=()=>{$('priceQuery').value='';visible=20;expandedId=null;render();$('priceQuery').focus()};
$('priceYear').oninput=()=>{if($('priceYear').value!==''&&Number($('priceYear').value)>=1&&Number($('priceYear').value)<=100)render()};
$('priceYear').onchange=()=>{$('priceYear').value=year();render()};
$('pricePrev').onclick=()=>{$('priceYear').value=Math.max(1,year()-1);render()};
$('priceNext').onclick=()=>{$('priceYear').value=Math.min(100,year()+1);render()};
$('priceRegion').onchange=$('priceAvailable').onchange=()=>{visible=20;render()};
$('priceTiers').onclick=e=>{const b=e.target.closest('[data-year]');if(b){$('priceYear').value=b.dataset.year;render()}};
$('priceRows').onclick=e=>{const add=e.target.closest('[data-add-sale]');if(add&&!add.disabled){addSale(Number(add.dataset.addSale));return}const b=e.target.closest('[data-price-detail]');if(b){const id=+b.dataset.priceDetail;expandedId=expandedId===id?null:id;render();const next=document.querySelector('[data-price-detail="'+id+'"]');next?.focus({preventScroll:true});next?.scrollIntoView({block:"nearest",inline:"nearest"})}};
$('priceMore').onclick=()=>{visible+=30;render()};
render();
})();
