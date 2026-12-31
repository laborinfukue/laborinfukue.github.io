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
let side='east',scale=1,tx=0,ty=0,worldW=0,worldH=0,selected=null,loaded=false,filter=new Set(['property','shop','heli','event','hero','special']),bounds=new Map(),markerBounds=new Map();
const year=()=>Math.max(1,Math.min(100,Math.trunc(Number($('mapYear').value)||1)));
const groupType=t=>specialDesc[t]&&t!=='heli'?'special':t;
const nonProperty=s=>[...s.types].some(t=>t!=='property');
let onlyOther=false;
const visibleTypes=s=>[...s.types].filter(t=>filter.has(groupType(t))&&(!onlyOther||t!=='property'));
const visible=s=>visibleTypes(s).length>0;
function marker(s){const types=visibleTypes(s);return '<button class="map-node'+(s.key===selected?' selected':'')+'" data-map-key="'+esc(s.key)+'" title="'+esc(s.name+'：'+[...s.types].map(t=>typeInfo[t][1]).join('、'))+'" '+(!types.length?'hidden':'')+'><span class="map-node-icons">'+types.map(icon).join('')+'</span><span>'+esc(s.name)+'</span></button>'}
function layoutDirectory(){
 bounds.clear();markerBounds.clear();let regionBoxes=[];
 // A geographic-order cartogram: distinct regional panels, no game route geometry.
 const groups=order[side],width=1130, gap=25;
 for(let i=0;i<groups.length;i++){
  const pfs=groups[i];let y=45,blocks=[];
  for(let start=0;start<pfs.length;start+=3){
   const subset=pfs.slice(start,start+3),row=[];
   for(let j=0;j<subset.length;j++){
    const p=subset[j],list=all.filter(s=>s.pref===p&&visible(s)).sort((a,b)=>a.name.localeCompare(b.name,'ja'));
    const h=34+Math.ceil(list.length/3)*43+10;
    row.push({p,list,x:12+j*371,y,w:360,h});
   }
   blocks.push(...row);y+=Math.max(...row.map(x=>x.h))+12;
  }
  regionBoxes.push({label:labels[side][i],blocks,w:width,h:y+8,x:0,y:0});
 }
 const [a,b,c,d]=regionBoxes;
 if(side==='east'){a.x=width+gap;a.y=0;b.x=width+gap;b.y=a.h+gap;d.x=width+gap;d.y=b.y+b.h+gap;c.x=0;c.y=Math.max(0,d.y-180)}
 else{a.x=0;a.y=0;b.x=width+gap;b.y=0;c.x=0;c.y=a.h+gap;d.x=width+gap;d.y=b.h+gap}
 worldW=Math.max(...regionBoxes.map(r=>r.x+r.w))+40;worldH=Math.max(...regionBoxes.map(r=>r.y+r.h))+40;
 world.style.width=worldW+'px';world.style.height=worldH+'px';
 world.innerHTML=regionBoxes.map(r=>{
  const x=r.x+20,y=r.y+20;
  return '<section class="map-land" style="left:'+x+'px;top:'+y+'px;width:'+r.w+'px;height:'+r.h+'px"><h3>'+r.label+'</h3>'+r.blocks.map(b=>{
   bounds.set(b.p,{x:x+b.x,y:y+b.y,w:b.w,h:b.h});
   return '<div class="map-pref-block" style="left:'+b.x+'px;top:'+b.y+'px;width:'+b.w+'px;height:'+b.h+'px"><h4>'+esc(b.p)+'</h4><div class="map-nodes">'+b.list.map((s,i)=>{markerBounds.set(s.key,{x:x+b.x+6+(i%3)*116+58,y:y+b.y+32+Math.floor(i/3)*43+20});return marker(s)}).join('')+'</div></div>';
  }).join('')+'</section>';
 }).join('');
 $('mapPref').innerHTML='<option value="">都道府県へ移動</option>'+groups.flat().map(p=>'<option value="'+esc(p)+'">'+esc(p)+'</option>').join('');
 updateCount();
}
const specialGeo=new Map(window.SPECIAL_GEO.trim().split(/\n/).map(r=>{const [p,n,lon,lat]=r.split('|');return [key(p,n),[+lon,+lat]]}));
const geo=window.JAPAN_GEO, geoPlaces=new Map(), prefCenters=new Map(), placed=new Set();
for(const row of geo.places.trim().split(/\n/)){const [name,lon,lat]=row.split(' ');if(!geoPlaces.has(name))geoPlaces.set(name,[]);geoPlaces.get(name).push([+lon,+lat])}
for(const row of geo.pref.trim().split(/\n/)){const [p,coords]=row.split('|');prefCenters.set(p,coords.split(' ').map(Number))}
const hubs=new Set('稚内 旭川 網走 釧路 帯広 札幌 函館 青森 秋田 盛岡 仙台 山形 福島 新潟 富山 金沢 福井 長野 岐阜 甲府 静岡 名古屋 前橋 宇都宮 水戸 大宮 千葉 東京 横浜 鳥取 松江 岡山 広島 山口 京都 大津 神戸 大阪 奈良 津 四日市 和歌山 高松 徳島 松山 高知 博多 福岡 佐賀 長崎 大分 熊本 宮崎 鹿児島 那覇'.split(' '));
let mapMode='geo',geoSvg=null,geoMarkers=[],geoRailVisible=true;
const isMapView=()=>mapMode!=='directory';

function geoPosition(s){if(specialGeo.has(s.key))return specialGeo.get(s.key);const c=prefCenters.get(s.pref),list=geoPlaces.get(s.name);if(!c||!list)return null;const distance=p=>Math.hypot((p[0]-c[0])*.8,p[1]-c[1]);const p=[...list].sort((a,b)=>distance(a)-distance(b))[0];return distance(p)<(s.pref.includes('北海道')?1.65:s.pref==='鹿児島県'||s.pref==='沖縄県'?4:0.95)?p:null}
for(const s of all)if(geoPosition(s))placed.add(s.key);
function layoutGeo(){
 bounds.clear();markerBounds.clear();const schematic=mapMode==='schematic',east=side==='east',groups=order[side].flat(),unit=205,lonUnit=unit*(schematic?1.05:.82);
 const west=east?135.25:128.0,north=east?45.75:36.1,eastEdge=east?146.25:137.6,south=east?34.35:30.85;
 worldW=Math.round((eastEdge-west)*lonUnit+100);worldH=Math.round((north-south)*unit+100);
 const insetX=worldW-640,insetY=worldH-370;
 const project=p=>!east&&p[1]<30.85?[insetX+(p[0]-123.3)*75,insetY+(30.85-p[1])*51]:[50+(p[0]-west)*lonUnit,50+(north-p[1])*unit];
 const point=p=>project(p).map(v=>v.toFixed(1)).join(',');
 const path=(list,close=false)=>{if(!close){if(!schematic)return 'M'+list.map(point).join(' L');const pts=list.map(project);let d='M'+pts[0].join(',');for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.min(Math.abs(dx),Math.abs(dy)),x=b[0]-Math.sign(dx)*m,y=b[1]-Math.sign(dy)*m;if(Math.hypot(x-a[0],y-a[1])>1)d+=' L'+x.toFixed(1)+','+y.toFixed(1);d+=' L'+b.map(v=>v.toFixed(1)).join(',')}return d;}const pts=list.map(project),n=pts.length;const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t].map(v=>v.toFixed(1)).join(',');return 'M'+mix(pts[n-1],pts[0],.82)+pts.map((p,i)=>' Q'+p.map(v=>v.toFixed(1)).join(',')+' '+mix(p,pts[(i+1)%n],.18)+' L'+mix(p,pts[(i+1)%n],.82)).join('')+' Z'};
 const coast=geo.coasts.filter(p=>east?p.some(v=>v[0]>=135&&v[1]>=34):p.some(v=>v[0]<=137&&v[1]<=36.2));
 const label=(t,p,cls='')=>{const [x,y]=project(p);return '<text class="'+cls+'" x="'+x+'" y="'+y+'">'+t+'</text>'};
 const routeSegments=[],railPoints=new Map();
 for(const route of geo.routes){
   const names=route.split(' ');let chain=[];
   for(const n of names){const ps=geoPlaces.get(n);let q=ps?.[0];if(ps?.length>1&&chain.length){const prev=chain[chain.length-1];q=[...ps].sort((a,b)=>Math.hypot(a[0]-prev[0],a[1]-prev[1])-Math.hypot(b[0]-prev[0],b[1]-prev[1]))[0];}if(n==='草津'&&!east)q=ps?.[1];if(!q){if(chain.length>1)routeSegments.push(chain);chain=[]}else{railPoints.set(q.join(','),{name:n,coords:q});if(chain.length&&Math.hypot(q[0]-chain[chain.length-1][0],q[1]-chain[chain.length-1][1])>1.8){if(chain.length>1)routeSegments.push(chain);chain=[]}chain.push(q)}}
   if(chain.length>1)routeSegments.push(chain)
 }
 const clip='<defs><clipPath id="geoExtent"><rect width="'+worldW+'" height="'+worldH+'"/></clipPath><clipPath id="geoLandClip">'+coast.map(p=>'<path d="'+path(p,true)+'"/>').join('')+'</clipPath><linearGradient id="geoSea" x2=".9" y2="1"><stop stop-color="#c5e4ed"/><stop offset="1" stop-color="#a9d2e1"/></linearGradient></defs>';
 let svg='<svg class="geo-base" width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 '+worldW+' '+worldH+'" role="img" aria-label="日本列島の概略地形と現実の主要鉄道の模式線">'+clip+'<rect x="0" y="0" width="'+worldW+'" height="'+worldH+'" class="geo-paper" fill="#c5e4ed"/><g clip-path="url(#geoExtent)">';
 if(!east)svg+='<rect class="geo-inset" x="'+(insetX-24)+'" y="'+(insetY-35)+'" width="602" height="371" rx="18" fill="#c1e0e9" stroke="#81b1bd" stroke-width="3"/><text x="'+insetX+'" y="'+(insetY-9)+'" class="geo-inset-label">南西諸島（縮尺別）</text>';
 if(!schematic)svg+=coast.map(p=>'<path class="geo-coast" d="'+path(p,true)+'"/>').join('');
 if(!schematic)svg+='<g clip-path="url(#geoLandClip)">'+geo.mountains.map(p=>'<path class="geo-mountain" d="'+path(p)+'"/>').join('')+'</g>';
 svg+='<g class="geo-rail-layer">'+routeSegments.map((p,i)=>'<path class="geo-rail-under" d="'+path(p)+'"/><path class="geo-rail" data-route-color="'+(i%6)+'" d="'+path(p)+'"/>').join('')+'</g>';
 svg+='<g class="geo-rail-points">'+[...railPoints.values()].map(r=>{const [x,y]=project(r.coords);if(x<0||x>worldW||y<0||y>worldH)return '';return '<circle cx="'+x+'" cy="'+y+'" r="3.5"><title>'+esc(r.name)+'（鉄道参考地点）</title></circle>'}).join('')+'</g>';
 if(east)svg+=label('日本海',[137.8,40.0],'geo-water-label')+label('太平洋',[144.6,37.1],'geo-water-label')+label('北海道',[142.9,44.25],'geo-region-label')+label('東北',[140.8,39.0],'geo-region-label')+label('中部',[137.25,36.0],'geo-region-label')+label('関東',[139.8,36.25],'geo-region-label');
 else svg+=label('日本海',[132.7,35.95],'geo-water-label')+label('太平洋',[135.8,33.0],'geo-water-label')+label('瀬戸内海',[133.2,34.15],'geo-water-label')+label('中国',[133.0,35.02],'geo-region-label')+label('四国',[133.4,33.6],'geo-region-label')+label('近畿',[135.8,35.35],'geo-region-label')+label('九州',[130.7,32.5],'geo-region-label');
 svg+='</g></svg>';
 let mapMarkers='';
 for(const p of groups){const c=prefCenters.get(p);if(!c)continue;const [x,y]=project(c);bounds.set(p,{x:x-85,y:y-85,w:170,h:170});const list=all.filter(s=>s.pref===p),missing=list.filter(s=>!placed.has(s.key)&&visible(s));
   const bx=x+42,by=y+43;markerBounds.set('pref:'+p,{x:bx,y:by});
   for(const s of list){const pos=geoPosition(s);if(!pos){markerBounds.set(s.key,{x:bx,y:by});continue}const [mx,my]=project(pos),types=visibleTypes(s);markerBounds.set(s.key,{x:mx,y:my});if(!types.length)continue;
    mapMarkers+='<button class="geo-marker map-node '+(hubs.has(s.name)?'geo-hub':'geo-detail')+(nonProperty(s)?' geo-feature':'')+'" style="left:'+mx+'px;top:'+my+'px" data-map-key="'+esc(s.key)+'" title="'+esc(s.name+'（概略位置）')+'"><span class="geo-point">'+types.map(icon).join('')+'</span><span class="geo-name">'+esc(s.name)+'</span></button>';
   }
   if(missing.length)mapMarkers+='<button class="geo-cluster" data-geo-pref="'+esc(p)+'" style="left:'+bx+'px;top:'+by+'px" title="'+esc(p+'の未配置地点')+'">'+esc(p.replace('県','').replace('府',''))+' <b>+'+missing.length+'</b></button>';
 }
 world.innerHTML=svg+mapMarkers;
 geoSvg=world.querySelector('.geo-base');
 geoMarkers=[...world.querySelectorAll('[data-map-key],[data-geo-pref]')].map(el=>({el,b:markerBounds.get(el.dataset.mapKey||'pref:'+el.dataset.geoPref)}));
 $('mapPref').innerHTML='<option value="">都道府県へ移動</option>'+groups.map(p=>'<option value="'+esc(p)+'">'+esc(p)+'</option>').join('');
 updateCount();
}
function layout(){view.classList.toggle('geographic',isMapView());view.classList.toggle('schematic-map',mapMode==='schematic');if(isMapView())layoutGeo();else{geoSvg=null;geoMarkers=[];layoutDirectory()}}
function openCluster(p){hidePopup();selected='pref:'+p;$('mapPopupTitle').textContent=p+'の未配置地点';$('mapPopupPref').textContent='地点一覧';$('mapPopupBody').innerHTML='<p>個別位置は未確認です。地点名を選ぶと詳細が表示されます。</p><div class="geo-cluster-list">'+all.filter(s=>s.pref===p&&!placed.has(s.key)&&visible(s)).sort((a,b)=>a.name.localeCompare(b.name,'ja')).map(s=>'<button data-map-result="'+esc(s.key)+'">'+[...s.types].map(icon).join('')+' '+esc(s.name)+'</button>').join('')+'</div>';popup.hidden=false;positionPopup()}
function updateCount(){const items=all.filter(s=>(s.region<=4?'east':'west')===side&&visible(s));$('mapCount').textContent=items.length.toLocaleString('ja-JP')+'地点';renderSpecialCatalog()}
function renderSpecialCatalog(){const catalog=$('mapSpecialCatalog'),category=$('mapSpecialCategory').value;
 const source=all.filter(s=>(s.region<=4?'east':'west')===side&&nonProperty(s));
 const list=source.filter(s=>category==='all'||s.types.has(category)).sort((a,b)=>order[side].flat().indexOf(a.pref)-order[side].flat().indexOf(b.pref)||a.name.localeCompare(b.name,'ja'));
 $('mapOtherCount').textContent=source.length+'地点';$('mapSpecialResultCount').textContent=list.length+'地点';
 const groups=new Map();for(const s of list){if(!groups.has(s.pref))groups.set(s.pref,[]);groups.get(s.pref).push(s)}
 catalog.innerHTML=[...groups].map(([p,values])=>'<section class="map-catalog-group"><h4>'+esc(p)+'</h4><div class="map-catalog-grid">'+values.map(s=>'<button data-special-key="'+esc(s.key)+'" title="'+esc(s.name)+'"><span class="map-catalog-icons">'+[...s.types].filter(t=>t!=='property').map(icon).join('')+'</span><span>'+esc(s.name)+'</span>'+(!placed.has(s.key)?'<small>位置未確認</small>':'')+'</button>').join('')+'</div></section>').join('')||'<p>該当する登録地点はありません。</p>';
}
function updateTransform(){
 if(isMapView()&&geoSvg){
   const vw=view.clientWidth,vh=view.clientHeight;
   world.style.width=vw+'px';world.style.height=vh+'px';world.style.transform='none';
   // Render at viewport resolution with a fresh SVG projection, never scale a cached bitmap.
   geoSvg.setAttribute('viewBox',[-tx/scale,-ty/scale,vw/scale,vh/scale].join(' '));geoSvg.style.setProperty('--rail-r',(4/scale)+'px');
   const far=scale<.4,overview=scale<.6;
   world.classList.toggle('geo-overview',overview);world.classList.toggle('geo-far',far);world.classList.toggle('geo-rail-hidden',!geoRailVisible);world.classList.toggle('geo-close',scale>=1.2);
   for(const {el,b} of geoMarkers){if(!b)continue;const x=tx+b.x*scale,y=ty+b.y*scale;el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px';el.classList.toggle('geo-offscreen',x< -140||x>vw+140||y< -75||y>vh+75)}
 }else{world.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';}
 $('mapScale').textContent=Math.round(scale*100)+'%';
 if(selected)positionPopup()
}
function fit(){hidePopup();scale=Math.max(.12,Math.min(1,(view.clientWidth-24)/worldW,(view.clientHeight-24)/worldH));tx=(view.clientWidth-worldW*scale)/2;ty=(view.clientHeight-worldH*scale)/2;updateTransform()}
function zoom(factor,x=view.clientWidth/2,y=view.clientHeight/2){const old=scale;scale=Math.max(.12,Math.min(isMapView()?8:3,old*factor));tx=x-(x-tx)*scale/old;ty=y-(y-ty)*scale/old;updateTransform()}
function center(x,y,z=1){scale=Math.max(.12,Math.min(isMapView()?8:3,z));tx=view.clientWidth/2-x*scale;ty=view.clientHeight/2-y*scale;updateTransform()}
function positionPopup(){
 const b=markerBounds.get(selected);if(!b)return;
 const x=tx+b.x*scale,y=ty+b.y*scale,w=popup.offsetWidth,h=popup.offsetHeight;
 const left=Math.max(8,Math.min(view.clientWidth-w-8,x-w/2));
 const top=y+h+25<view.clientHeight?y+22:Math.max(8,y-h-22);
 popup.style.left=left+'px';popup.style.top=Math.max(8,Math.min(view.clientHeight-h-8,top))+'px';
 popup.style.setProperty('--popup-tip',Math.max(18,Math.min(w-18,x-left))+'px');
 popup.classList.toggle('above',top<y);
}
function hidePopup(){if(selected){world.querySelector('.map-node.selected')?.classList.remove('selected')}selected=null;popup.hidden=true}
function openPopup(s){
 hidePopup();selected=s.key;
 world.querySelectorAll('[data-map-key]').forEach(b=>{if(b.dataset.mapKey===s.key)b.classList.add('selected')});
 $('mapPopupTitle').textContent=s.name;$('mapPopupPref').textContent=s.pref;
 let output=isMapView()&&!placed.has(s.key)?'<p class="geo-note">個別の地理的位置は未確認です。</p>':'';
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
function defaultView(){hidePopup();if(isMapView()){fit();return;}const b=bounds.get(side==='east'?'宮城県':'大阪府');if(b)center(b.x+b.w/2,b.y+b.h/2,.95);else fit()}
function switchSide(s){if(!['east','west'].includes(s))return;side=s;document.querySelectorAll('[data-map-side]').forEach(b=>{b.classList.toggle('active',b.dataset.mapSide===side);b.setAttribute('aria-pressed',b.dataset.mapSide===side)});hidePopup();layout();defaultView();renderSearch()}
function locate(s){if(onlyOther&&!nonProperty(s)){onlyOther=false;$('mapOtherOnly').checked=false;}const target=s.region<=4?'east':'west';if(target!==side)switchSide(target);for(const t of s.types)filter.add(groupType(t));document.querySelectorAll('[data-map-filter]').forEach(b=>b.checked=filter.has(b.dataset.mapFilter));layout();const b=markerBounds.get(s.key);if(b){center(b.x,b.y,1.2);openPopup(s)}$('mapSearchResults').hidden=true}
function renderSearch(){const q=norm($('mapSearch').value);const el=$('mapSearchResults');if(!q){el.hidden=true;return}const results=all.filter(s=>norm([s.name,s.pref,...s.events.map(e=>e.name),...s.heroes.map(h=>h.name),...s.types].join(' ')).includes(q)).sort((a,b)=>Number(norm(b.name)===q)-Number(norm(a.name)===q));el.innerHTML=results.slice(0,25).map(s=>'<button data-map-result="'+esc(s.key)+'">'+esc(s.name)+' <small>'+esc(s.pref)+'</small></button>').join('')||'<p>該当する地点はありません。</p>';el.hidden=false}
document.querySelectorAll('[data-map-side]').forEach(b=>b.onclick=()=>switchSide(b.dataset.mapSide));
document.querySelectorAll('[data-map-filter]').forEach(b=>b.onchange=()=>{if(b.checked)filter.add(b.dataset.mapFilter);else filter.delete(b.dataset.mapFilter);hidePopup();layout();updateTransform()});
$('mapSearch').oninput=renderSearch;$('mapSearch').onkeydown=e=>{if(e.key==='Escape')$('mapSearchResults').hidden=true;if(e.key==='Enter'){const b=$('mapSearchResults').querySelector('[data-map-result]');if(b)locate(nodes.get(b.dataset.mapResult))}};
$('mapSearchResults').onclick=e=>{const b=e.target.closest('[data-map-result]');if(b)locate(nodes.get(b.dataset.mapResult))};
$('mapPref').onchange=()=>{const b=bounds.get($('mapPref').value);if(b){hidePopup();center(b.x+b.w/2,b.y+b.h/2,Math.min(1.35,(view.clientHeight-30)/b.h,(view.clientWidth-30)/b.w))}};
$('mapYear').onchange=()=>{$('mapYear').value=year();if(selected&&nodes.has(selected))openPopup(nodes.get(selected))};
$('mapOtherOnly').onchange=()=>{onlyOther=$('mapOtherOnly').checked;hidePopup();layout();updateTransform()};
$('mapSpecialCategory').onchange=renderSpecialCatalog;
$('mapSpecialCatalog').onclick=e=>{const b=e.target.closest('[data-special-key]');if(b){locate(nodes.get(b.dataset.specialKey));view.scrollIntoView({block:'nearest'})}};
$('mapRailVisibility').onchange=()=>{geoRailVisible=$('mapRailVisibility').checked;updateTransform()};
$('mapMode').onchange=()=>{mapMode=$('mapMode').value;hidePopup();layout();defaultView();$('mapGeoNote').hidden=mapMode!=='geo';$('mapRailLabel').hidden=!isMapView();$('mapSchematicNote').hidden=mapMode!=='schematic'};
$('mapPopupBody').onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-map-result]');if(b){const s=nodes.get(b.dataset.mapResult);if(s)openPopup(s)}};
$('mapPopupClose').onclick=hidePopup;$('mapZoomIn').onclick=()=>zoom(1.25);$('mapZoomOut').onclick=()=>zoom(.8);$('mapFit').onclick=fit;
view.addEventListener('wheel',e=>{if(e.target.closest('#mapPopup'))return;e.preventDefault();const r=view.getBoundingClientRect();zoom(Math.exp(-Math.max(-250,Math.min(250,e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?view.clientHeight:1)))*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
let drag=null,suppress=false;
view.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('#mapPopup'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,tx,ty,moved:false};suppress=false});
view.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)>5){drag.moved=true;view.setPointerCapture(e.pointerId);view.classList.add('dragging');hidePopup()}if(drag.moved){tx=drag.tx+dx;ty=drag.ty+dy;updateTransform()}});
function end(e){if(drag&&e.pointerId===drag.id){suppress=drag.moved;drag=null;view.classList.remove('dragging');if(view.hasPointerCapture(e.pointerId))view.releasePointerCapture(e.pointerId);setTimeout(()=>suppress=false,40)}}
view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);
view.addEventListener('click',e=>{if(suppress||e.target.closest('#mapPopup'))return;const b=e.target.closest('[data-map-key]');if(b)openPopup(nodes.get(b.dataset.mapKey));else {const c=e.target.closest('[data-geo-pref]');if(c)openCluster(c.dataset.geoPref);else hidePopup()}});
view.addEventListener('keydown',e=>{if(e.key==='Escape')hidePopup();else if(e.key==='+'||e.key==='=')zoom(1.25);else if(e.key==='-')zoom(.8)});
window.addEventListener('resize',()=>{if(loaded&&!$('stationMap').hidden)updateTransform()});
window.stationMap={open(){if(!loaded){loaded=true;$('mapYear').value=$('priceYear').value||1;layout();defaultView()}},getStats(){return {stations:all.length,geographic:placed.size,nonProperty:all.filter(nonProperty).length,nonPropertyPlaced:all.filter(s=>nonProperty(s)&&placed.has(s.key)).length,properties:all.filter(s=>s.properties.length).length,shops:all.filter(s=>s.shops).length,heroes:all.reduce((a,s)=>a+s.heroes.length,0),eventSites:all.filter(s=>s.events.length).length,heli:all.filter(s=>s.types.has('heli')).length}}};
})();
