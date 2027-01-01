(() => {
  const common = '東西共通', east = '東日本', west = '西日本'
  const records = []
  function add(group, name, condition, effect, source = 4381, area = common, mode = '', aliases = '') {
    records.push({group, name, area, mode, source, aliases, lines:[['発生条件',condition],['効果',effect]]})
  }
  const milestones = '記録・達成', travel = '移動・停車', season = '季節・災害', business = '経営・資金', cards = 'カード'
  const normal = 'いつもの桃鉄'
  add(milestones,'記念仙人｜県庁所在地','県庁所在地にある駅のうち、合計15か所に停車する。','千載一遇カードを1枚獲得。','card/892')
  add(milestones,'記念仙人｜スリの銀次の被害','スリの銀次による1回の被害額が10億円以上・100億円以上・1,000億円以上の各条件を最初に満たした社長が対象。複数回の被害の合計では判定しない。','パトカードを受け取る。',346)
  add(milestones,'記念仙人｜物件購入','全員の物件購入数の合計が次の件数に達する。','100件目・300件目はのぞみカード、200件目はスペシャルカード、500件目はぴったりカード、1,000件目はリニアカード。')
  add(milestones,'記念仙人｜カード駅','黄マスへの停車回数が各回数に最初に達した社長が対象。','10回は新幹線カード（1人プレイでは新幹線周遊カード）、30回はのぞみ周遊カード、50回ははやぶさ周遊カード、100回はリニア周遊カード。')
  add(milestones,'記念仙人｜農林物件','農林物件の所有数が50件・100件・200件にそれぞれ最初に達した社長が対象。','現金を獲得。')
  add(milestones,'記念仙人｜独占都市','自分の独占駅数が次の駅数に達する。','30駅・50駅は物件飛び周遊カード、100駅は強奪飛び周遊カード、300駅はリニア周遊カード・スペシャルズカード・ぴったりカードの3枚、400駅はキングに！カード、500駅は九死に一生カード。')
  for (const [amount, awards] of [
    ['10億','特急周遊・ダビング・物件飛び・ぶっとび周遊'],
    ['100億','新幹線周遊・ぶっとび周遊・千載一遇・物件飛び'],
    ['1000億','新幹線周遊・のぞみ周遊・千載一遇・はやぶさ周遊・パト'],
    ['1兆','リニア・物件飛び・銀河鉄道・絶好調・パト']
  ]) {
    add(milestones,'総資産'+amount+'円突破一番乗り','全社長の中で最初に総資産が'+amount+'円を突破する。持ち金以外の資産も含む。',awards.split('・').map(x=>x+'カード').join('、')+'の中から1枚を獲得。',4381,common,amount==='10億'?normal:'')
  }
  add(travel,'スリの銀次','持ち金が1億円以上で、青マス・赤マス・黄マス・ナイスカード駅・カード売り場駅のいずれかに止まると一定確率で出現。8年目以降の4月に当たり年になると、次の決算まで出現率が上がり、物件駅も対象になる。','被害額は持ち金 × 25％・50％・100％のいずれか。パトカードを持っていれば防げる。',346)
  add(travel,'テッテケテー','4年目4月以降、自分は目的地まで30マス以上、他の社長のうち誰かは12マス以内にいるときに低確率で発生。','サイコロで5か6を出すと、目的地まで残り7〜15マスの地点に移動できる。',4381,common,normal)
  add(travel,'ともちゃわわ～ん','赤マスに止まったときに低確率で出現。','サイコロで5か6を出すと進行形カードの効果で移動できる。1〜4でも赤マスの支払いは免除される。')
  add(travel,'電車伝助','11年目4月以降、青・赤・黄マスに止まると一定確率で発生。桃鉄3年決戦！では年数不問。','追加でサイコロを振り、その出目の分だけ移動する。')
  add(travel,'海上渦潮と潜水艦','因島の歴史ヒーロー「村上水軍」を仲間にして、福良と鳴門の間にある海上渦潮駅に止まる。','海中の宝箱駅で現金とカードを獲得。現金は3億5,000万円 × 年数。各宝箱は1回限り。',575,west)
  add(cards,'きのこガール','6年目4月以降、手持ちカードが4枚以下のときに黄マスに止まると低確率で出現。','カード袋が満杯になるまで空き枠にカードを補充してくれる。',4381,common,normal)
  const monopoly = 'カード袋に空きがあり、貧乏神・おいどん・シーサーが付いていない状態で、自分の独占駅に止まると低確率で発生。'
  const monopolyMode = 'いつもの桃鉄・桃鉄3年決戦！'
  for (const region of [east,west]) {
    const middle = region === east ? 'はやぶさ周遊カード' : 'リニア周遊カード'
    const late = region === west ? '、プラチナカード' : ''
    records.push({group:cards,name:'独占都市でカード入手｜目的地以外',area:region,mode:monopolyMode,aliases:'独占駅',lines:[
      ['発生条件',monopoly],
      ['効果','候補から1枚獲得。どの年も期間延長カード、パトカード、シルバーカード、ゴールドカードが候補。以下のカードも年数に応じて加わる。'],
      ['31年目まで','はやぶさ周遊カード、のぞみ周遊カード'],
      ['32〜63年目',middle+'、スペシャルズカード'],
      ['64年目以降','リニア周遊カード、強奪飛び周遊カード、☆飛び周遊カード'+late]
    ]})
  }
  add(cards,'独占都市でカード入手｜目的地','目的地が自分の独占駅のとき。'+monopoly,'スペシャルカード、期間延長カード、ゴールドカード、サミットカード、東京カード（ブックマークカード）のいずれか1枚を獲得。','TIGの記録2',east,monopolyMode)
  add(cards,'幸福な王子','8年目4月以降に登場。譲渡可能なカードを持ち、青・赤・黄マス、ナイスカード駅、カード売り場駅に止まると遭遇することがある。桃鉄3年決戦！では年数不問。','渡せる手持ちカードから1枚を選び、他の社長に譲る。')
  add(cards,'運命の女神','3年目の7月か8月に最下位の社長に高確率で発生。','借金があれば持ち金が0円に戻り、さらに3〜5枚のカードを獲得。候補は新幹線、のぞみ、エンジェル、サミット、シュレッダー、刀狩り、ぴったり、千載一遇、テレポートの各カード。',4381,common,'3年決戦限定')
  add(cards,'ダイヤ改正','16・36・56・76年目の10月に告知される。','翌年4月からカードの価格が改正前の2倍になる。',4381,common,normal)
  add(season,'北海道の豪雪','11月に北海道で発生することがある。対象は陸上のみ。初回は全社長にラッセル車カードが1枚ずつ配られる。','6・18・30か月のいずれかの期間、対象地域で各サイコロの出目が1か2に限られる。複数個振る場合も同様。豪雪地帯で目的地に到着すると援助金が5倍になる。',377,east,normal)
  add(season,'冬の福の神','12月〜2月に赤マスに止まると低確率で出現。','赤マスの支払いが免除され、スロットの結果に応じて臨時収入を獲得。')
  add(season,'花粉飛散の季節','16年目以降の2月に低確率で発生。','2〜4月は全社長がカードを使えず、サイコロも小さい目が出やすくなる。絶好調の社長はその状態が解除される。',4381,common,normal)
  add(season,'台風','16年目以降の7〜10月が発生時期。進路上で購入済みの対象物件が東日本で5件以上、西日本で10件以上あると一定確率で発生。桃鉄3年決戦！では年数不問。','台風が通過した地域の物件に被害が出る。該当物件を持つ社長の持ち金が減る。')
  add(season,'線状降水帯','5年目以降の6〜8月が発生時期。対象駅で購入済みの物件が5件以上あると発生の可能性がある。桃鉄3年決戦！では年数不問。','豪雨によって対象都市の周辺に被害が及び、被災物件の所有者に支払いが発生する。')
  add(season,'火山噴火','東日本では対象駅が1駅以上独占されている場合、西日本では噴火範囲で計8件以上の物件が購入されている場合に発生することがある。1ゲーム最大3回。','被害は物件単位で計算される。範囲内に複数の物件を持っていれば、それぞれについて持ち金を失う。')
  add(business,'千両箱','3年目以降、青・赤・黄マスまたはナイスカード駅に止まった後に低確率で発生。','臨時収入は4,000万円 × 出目の合計。サイコロは年数に応じて1〜20個。',4381,common,normal)
  records.push({group:business,name:'持ち金2倍マン',area:common,mode:'いつもの桃鉄・桃鉄3年決戦！',lines:[
    ['発生条件','15年目までに全員の目的地到着回数が合計3回以上で、自分の持ち金が次の範囲にあると一定確率で発生。'],
    ['1〜7年目','1,000万円以上、5億円以下'],
    ['8〜15年目','3,000万円以上、10億円以下'],
    ['効果','持ち金が通常は2倍、まれに4倍・8倍・16倍になる。']
  ]})
  add(business,'公的資金の導入','借金が100億円を超えた社長のターン終了時に一定確率で発生。','借金が解消され、持ち金が0円に戻ったうえで追加の資金を受け取る。',4381,common,normal)
  add(business,'助成金','30年目4月の時点で所有物件が0件の社長が対象。','対象の社長に100億円が支給される。',4381,common,normal)
  add(business,'会社情報の確認','11年目4月以降、持ち金が15億円以上あると高確率で提案される。','10億円で他の社長の会社情報を閲覧できる。断った場合は2年後に再提案され、2回断ると終了。',4381,common,normal)
  add(business,'キングボンビーの金庫','83年目3月以降、東日本は天塩付近、西日本は徳之島付近の設置候補の赤マスから20マス以内に誰もいないと高確率で発生。1ゲームに1回まで。','金庫のマスに止まると入手でき、受取額は5〜10兆円。イベント中は貧乏神がキングボンビーに変身しやすい。',4381,common,normal)
  add(business,'みらい駅への投資','75年目4月、品川の北に「F」の駅が出現。神奈川県の物件駅「みらい」とは別。1口1000億円で全社長合計40口まで投資できる。','80年目10月に完成。年間収入は投資額 ×（投資口数 × 1％）。40口なら年間1兆6,000億円。',4050,east,normal)

  add(travel,'会社発祥の地と里帰り','8年目4月以降、発祥の地を尋ねられたら物件駅を1つ選ぶ。以後、里帰りカードでその駅へ移動できる。','発祥の地に停車するとカードを1枚獲得。持ち金がマイナスなら0円に戻る。久しぶりに帰ったときは里帰りカードをもらえることもある。',2435,common,normal)
  add(travel,'観音寺銭形','香川県の観音寺駅に止まると低確率で発生。','1〜4か月にわたって臨時収入が入る。長く続く場合は最大8か月。',4381,west)
  add(business,'本社ビル','東日本では新国会議事堂、西日本では岡山の桃太郎ランドを所有した後、4月を迎える。','本社ビルを建てられる。',4381,common,normal)
  add(business,'専用ヘリの購入','東日本では新国会議事堂、西日本では桃太郎ランドの所有が必要。持ち金3兆円以上でカードバンク駅用、20兆円以上でカード売り場駅用を高確率で提案される。','専用ヘリの購入を提案される。同じ提案を3回断るとそのゲーム中は再提案されない。',4381,common,normal)
  add(business,'創業100周年記念','1年目に買った物件を売却・譲渡せず、所有したまま100年目に入る。','100年目に毎月、臨時収入が入る。',4381,common,normal)
  add(season,'豊作・凶作','水田系の物件を持って9月を迎えると低確率で発生。','豊作なら臨時収入が入り、凶作なら被害額が持ち金から引かれる。')
  add(business,'農林物件の再開発','総資産ランキングが2位以下で、農林物件を持っている社長に低確率で発生。','対象の農林物件を通常価格の数倍で売る機会が得られる。')

  // Share the station descriptions with the map so corrections appear in both views.
  const both = new Set(['おいどん','温泉ベスト4','紅葉前線','桜前線','農林から小判'])
  const western = new Set(['五大牛','五大城','京都三大祭り','鉱山から金銀','人気水族館','だんじり祭り','世界最古の企業','宮大工','デビキラー','通信販売会社','忍者のっとりクン','ボムシュレッダー','桃太郎ランド','ロケット打ち上げ'])
  for (const [stations,name,...details] of window.STATION_MAP_INFO.events) {
    if (name === '桜前線' || name === '紅葉前線') {
      const spring = name === '桜前線'
      details[0] = spring
        ? '時期 東日本は1〜5月（初回は河津のみ）、西日本は1・3・4月（初回は那覇のみ）。'
        : '時期 東日本は9〜11月（初回は上川のみ）、西日本は11〜12月（初回は京都のみ）。'
      details.unshift('条件 10年目以降、対象物件を所有していると一定確率で発生。桃鉄3年決戦！では年数不問。')
      details.push('効果 対象物件の所有数が多いほど臨時収入が増える。')
    }
    const area = both.has(name) ? common : western.has(name) ? west : east
    const lines = details.map(line => {
      const i = line.indexOf(' ')
      const label = line.slice(0,i)
      const value = line.slice(i+1)
      if (label === '達成' && ['五大牛','五大城','八大市場'].includes(name)) return [label,value.replace('集めると賞金を獲得。','集める。')]
      return [label,label === "報酬" ? value.replace(/獲得。(?:使うと|カード売り場で売却).*$/,"獲得。") : value]
    })
    if (name === '五大牛' || name === '五大城' || name === '八大市場') {
      lines.push(['1位賞金','達成した年の目的地到着金 × 10'])
      if (name !== '八大市場') lines.push(['2位賞金','達成した年の目的地到着金 × 5。3位以降は賞金なし。'])
    }
    lines.push(['関連駅',stations.replace('松阪 松坂','松阪').split(' ').join('・')])
    records.push({group:'駅・物件',name,area,lines,source:4549})
  }

  const query = document.getElementById('eventQuery')
  const area = document.getElementById('eventArea')
  const kind = document.getElementById('eventKind')
  const list = document.getElementById('eventList')
  const count = document.getElementById('eventCount')
  const years = document.getElementById('eventYears')
  const periods = [[1,100],[1,16],[17,36],[37,56],[57,76],[77,100]]
  let selected = 0
  // 発生時期と選択期間が一部でも重なるイベントを表示する。
  const windows = {
    テッテケテー:[4],電車伝助:[11],きのこガール:[6],幸福な王子:[8],運命の女神:[3,3],
    花粉飛散の季節:[16],台風:[16],線状降水帯:[5],千両箱:[3],持ち金2倍マン:[1,15],
    助成金:[30,30],会社情報の確認:[11],キングボンビーの金庫:[83],みらい駅への投資:[75,75],
    会社発祥の地と里帰り:[8],創業100周年記念:[100,100],桜前線:[10],紅葉前線:[10],
    八大市場:[55],五大牛:[55,55],五大城:[65,65],おわら風の盆:[30,63],銀座の画廊:[40,63],
    関ヶ原ミュージアム:[32],恐竜の逆襲:[50],新国会議事堂:[70,70],京都三大祭り:[5],
    世界最古の企業:[40],ロケット打ち上げ:[32]
  }
  function inPeriod(name) {
    const [from,to] = periods[selected]
    if (name === 'ダイヤ改正') return [16,36,56,76].some(y=>from<=y && y<=to)
    if (name === '温泉ベスト4') return from<=35 && to>=30
    const [start,end=100] = windows[name] || [1]
    return start<=to && end>=from
  }
  periods.forEach(([from,to],i)=>{
    const button = document.createElement('button')
    button.className = 'price-tier'
    button.textContent = i ? from+'〜'+to+'年目' : '全年数'
    button.onclick = ()=>{ selected=i; renderEvents() }
    years.append(button)
  })
  const readings = {
    記念仙人:'きねんせんにん',総資産:'そうしさん',スリの銀次:'すりのぎんじ',
    電車伝助:'でんしゃでんすけ',海上渦潮と潜水艦:'かいじょううずしおとせんすいかん',
    独占都市でカード入手:'どくせんとしでかーどにゅうしゅ',幸福な王子:'こうふくなおうじ',
    運命の女神:'うんめいのめがみ',ダイヤ改正:'だいやかいせい',北海道の豪雪:'ほっかいどうのごうせつ',
    冬の福の神:'ふゆのふくのかみ',花粉飛散の季節:'かふんひさんのきせつ',台風:'たいふう',
    線状降水帯:'せんじょうこうすいたい',火山噴火:'かざんふんか',千両箱:'せんりょうばこ',
    持ち金2倍マン:'もちがねにばいまん',公的資金の導入:'こうてきしきんのどうにゅう',助成金:'じょせいきん',
    会社情報の確認:'かいしゃじょうほうのかくにん',キングボンビーの金庫:'きんぐぼんびーのきんこ',
    みらい駅への投資:'みらいえきへのとうし',会社発祥の地と里帰り:'かいしゃはっしょうのちとさとがえり',
    観音寺銭形:'かんおんじぜにがた',本社ビル:'ほんしゃびる',専用ヘリの購入:'せんようへりのこうにゅう',
    創業100周年記念:'そうぎょうひゃくしゅうねんきねん','豊作・凶作':'ほうさくきょうさく',
    農林物件の再開発:'のうりんぶっけんのさいかいはつ',芭蕉の句:'ばしょうのく',八大市場:'はちだいしじょう',
    五大牛:'ごだいぎゅう',五大城:'ごだいじょう',温泉ベスト4:'おんせんべすとふぉー',
    紅葉前線:'こうようぜんせん',桜前線:'さくらぜんせん',農林から小判:'のうりんからこばん',
    アニメ人気:'あにめにんき',大雪で臨時収入:'おおゆきでりんじしゅうにゅう',おわら風の盆:'おわらかぜのぼん',
    ガチンコ号:'がちんこごう',銀座の画廊:'ぎんざのがろう',札幌雪まつり:'さっぽろゆきまつり',
    東北の祭り:'とうほくのまつり',日本一暑い町:'にほんいちあついまち',関ヶ原ミュージアム:'せきがはらみゅーじあむ',
    鹿嶋市の由来:'かしましのゆらい',サツマイモ畑:'さつまいもばたけ',ギャンブル街道:'ぎゃんぶるかいどう',
    小江戸:'こえど',函館ハコダディ:'はこだてはこだでぃ',宝石工場:'ほうせきこうじょう',ギョーザ戦争:'ぎょーざせんそう',
    浦和駅クイズ:'うらわえきくいず',徳川将軍クイズ:'とくがわしょうぐんくいず',宮沢賢治クイズ:'みやざわけんじくいず',
    恐竜の逆襲:'きょうりゅうのぎゃくしゅう',新国会議事堂:'しんこっかいぎじどう',前髪垂れ男:'まえがみたれおとこ',
    京都三大祭り:'きょうとさんだいまつり',鉱山から金銀:'こうざんからきんぎん',人気水族館:'にんきすいぞくかん',
    だんじり祭り:'だんじりまつり',世界最古の企業:'せかいさいこのきぎょう',通信販売会社:'つうしんはんばいがいしゃ',
    忍者のっとりクン:'にんじゃのっとりくん',桃太郎ランド:'ももたろうらんど',ロケット打ち上げ:'ろけっとうちあげ'
  }
  const normalize = text => text.normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/g, c=>String.fromCharCode(c.charCodeAt(0)-96))
    .replace(/ぷらす駅/g,'青マス')
    .replace(/まいなす駅/g,'赤マス').replace(/かーど駅/g,'黄マス')
    .replace(/[,、・\s]/g,'')
  for (const group of new Set(records.map(item=>item.group))) kind.add(new Option(group,group))
  for (const item of records) {
    item.searchName = normalize(item.name)
    const title = item.name.split('｜')[0]
    item.reading = title.startsWith('総資産') ? readings.総資産 : readings[title] || item.searchName
    item.index = normalize([item.name,item.reading,item.area,item.group,item.mode,item.aliases,...item.lines.flat()].join(' '))
  }
  function renderEvents() {
    Array.from(years.children).forEach((button,i)=>{
      button.classList.toggle("active",i===selected)
      button.setAttribute("aria-pressed",String(i===selected))
    })
    const [prefix,...terms] = query.value.trim().split(/\s+/).map(normalize)
    const matches = records.filter(item =>
      inPeriod(item.name) &&
      (!area.value || item.area===common || item.area===area.value) &&
      (!kind.value || item.group===kind.value) &&
      (item.searchName.startsWith(prefix) || item.reading.startsWith(prefix)) && terms.every(term=>item.index.includes(term)))
    count.textContent = matches.length + ' 件 / 全 ' + records.length + ' 件'
    list.innerHTML = matches.map(({name,group,area,mode,lines}) => {
      return `<article class="eventEntry">
        <div><div class="eventTags"><span>${esc(area)}</span>${esc(group)}</div>
        <h3>${esc(name)}</h3>${mode ? '<small>'+esc(mode)+'</small>' : ''}</div>
        <dl>${lines.map(([key,value])=>`<dt>${esc(key)}</dt><dd>${esc(value)}</dd>`).join('')}</dl>
      </article>`
    }).join('') || '<p>該当するイベントがありません。検索語を減らすか、絞り込みを解除してください。</p>'
  }
  query.oninput = area.onchange = kind.onchange = renderEvents
  document.getElementById('eventReset').onclick = () => {
    selected = 0
    query.value = area.value = kind.value = ''
    renderEvents()
    query.focus()
  }
  renderEvents()
})()
