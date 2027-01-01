'use strict';
const catalog=[
['急行周遊カード',5,7],['特急周遊カード',5,7],['新幹線周遊カード',5,7],['のぞみ周遊カード',5,7],['はやぶさ周遊カード',7,11],['リニア周遊カード',9,15],['強奪飛び周遊カード',5,8],['☆飛び周遊カード',7,9],['物件飛び周遊カード',5,9],['乗っ取り周遊カード',5,6],['ぶっとび周遊カード',5,9],['スペシャルズカード',5,6],['バキュームカード',4,7],['パトカーズ',5,9]];
const places=['酒田','羽黒山','尿前','平泉','山寺','仙台','福島','須賀川'];
const markerPositions=[[102,108],[191,251],[697,180],[984,35],[697,468],[985,539],[625,822],[625,1045]];
const cardColor=name=>name==='バキュームカード'?'purple':name==='リニア周遊カード'?'pink':['はやぶさ周遊カード','☆飛び周遊カード'].includes(name)?'yellow':name==='なし'?'neutral':'green';
const referenceOrder=['急行周遊カード','特急周遊カード','新幹線周遊カード','のぞみ周遊カード','乗っ取り周遊カード','スペシャルズカード','強奪飛び周遊カード','物件飛び周遊カード','ぶっとび周遊カード','パトカーズ','はやぶさ周遊カード','☆飛び周遊カード','リニア周遊カード','バキュームカード'];
const key='momo2-shuyu-single-v1',legacyKey='momo2-shuyu-v1', $=id=>document.getElementById(id),clone=o=>JSON.parse(JSON.stringify(o));
const makePlayer=n=>({name:'プレイヤー',cards:Array.from({length:8},()=>({name:'なし',used:0})),visited:Array(8).fill(false)});
function compactCards(cards){const filled=cards.filter(c=>c.name!=='なし');return filled.concat(Array.from({length:8-filled.length},()=>({name:'なし',used:0})))}
let state={players:[makePlayer(1)],active:0};let history=[];let storageOk=true;let currentTab='cards';
function normalize(raw){if(!raw||!Array.isArray(raw.players)||raw.players.length<1||raw.players.length>4)throw Error('Invalid data');const index=Math.min(raw.players.length-1,Math.max(0,Number(raw.active)||0)|0),p=raw.players[index];if(!p||!Array.isArray(p.cards)||p.cards.length!==8||!Array.isArray(p.visited)||p.visited.length!==8)throw Error('Invalid data');return {active:0,players:[{name:String(p.name||'プレイヤー').slice(0,24),cards:compactCards(p.cards.map(c=>{let known=catalog.some(a=>a[0]===c.name);return {name:known?c.name:'なし',used:known?Math.min(15,Math.max(0,Math.trunc(Number(c.used)||0))):0}})),visited:p.visited.map(Boolean)}]}}
try{const saved=localStorage.getItem(key)||localStorage.getItem(legacyKey);if(saved)state=normalize(JSON.parse(saved))}catch(e){storageOk=false}
function save(){try{localStorage.setItem(key,JSON.stringify(state));storageOk=true}catch(e){storageOk=false}$('saveStatus').textContent=storageOk?'':'入力内容を保存できません。バックアップを保存してください。';$('saveStatus').hidden=storageOk;$('undo').disabled=history.length===0}
function change(fn){history.push(clone(state));if(history.length>60)history.shift();fn();state.players.forEach(p=>p.cards=compactCards(p.cards));save();render()}
const active=()=>state.players[state.active],def=name=>catalog.find(c=>c[0]===name);
const status=c=>{const d=def(c.name);if(!d)return {info:'',warn:false};const [_,min,max]=d;if(c.used>=max)return {info:'上限目安到達',warn:true};const low=Math.max(1,min-c.used),high=max-c.used;return {info:'残り '+(low===high?low:low+'〜'+high)+'回',warn:low===1}};
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){const p=active();
$('slots').innerHTML=p.cards.map((c,i)=>{const d=def(c.name),max=d?Math.max(10,d[2],c.used):10,s=status(c);const options=['なし',...catalog.map(d=>d[0])].map(n=>'<option class="card-'+cardColor(n)+'"'+(n===c.name?' selected':'')+'>'+esc(n)+'</option>').join('');return '<div class="slot '+(!d?'empty':'card-'+cardColor(c.name))+'" data-slot="'+i+'"><div class="slot-name"><span class="slot-number">'+(i+1)+'</span><select aria-label="カード '+(i+1)+'">'+options+'</select></div><div class="slot-controls"><button class="minus" data-act="minus" aria-label="使用回数を1回減らす" '+(!d||!c.used?'disabled':'')+'>−</button><button class="plus" data-act="plus" '+(!d||c.used>=15?'disabled':'')+'>＋1</button><button class="clear" data-act="clear" title="カードをなしにする" aria-label="カードをなしにする" '+(!d?'disabled':'')+'>×</button></div><div class="usage"><div class="usage-top"><div class="usage-summary"><span class="used-count"><b>'+c.used+'</b> 回使用</span>'+(d?'<span class="remaining-count">'+s.info+'</span>'+(s.warn?'<span class="expiry-warning">消滅注意</span>':''):'')+'</div><span class="used-label">'+(d?'チェックでも変更可能':'未選択')+'</span></div><div class="pips" style="--n:'+max+'">'+Array.from({length:max},(_,j)=>{let n=j+1;let cls=!d||n>d[2]?'disabled':n===d[2]?'limit':n>=d[1]?'alert':'safe';if(d&&n<=c.used)cls='used';return '<button class="pip '+cls+'" data-use="'+n+'" aria-label="'+n+'回使用に設定" aria-pressed="'+(n<=c.used)+'" '+(!d?'disabled':'')+'>'+ (n<=c.used?'✓':n)+'</button>'}).join('')+'</div></div></div>'}).join('');
let done=p.visited.filter(Boolean).length;$('mapMarkers').innerHTML=markerPositions.map(([x,y],i)=>'<button class="map-marker '+(p.visited[i]?'done':'')+'" style="left:'+(x/1316*100)+'%;top:'+(y/1139*100)+'%" data-station="'+i+'" title="'+(i+1)+' '+places[i]+'" aria-label="'+(i+1)+' '+places[i]+'" aria-pressed="'+p.visited[i]+'">'+(i+1)+'</button>').join('');$('routeCount').textContent=done+' / 8 か所';$('routeBar').style.width=(done/8*100)+'%';$('stations').innerHTML=places.map((n,i)=>'<div class="station '+(p.visited[i]?'done':'')+'"><div class="station-name"><span class="slot-number">'+(i+1)+'</span><strong>'+n+'</strong></div><button data-station="'+i+'" aria-pressed="'+p.visited[i]+'">'+(p.visited[i]?'✓ 済':'未')+'</button></div>').join('');$('undo').disabled=!history.length}
function tab(t){
 currentTab=t
 const panel=t==='routeSearch'?'stationMap':t
 document.querySelectorAll('[data-tab]').forEach(b=>{
  const active=b.dataset.tab===t
  b.classList.toggle('active',active)
  b.setAttribute('aria-selected',active)
  if(active && b.parentElement.scrollWidth>b.parentElement.clientWidth){
   b.scrollIntoView({inline:'nearest',block:'nearest'})
  }
 })
 for(const id of ['cards','route','prices','properties','stationMap']) $(id).hidden=id!==panel
 if(panel==='stationMap') window.stationMap?.open(t==='routeSearch')
}
function priceSubtab(t){
 document.querySelectorAll('[data-price-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.priceTab===t);b.setAttribute('aria-pressed',b.dataset.priceTab===t)});
 $('priceLookup').hidden=t!=='lookup';$('rikyu').hidden=t!=='rikyu';
}
document.querySelectorAll('[data-price-tab]').forEach(b=>b.onclick=()=>priceSubtab(b.dataset.priceTab));
const modal=$('dialog');function ask(title,desc,input){$('dialogTitle').textContent=title;$('dialogText').textContent=desc;$('dialogInput').hidden=input===undefined;$('dialogInput').value=input||'';modal.returnValue='cancel';modal.showModal();return new Promise(resolve=>{modal.addEventListener('close',()=>resolve(modal.returnValue==='ok'?(input===undefined?true:$('dialogInput').value.trim()):false),{once:true})})}

$('slots').onchange=e=>{if(e.target.tagName==='SELECT'){const i=+e.target.closest('.slot').dataset.slot,n=e.target.value;if(active().cards[i].name!==n)change(()=>{active().cards[i]={name:n,used:0}})}};
$('slots').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const i=+b.closest('.slot').dataset.slot,c=active().cards[i];if(b.dataset.use){const n=+b.dataset.use;change(()=>c.used=n===c.used?n-1:n)}else if(b.dataset.act==='plus'&&c.used<15)change(()=>c.used++);else if(b.dataset.act==='minus'&&c.used>0)change(()=>c.used--);else if(b.dataset.act==='clear')change(()=>active().cards[i]={name:'なし',used:0})};
$('undo').onclick=()=>{if(history.length){state=history.pop();save();render()}};
$('resetUsage').onclick=()=>change(()=>active().cards.forEach(c=>c.used=0));
$('resetCards').onclick=()=>change(()=>active().cards=makePlayer(1).cards);
$('resetRoute').onclick=()=>change(()=>active().visited=Array(8).fill(false));
$('mapMarkers').onclick=$('stations').onclick=e=>{const b=e.target.closest('[data-station]');if(b)change(()=>{const i=+b.dataset.station;active().visited[i]=!active().visited[i]})};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
$('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.download='桃鉄2-周遊管理-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('import').onclick=()=>$('importFile').click();$('importFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const next=normalize(JSON.parse(await f.text()));if(await ask('バックアップを復元しますか？','現在の自分の記録をファイルの内容で置き換えます。以前の複数人用バックアップでは、最後に選択していたプレイヤーの記録を復元します。'))change(()=>{state=next})}catch(err){await ask('復元できませんでした','このサイトから保存したJSONファイルを選んでください。')}};
const themeKey='momo2-shuyu-theme-v1';
const themes=[
  ['green','グリーン（標準）','#183e36','#f2f6f3','#287f66'],
  ['light','ライト','#485461','#f3f5f7','#546e7a'],
  ['blue','ブルー','#214c81','#eef5ff','#2f6fc4'],
  ['navy','ネイビー','#182c48','#e9eef6','#3d5885'],
  ['purple','パープル','#503a78','#f4effb','#7952ae'],
  ['pink','ピンク','#8e3f63','#fff0f6','#c15380'],
  ['dark','ダーク','#1f252b','#161a20','#568bea'],
  ['midnight','深海','#121e31','#101827','#4d81c7']
];
let selectedTheme='green';
function applyTheme(id,persist=true){
  const theme=themes.find(t=>t[0]===id)||themes[0];
  selectedTheme=theme[0];
  document.documentElement.dataset.theme=selectedTheme;
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute('content',theme[2]);
  if(persist)try{localStorage.setItem(themeKey,selectedTheme)}catch(e){}
  $('themeOptions').innerHTML=themes.map(t=>'<button type="button" class="theme-choice'+(t[0]===selectedTheme?' selected':'')+'" data-theme-option="'+t[0]+'" aria-pressed="'+(t[0]===selectedTheme)+'"><span class="theme-preview" style="--preview-top:'+t[2]+';--preview-body:'+t[3]+';--preview-accent:'+t[4]+'"><i></i><b></b><em></em></span><span class="theme-name">'+t[1]+'</span><span class="theme-check" aria-hidden="true">'+(t[0]===selectedTheme?'✓':'')+'</span></button>').join('');
}
try{selectedTheme=localStorage.getItem(themeKey)||'green'}catch(e){}
applyTheme(selectedTheme,false);
const settingsDialog=$('settingsDialog');
$('openSettings').onclick=()=>settingsDialog.showModal();
const isSettingsBackdrop=e=>{
 if(e.target!==settingsDialog)return false;
 const r=settingsDialog.getBoundingClientRect();
 return e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom;
};
let settingsBackdropDown=false;
settingsDialog.addEventListener('pointerdown',e=>{settingsBackdropDown=isSettingsBackdrop(e)});
settingsDialog.addEventListener('click',e=>{
 if(settingsBackdropDown&&isSettingsBackdrop(e)&&settingsDialog.open)settingsDialog.close();
 settingsBackdropDown=false;
});
$('themeOptions').onclick=e=>{const b=e.target.closest('[data-theme-option]');if(b){applyTheme(b.dataset.themeOption);const next=$('themeOptions').querySelector('[data-theme-option="'+selectedTheme+'"]');if(next)next.focus()}};

render();save();tab('cards');

for(const button of document.querySelectorAll('[data-directory]')){
 button.onclick=()=>{
  for(const item of document.querySelectorAll('[data-directory]')){
   const active=item===button
   item.classList.toggle('active',active)
   item.setAttribute('aria-pressed',active)
   document.getElementById(item.dataset.directory).hidden=!active
  }
 }
}
