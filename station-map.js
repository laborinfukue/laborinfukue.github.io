(() => {
'use strict';
const $=id=>document.getElementById(id),info=window.STATION_MAP_INFO,properties=window.PROPERTY_DATA,periods=window.PRICE_DATA.periods;
const world=$('stationMapWorld'),view=$('stationMapView'),popup=$('mapPopup');
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/\s/g,'');
const regionNames=['','北海道','東北','関東','中部','近畿','中国','四国','九州・沖縄'];
const prefRegion={};
for(const r of properties)prefRegion[r[1]]=r[0];
const nodes=new Map(),key=(p,n)=>p+'|'+n;
function node(p,n){const k=key(p,n);if(!nodes.has(k))nodes.set(k,{key:k,pref:p,name:n,region:prefRegion[p],properties:[],shops:false,types:new Set(),heroes:[],events:[]});return nodes.get(k)}
for(const r of properties){const s=node(r[1],r[2]);s.properties.push(r);s.types.add('property')}
for(const [p,names] of Object.entries(info.shops))for(const n of names.split(' ')){const s=node(p,n);s.shops=true;s.types.add('shop')}
for(const [t,groups] of Object.entries(info.special))for(const [p,names] of Object.entries(groups))for(const n of names.split(' ')){const s=node(p,n);s.types.add(t)}
for(const [p,names] of Object.entries(info.extraEvents))for(const n of names.split(' '))node(p,n);
const overrides={'深川':'東京都','草津':'群馬県','八尾':'富山県','勝山':'福井県','茶屋町':'石川県'};
for(const [n,h,condition] of info.heroes){const candidates=[...nodes.values()].filter(s=>s.name===n&&s.properties.length&&(!overrides[n]||s.pref===overrides[n]));if(candidates.length===1){candidates[0].heroes.push({name:h,condition:condition||'駅の物件を独占すると仲間になる（いつもの桃鉄）。'});candidates[0].types.add('hero')}}
for(const [names,name,desc] of info.events)for(let n of names.split(' ')){if(n==='茶屋町')n='茶屋街';const found=[...nodes.values()].filter(s=>s.name===n&&(!overrides[n]||s.pref===overrides[n]));for(const s of found){s.events.push({name,desc});s.types.add('event')}}
const typeInfo={property:['物','物件駅'],shop:['店','カード売り場'],heli:['H','ヘリポート'],event:['!','イベント'],hero:['史','歴史ヒーロー'],airport:['空','空港駅'],copy:['複','ダビング駅'],reset:['周','周遊駅'],lottery:['宝','宝くじ駅'],nice:['良','ナイスカード駅'],sword:['刀','刀狩り駅'],bank:['銀','カードバンク駅']};
const specialDesc={heli:'提示された同じマップ内の4地点から選び、ヘリコプターで移動できる。',airport:'同じマップの空路を利用できる。',copy:'カードを1枚複製できる。周遊カードは未使用状態の複製になる。',reset:'所持する周遊系カードの使用回数を初期化する。',lottery:'くじの結果に応じて賞金を獲得する場合がある。',nice:'通常より有用なカードを引ける場合がある。絶好調時はスーパーカード駅。',sword:'他の社長のカードを奪うことができる。',bank:'16年目4月以降に利用できるカード保管施設。'};
const order={east:[['北海道 道北','北海道 道東','北海道 道央','北海道 道南'],['青森県','秋田県','岩手県','山形県','宮城県','福島県'],['新潟県','富山県','石川県','福井県','長野県','岐阜県','山梨県','静岡県','愛知県'],['群馬県','栃木県','茨城県','埼玉県','東京都','千葉県','神奈川県']],west:[['鳥取県','島根県','岡山県','広島県','山口県'],['滋賀県','京都府','兵庫県','大阪府','奈良県','三重県','和歌山県'],['福岡県','佐賀県','長崎県','大分県','熊本県','宮崎県','鹿児島県','沖縄県'],['香川県','徳島県','愛媛県','高知県']]};
const labels={east:['北海道','東北','中部','関東'],west:['中国','近畿','九州・沖縄','四国']};
const all=[...nodes.values()].filter(s=>s.region);
const money=n=>{n=Math.round(n);const sg=n<0?'−':'';n=Math.abs(n);if(!n)return '0円';const t=Math.floor(n/1e12);n%=1e12;const o=Math.floor(n/1e8);n%=1e8;const m=Math.floor(n/1e4);n%=1e4;return sg+(t?t.toLocaleString('ja-JP')+'兆':'')+(o?o.toLocaleString('ja-JP')+'億':'')+(m?m.toLocaleString('ja-JP')+'万':'')+(n?n.toLocaleString('ja-JP'):'')+'円'};
const icon=t=>'<i class="map-icon '+(specialDesc[t]&&t!=='heli'?'special':t)+'" title="'+typeInfo[t][1]+'">'+typeInfo[t][0]+'</i>';
let side='east',selected=null,loaded=false,filter=new Set(['property','shop','heli','event','hero','special']);
const year=()=>Math.max(1,Math.min(100,Math.trunc(Number($('mapYear').value)||1)));
const groupType=t=>specialDesc[t]&&t!=='heli'?'special':t;
const nonProperty=s=>[...s.types].some(t=>t!=='property');
let onlyOther=false;
const visibleTypes=s=>[...s.types].filter(t=>filter.has(groupType(t))&&(!onlyOther||t!=='property'));
const visible=s=>visibleTypes(s).length>0;
function marker(s){const types=visibleTypes(s);return '<button class="map-node'+(s.key===selected?' selected':'')+'" data-map-key="'+esc(s.key)+'" title="'+esc(s.name+'：'+[...s.types].map(t=>typeInfo[t][1]).join('、'))+'" '+(!types.length?'hidden':'')+'><span class="map-node-icons">'+types.map(icon).join('')+'</span><span>'+esc(s.name)+'</span></button>'}
function layoutDirectory(){
 const groups=order[side];world.innerHTML=groups.map((prefs,i)=>{
  const cards=prefs.map(p=>{const list=all.filter(s=>s.pref===p&&visible(s)).sort((a,b)=>a.name.localeCompare(b.name,'ja'));if(!list.length)return '';
   return '<div class="map-pref-block"><h4>'+esc(p)+'</h4><div class="map-nodes">'+list.map(marker).join('')+'</div></div>';
  }).join('');
  return cards?'<section class="map-land"><h3>'+esc(labels[side][i])+'</h3><div class="directory-pref-grid">'+cards+'</div></section>':'';
 }).join('')||'<p class="directory-empty">該当する地点はありません。</p>';
 updateCount();
}
const specialGeo=new Map(window.SPECIAL_GEO.trim().split(/\n/).map(r=>{const [p,n,lon,lat]=r.split('|');return [key(p,n),[+lon,+lat]]}));
const geo=window.JAPAN_GEO, geoPlaces=new Map(), prefCenters=new Map(), placed=new Set();
for(const row of geo.places.trim().split(/\n/)){const [name,lon,lat]=row.split(' ');if(!geoPlaces.has(name))geoPlaces.set(name,[]);geoPlaces.get(name).push([+lon,+lat])}
for(const row of geo.pref.trim().split(/\n/)){const [p,coords]=row.split('|');prefCenters.set(p,coords.split(' ').map(Number))}
const hubs=new Set('稚内 旭川 網走 釧路 帯広 札幌 函館 青森 秋田 盛岡 仙台 山形 福島 新潟 富山 金沢 福井 長野 岐阜 甲府 静岡 名古屋 前橋 宇都宮 水戸 大宮 千葉 東京 横浜 鳥取 松江 岡山 広島 山口 京都 大津 神戸 大阪 奈良 津 四日市 和歌山 高松 徳島 松山 高知 博多 福岡 佐賀 長崎 大分 熊本 宮崎 鹿児島 那覇'.split(' '));

function geoPosition(s){if(specialGeo.has(s.key))return specialGeo.get(s.key);const c=prefCenters.get(s.pref),list=geoPlaces.get(s.name);if(!c||!list)return null;const distance=p=>Math.hypot((p[0]-c[0])*.8,p[1]-c[1]);const p=[...list].sort((a,b)=>distance(a)-distance(b))[0];return distance(p)<(s.pref.includes('北海道')?1.65:s.pref==='鹿児島県'||s.pref==='沖縄県'?4:0.95)?p:null}
for(const s of all)if(geoPosition(s))placed.add(s.key);
function updateCount(){const items=all.filter(s=>(s.region<=4?'east':'west')===side&&visible(s));$('mapCount').textContent=items.length.toLocaleString('ja-JP')+'地点';renderSpecialCatalog()}
function renderSpecialCatalog(){const catalog=$('mapSpecialCatalog'),category=$('mapSpecialCategory').value;
 const source=all.filter(s=>(s.region<=4?'east':'west')===side&&nonProperty(s));
 const list=source.filter(s=>category==='all'||s.types.has(category)).sort((a,b)=>order[side].flat().indexOf(a.pref)-order[side].flat().indexOf(b.pref)||a.name.localeCompare(b.name,'ja'));
 $('mapOtherCount').textContent=source.length+'地点';$('mapSpecialResultCount').textContent=list.length+'地点';
 const groups=new Map();for(const s of list){if(!groups.has(s.pref))groups.set(s.pref,[]);groups.get(s.pref).push(s)}
 catalog.innerHTML=[...groups].map(([p,values])=>'<section class="map-catalog-group"><h4>'+esc(p)+'</h4><div class="map-catalog-grid">'+values.map(s=>'<button data-special-key="'+esc(s.key)+'" title="'+esc(s.name)+'"><span class="map-catalog-icons">'+[...s.types].filter(t=>t!=='property').map(icon).join('')+'</span><span>'+esc(s.name)+'</span>'+'</button>').join('')+'</div></section>').join('')||'<p>該当する登録地点はありません。</p>';
}
function positionPopup(){
 if(!selected||popup.hidden)return;
 const anchor=[...world.querySelectorAll('[data-map-key]')].find(b=>b.dataset.mapKey===selected);
 if(!anchor)return;
 const r=anchor.getBoundingClientRect(),w=popup.offsetWidth,h=popup.offsetHeight,vw=window.innerWidth,vh=window.innerHeight;
 if(r.bottom<0||r.top>vh){hidePopup();return}
 const x=r.left+r.width/2,left=Math.max(8,Math.min(vw-w-8,x-w/2));
 const top=r.bottom+h+12<=vh?r.bottom+9:Math.max(8,r.top-h-9);
 popup.style.left=left+'px';popup.style.top=Math.max(8,Math.min(vh-h-8,top))+'px';
 popup.style.setProperty('--popup-tip',Math.max(18,Math.min(w-18,x-left))+'px');
 popup.classList.toggle('above',top<r.top);
}
function hidePopup(){if(selected){world.querySelector('.map-node.selected')?.classList.remove('selected')}selected=null;popup.hidden=true}
function openPopup(s){
 hidePopup();selected=s.key;
 world.querySelectorAll('[data-map-key]').forEach(b=>{if(b.dataset.mapKey===s.key)b.classList.add('selected')});
 $('mapPopupTitle').textContent=s.name;$('mapPopupPref').textContent=s.pref;
 let output='';
 if(s.properties.length){
  const cost=s.properties.reduce((a,r)=>a+r[5]*r[7],0),gain=s.properties.reduce((a,r)=>a+r[5]*r[6]/100*r[7],0),mon=s.properties.reduce((a,r)=>a+r[5]*r[6]/100*r[7]*(r[6]<0?.5:2),0);
  output+='<h4>'+icon('property')+'物件</h4><div class="map-popup-totals"><span>独占価格 <b>'+money(cost)+'</b></span><span>収益 <b>'+money(gain)+'</b></span><span>独占収益額 <b>'+money(mon)+'</b></span></div><table><thead><tr><th>物件名</th><th>価格</th><th>収益率</th><th>数</th></tr></thead><tbody>'+s.properties.map(r=>'<tr><td>'+esc(r[3])+'</td><td>'+money(r[5])+'</td><td>'+r[6]+'%</td><td>'+r[7]+'</td></tr>').join('')+'</tbody></table>';
 }
 if(s.shops){
  const y=year(),t=(y-1)*12,region=s.region<=4?'東日本':'西日本',m=y<=16?1:y<=36?2:y<=56?4:y<=76?8:16,stock={};
  for(const p of periods.filter(p=>p.region===region&&p.stations.includes(s.name)&&p.from<=t&&p.to>=t))Object.assign(stock,p.stock);
  output+='<h4>'+icon('shop')+'カード売り場（'+y+'年目4月）</h4>'+(Object.keys(stock).length?'<table><thead><tr><th>販売カード</th><th>買値</th></tr></thead><tbody>'+Object.entries(stock).map(([n,v])=>'<tr><td>'+esc(n)+'</td><td>'+money(v*m*10000)+'</td></tr>').join('')+'</tbody></table>':'<p>この年の販売データは未確認です。</p>');
 }
 for(const t of s.types)if(specialDesc[t])output+='<h4>'+icon(t)+esc(typeInfo[t][1])+'</h4><p>'+esc(specialDesc[t])+'</p>';
 for(const h of s.heroes)output+='<h4>'+icon('hero')+esc(h.name)+'</h4><p>'+esc(h.condition)+'</p>';
 for(const ev of s.events)output+='<h4>'+icon('event')+esc(ev.name)+'</h4><p>'+esc(ev.desc)+'</p>';

 $('mapPopupBody').innerHTML=output||'<p>追加情報は未確認です。</p>';popup.hidden=false;positionPopup();
}
function switchSide(s){if(!['east','west'].includes(s))return;side=s;document.querySelectorAll('[data-map-side]').forEach(b=>{b.classList.toggle('active',b.dataset.mapSide===side);b.setAttribute('aria-pressed',b.dataset.mapSide===side)});hidePopup();layoutDirectory();renderSearch()}
function locate(s){if(!s)return;const target=s.region<=4?'east':'west';if(onlyOther&&!nonProperty(s)){onlyOther=false;$('mapOtherOnly').checked=false;}if(target!==side)switchSide(target);for(const t of s.types)filter.add(groupType(t));document.querySelectorAll('[data-map-filter]').forEach(b=>b.checked=filter.has(b.dataset.mapFilter));hidePopup();layoutDirectory();const b=[...world.querySelectorAll('[data-map-key]')].find(b=>b.dataset.mapKey===s.key);$('mapSearchResults').hidden=true;if(b){b.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});openPopup(s)}}
function renderSearch(){const q=norm($('mapSearch').value);const el=$('mapSearchResults');if(!q){el.hidden=true;return}const results=all.filter(s=>norm([s.name,s.pref,...s.events.map(e=>e.name),...s.heroes.map(h=>h.name),...s.types].join(' ')).includes(q)).sort((a,b)=>Number(norm(b.name)===q)-Number(norm(a.name)===q));el.innerHTML=results.slice(0,25).map(s=>'<button data-map-result="'+esc(s.key)+'">'+esc(s.name)+' <small>'+esc(s.pref)+'</small></button>').join('')||'<p>該当する地点はありません。</p>';el.hidden=false}
document.querySelectorAll('[data-map-side]').forEach(b=>b.onclick=()=>switchSide(b.dataset.mapSide));
document.querySelectorAll('[data-map-filter]').forEach(b=>b.onchange=()=>{if(b.checked)filter.add(b.dataset.mapFilter);else filter.delete(b.dataset.mapFilter);hidePopup();layoutDirectory()});
$('mapSearch').oninput=renderSearch;$('mapSearch').onkeydown=e=>{if(e.key==='Escape')$('mapSearchResults').hidden=true;if(e.key==='Enter'){const b=$('mapSearchResults').querySelector('[data-map-result]');if(b)locate(nodes.get(b.dataset.mapResult))}};
$('mapSearchResults').onclick=e=>{const b=e.target.closest('[data-map-result]');if(b){e.stopPropagation();locate(nodes.get(b.dataset.mapResult))}};
$('mapYear').onchange=()=>{$('mapYear').value=year();if(selected&&nodes.has(selected))openPopup(nodes.get(selected))};
$('mapOtherOnly').onchange=()=>{onlyOther=$('mapOtherOnly').checked;hidePopup();layoutDirectory()};
$('mapSpecialCategory').onchange=renderSpecialCatalog;
$('mapSpecialCatalog').onclick=e=>{const b=e.target.closest('[data-special-key]');if(b){e.stopPropagation();locate(nodes.get(b.dataset.specialKey))}};
$('mapPopupBody').onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-map-result]');if(b){const s=nodes.get(b.dataset.mapResult);if(s)openPopup(s)}};
$('mapPopupClose').onclick=hidePopup;
view.addEventListener('click',e=>{if(e.target.closest('#mapPopup'))return;const b=e.target.closest('[data-map-key]');if(b){if(selected===b.dataset.mapKey)hidePopup();else openPopup(nodes.get(b.dataset.mapKey))}else hidePopup()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePopup()});
window.addEventListener('resize',()=>{if(loaded&&!$('stationMap').hidden)positionPopup()});
window.addEventListener('scroll',()=>{if(loaded&&!$('stationMap').hidden)positionPopup()},{passive:true});
document.addEventListener('click',e=>{if(!view.contains(e.target)&&!e.target.closest('#mapSearchResults,#mapSpecialCatalog,#mapYear'))hidePopup()});
window.stationMap={open(){if(!loaded){loaded=true;$('mapYear').value=$('priceYear').value||1;layoutDirectory()}},getStats(){return {stations:all.length,geographic:placed.size,nonProperty:all.filter(nonProperty).length,nonPropertyPlaced:all.filter(s=>nonProperty(s)&&placed.has(s.key)).length,properties:all.filter(s=>s.properties.length).length,shops:all.filter(s=>s.shops).length,heroes:all.reduce((a,s)=>a+s.heroes.length,0),eventSites:all.filter(s=>s.events.length).length,heli:all.filter(s=>s.types.has('heli')).length}}};
})();
