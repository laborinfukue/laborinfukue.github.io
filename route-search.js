// Count each roll once, even when several different walks reach the goal.
function tripOdds(graph, start, goal) {
  const distance = new Int32Array(graph.length).fill(-1)
  distance[start] = 0
  const queue = [start]
  for (const v of queue) {
    if (v === goal) break
    for (const u of graph[v]) {
      if (distance[u] !== -1) continue
      distance[u] = distance[v] + 1
      queue.push(u)
    }
  }
  const totals = []
  // Keep the incoming direction to prevent a U-turn at a junction.
  let states = new Map([[start, new Set([-1])]])
  for (let step = 1; step <= 60; step++) {
    const following = new Map()
    for (const [v, from] of states) {
      for (const u of graph[v]) {
        if (graph[v].length > 1 && from.size === 1 && from.has(u)) continue
        if (!following.has(u)) following.set(u, new Set())
        following.get(u).add(v)
      }
    }
    if (following.has(goal)) {
      totals.push(step)
    }
    states = following
  }
  return {distance: distance[goal], totals}
}

function movementCard(name, dice) {
  let ways = [1]
  for (let d = 0; d < dice; d++) {
    const counts = Array(ways.length + 6).fill(0)
    ways.forEach((count, i) => {
      for (let face = 1; face <= 6; face++) counts[i + face] += count
    })
    ways = counts
  }
  return {name, dice, ways}
}

const movementCards = [
  ['通常',1], ['急行',2], ['特急',3], ['新幹線',5],
  ['のぞみ',6], ['はやぶさ',7], ['リニア',10]
].map(([name, dice]) => movementCard(name, dice))

function renderOdds(odds) {
  const cards = movementCards.map(({name, dice, ways}) => {
    const totals = odds?.totals.filter(sum => ways[sum])
    const hits = totals?.reduce((sum, value) => sum + ways[value], 0)
    const percent = odds ? 100 * hits / 6 ** dice : 0
    const display = !odds ? '—' : percent > 0 && percent < .05 ? '&lt;0.1' :
      percent < 100 && percent >= 99.95 ? '&gt;99.9' : percent.toFixed(1)
    return `<li class="moveOdds"><b>${name}</b><small>サイコロ${dice}個</small>
      <strong>${display}<small>%</small></strong>
      <i aria-hidden="true"><span style="width:${percent}%"></span></i></li>`
  }).join('')
  return `<div class="oddsHead">次のターンの到着確率<b>${odds ? '最短 ' + odds.distance + ' マス' : ''}</b></div>
    <ul class="oddsList">${cards}</ul>
    ${odds ? '<details><summary>到着できる出目の合計</summary>' + (odds.totals.join('・') || '該当なし') + '</details>' : ''}`

}

function createRouteSearch(map, label, title, focus) {
  const byId = id => document.getElementById(id)
  const panel = byId('routeInfo')
  const fields = [byId('origin'), byId('destination')]
  const clear = fields.map(field => field.nextElementSibling)
  const result = byId('tripResult')
  const hint = byId('routeHint')
  const selections = new WeakMap()
  let active = false, trip
  const cache = new WeakMap()

  function paint() {
    map.querySelectorAll('[data-trip]').forEach(el => el.remove())
    if (!active || !trip) return
    trip.points.forEach((n, i) => {
      if (!n) return
      const color = i ? '#cb4816' : '#00766b'
      map.insertAdjacentHTML('beforeend', `<g data-trip transform="translate(${n.x} ${n.y})" pointer-events="none">
        <circle r="20" fill="none" stroke="white" stroke-width="8"/>
        <circle r="20" fill="none" stroke="${color}" stroke-width="5"/></g>`)
    })
  }
  function update() {
    if (!active || !trip) return
    const [a, b] = trip.points
    fields.forEach((button, i) => {
      const n = trip.points[i]
      clear[i].hidden = !n
      button.setAttribute('aria-pressed', trip.edit === i)
      button.querySelector('strong').textContent = !n ? '未選択' :
        n.name === n.t ? title(n) : label(n)
    })
    hint.textContent = '地図または駅名検索で' + (trip.edit ? '目的地' : '現在地') + 'を選択'
    let odds
    if (a && b) {
      if (cache.get(a)?.goal !== b) cache.set(a, {goal:b, ...tripOdds(trip.graph,a.i,b.i)})
      odds = cache.get(a)
      hint.textContent = '' + (trip.edit ? '目的地' : '現在地') + 'を変更できます。'
    }
    result.innerHTML = renderOdds(odds)
    paint()
  }
  fields.forEach((button, i) => button.onclick = () => {
    trip.edit = i
    if (trip.points[i]) focus(trip.points[i])
    update()
  })
  byId('resetTrip').onclick = () => {
    trip.points = [null, null]
    trip.edit = 1
    update()
  }
  clear.forEach((button, i) => button.onclick = () => {
    trip.points[i] = null
    trip.edit = i
    update()
    fields[i].focus({preventScroll:true})
  })
  return {
    get active() { return active },
    toggle(value) {
      active = value
      panel.hidden = !active
      byId('stationMap').classList.toggle('searching', active)
      if (active) update()
      else paint()
    },
    region(data) {
      if (!selections.has(data)) {
        const graph = data.nodes.map(() => [])
        for (const [a, b] of data.edges) {
          graph[a.i].push(b.i)
          graph[b.i].push(a.i)
        }
        selections.set(data, {graph, points: [null, null], edit: 1})
      }
      trip = selections.get(data)
      update()
    },
    pick(n) {
      if (n === trip.points[1 - trip.edit]) {
        hint.textContent = '現在地と目的地には別のマスを選んでください。'
        return
      }
      trip.points[trip.edit] = n
      trip.edit = trip.points[1] ? 0 : 1
      update()
    },
    paint
  }
}
