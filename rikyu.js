(() => {
'use strict';
const $=id=>document.getElementById(id), data=window.PRICE_DATA;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>{if(n===0)return '0円';const a=Math.floor(n/10000),b=n%10000;return (a?a.toLocaleString('ja-JP')+'億':'')+(b?b.toLocaleString('ja-JP')+'万':'')+'円';};
const rikyu=[['オール6カード',30],['バキュームカード',50],['☆飛びカード',30],['急行周遊カード',30],['足踏みカード',50],['うんちカード',40],['特急カード',30],['ぶっとびカード',30],['シュレッダーカード',30],['急行カード',30]];
function openPrice(name){$('priceQuery').value=name;$('priceQuery').dispatchEvent(new Event('input'));$('priceAvailable').checked=false;$('priceAvailable').dispatchEvent(new Event('change'));tab('prices');priceSubtab('lookup')}
const rikyuStages=[{label:'1〜16年目',m:1},{label:'17〜36年目',m:2},{label:'37〜56年目',m:4},{label:'57〜76年目',m:8},{label:'77〜100年目',m:16}];
let rikyuStage=0;
function renderRikyu(){
 const m=rikyuStages[rikyuStage].m;
 $('rikyuTiers').innerHTML=rikyuStages.map((t,i)=>'<button class="price-tier '+(i===rikyuStage?'active':'')+'" data-rikyu-stage="'+i+'" aria-pressed="'+(i===rikyuStage)+'"><span>'+t.label+'</span><b>×'+t.m+'</b></button>').join('');
 const ranked=rikyu.map(([name,multiplier])=>{
  const c=data.cards.find(x=>x.name===name),price=typeof c?.sell==='number'?c.sell*m:null;
  return {name,multiplier,price,total:price===null?-1:price*multiplier};
 }).sort((a,b)=>b.total-a.total);
 $('rikyuRows').innerHTML=ranked.map(({name,multiplier,price,total})=>{
  return '<tr><th scope="row"><button class="price-card-link" data-card="'+esc(name)+'">'+esc(name)+'</button></th><td>'+(price===null?'未確認':fmt(price))+'</td><td class="price-value">'+(multiplier+'倍')+'</td><td class="price-value rikyu-amount">'+(price===null?'未確認':fmt(total))+'</td></tr>';
 }).join('');
}
$('rikyuTiers').onclick=e=>{const b=e.target.closest('[data-rikyu-stage]');if(b){rikyuStage=Number(b.dataset.rikyuStage);renderRikyu();document.querySelector('[data-rikyu-stage="'+rikyuStage+'"]')?.focus({preventScroll:true})}};
renderRikyu();

$('rikyuRows').onclick=e=>{const b=e.target.closest('[data-card]');if(b)openPrice(b.dataset.card)};
})();
