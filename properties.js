(() => {
'use strict';
const $=id=>document.getElementById(id);
const regions=['','北海道','東北','関東','中部','近畿','中国','四国','九州・沖縄'];
const data=window.PROPERTY_DATA||[];
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=v=>String(v).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const stationKey=r=>[r[0],r[1],r[2]].join('|');
const income=r=>Math.round(r[5]*r[6]/100);
const monopoly=r=>Math.round(income(r)*(r[6]<0?.5:2));
const fmt=n=>{
 n=Math.round(n);if(n===0)return '0円';
 const sign=n<0?'−':'';n=Math.abs(n);
 const t=Math.floor(n/1e12);n%=1e12;
 const o=Math.floor(n/1e8);n%=1e8;
 const m=Math.floor(n/1e4);n%=1e4;
 return sign+(t?t.toLocaleString('ja-JP')+'兆':'')+(o?o.toLocaleString('ja-JP')+'億':'')+(m?m.toLocaleString('ja-JP')+'万':'')+(n?n.toLocaleString('ja-JP'):'')+'円';
};
const grouped=new Map();
for(const r of data){
 const key=stationKey(r);
 if(!grouped.has(key))grouped.set(key,{key,region:r[0],pref:r[1],name:r[2],stationSearch:normalize(r[2]),map:r[0]<=4?'east':'west',rows:[],price:0,income:0,monopoly:0,count:0});
 const s=grouped.get(key);
 s.rows.push({r,search:normalize([r[3],r[1]].join(' '))});
 s.price+=r[5]*r[7];s.income+=income(r)*r[7];s.monopoly+=monopoly(r)*r[7];s.count+=r[7];
}
const stations=[...grouped.values()];
const genres=[...new Set(data.map(r=>r[4]))].sort((a,b)=>a.localeCompare(b,'ja'));
$('propertyGenre').innerHTML='<option value="all">すべて</option>'+genres.map(g=>'<option value="'+esc(g)+'">'+esc(g)+'</option>').join('');
let page=1,expandedKey=null;const pageSize=50;
function details(s,q,g){
 const head='<thead><tr><th scope="col">物件名</th><th scope="col">種類</th><th scope="col">購入価格</th><th scope="col">収益率</th><th scope="col">年間収益額</th><th scope="col">個数</th></tr></thead>';
 const body=s.rows.map(({r,search})=>'<tr'+((q.length||g!=='all')&&(g==='all'||r[4]===g)&&q.every(t=>search.includes(t))?' class="matched-property"':'')+'><th scope="row">'+esc(r[3])+'</th><td>'+esc(r[4])+'</td><td>'+fmt(r[5])+'</td><td>'+r[6]+'%</td><td>'+fmt(income(r))+'</td><td>'+r[7]+'</td></tr>').join('');
 return '<tr class="property-detail"><td colspan="5"><div class="property-detail-inner"><table class="price-detail-table property-inner-table" aria-label="'+esc(s.name)+'の物件一覧">'+head+'<tbody>'+body+'</tbody></table></div></td></tr>';
}
function render(){
 const q=normalize($('propertyQuery').value).trim().split(/\s+/).filter(Boolean),stationQ=normalize($('stationQuery').value).trim().split(/\s+/).filter(Boolean),m=$('propertyMap').value,region=$('propertyRegion').value,g=$('propertyGenre').value;
 let matches=stations.filter(s=>(m==='all'||s.map===m)&&(region==='all'||String(s.region)===region)&&stationQ.every(t=>s.stationSearch.includes(t))&&s.rows.some(({r,search})=>(g==='all'||r[4]===g)&&q.every(t=>search.includes(t))));
 const sort=$('propertySort').value;
 const compare={priceAsc:(a,b)=>a.price-b.price,priceDesc:(a,b)=>b.price-a.price,rateDesc:(a,b)=>b.income/b.price-a.income/a.price,incomeDesc:(a,b)=>b.income-a.income,monopolyDesc:(a,b)=>b.monopoly-a.monopoly}[sort];
 if(compare)matches.sort(compare);
 const count=matches.reduce((a,s)=>a+s.count,0),pages=Math.max(1,Math.ceil(matches.length/pageSize));
 page=Math.min(Math.max(1,page),pages);
 $('propertyCount').textContent=matches.length.toLocaleString('ja-JP')+'駅・'+count.toLocaleString('ja-JP')+'件';
 $('propertyRows').innerHTML=matches.length?matches.slice((page-1)*pageSize,page*pageSize).map(s=>{
  const open=expandedKey===s.key;
  return '<tr class="property-station-row"><th scope="row"><button class="price-card-link property-station-link" aria-expanded="'+open+'" data-property-station="'+esc(s.key)+'"><span class="property-expand" aria-hidden="true">'+(open?'−':'＋')+'</span>'+esc(s.name)+'</button><span class="property-pref">'+esc(s.pref)+'・'+(s.map==='east'?'東':'西')+'</span></th><td class="price-value">'+fmt(s.price)+'</td><td class="price-value">'+fmt(s.income)+'</td><td class="price-value">'+fmt(s.monopoly)+'</td><td class="price-value">'+s.count+'</td></tr>'+(open?details(s,q,g):'');
 }).join(''):'<tr><td colspan="5" class="price-empty">該当する物件駅はありません。</td></tr>';
 $('propertyPage').textContent=page+' / '+pages+' ページ';
 $('propertyPrev').disabled=page<=1;$('propertyNext').disabled=page>=pages;
}
function resetPage(){expandedKey=null;page=1;render()}
function syncRegions(){
 const m=$('propertyMap').value;
 for(const o of $('propertyRegion').options){o.disabled=o.value!=='all'&&(m==='east'?Number(o.value)>4:m==='west'?Number(o.value)<=4:false)}
 if($('propertyRegion').selectedOptions[0]?.disabled)$('propertyRegion').value='all';
}
$('propertyQuery').addEventListener('input',resetPage);
$('stationQuery').addEventListener('input',resetPage);
$('stationClear').onclick=()=>{$('stationQuery').value='';resetPage();$('stationQuery').focus()};
$('propertyClear').onclick=()=>{$('propertyQuery').value='';resetPage();$('propertyQuery').focus()};
$('propertyMap').onchange=()=>{syncRegions();resetPage()};
$('propertyRegion').onchange=resetPage;$('propertyGenre').onchange=resetPage;$('propertySort').onchange=resetPage;
$('propertyRows').onclick=e=>{const b=e.target.closest('[data-property-station]');if(!b)return;const key=b.dataset.propertyStation;expandedKey=expandedKey===key?null:key;render();const next=[...$('propertyRows').querySelectorAll('[data-property-station]')].find(n=>n.dataset.propertyStation===key);next?.focus({preventScroll:true});next?.scrollIntoView({block:"nearest",inline:"nearest"})};
$('propertyPrev').onclick=()=>{page--;render()};
$('propertyNext').onclick=()=>{page++;render()};
render();
})();
