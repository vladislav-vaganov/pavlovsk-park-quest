import assert from 'node:assert/strict'
import { gates, places, getRoute } from '../src/park.ts'

function metres(a, b) {
  const rad = Math.PI / 180
  const [lat1, lon1] = a.map(x => x * rad)
  const [lat2, lon2] = b.map(x => x * rad)
  const h = Math.sin((lat2 - lat1) / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2
  return 12_742_000 * Math.asin(Math.sqrt(h))
}

// Journal v1 stores IDs, not coordinates or numbers. Renaming one loses a saved mark.
const savedGates = ['marble', 'nikolay', 'palace', 'service-road', 'theatre']
const savedPlaces = `
  air-theatre apollo apollo-musagetes apollo-muses aviary birch-circle black-bridge
  botanical-pond cascade centaur-bridge central-rose-pond circles cold-bath dairy
  deer-bridge east-birch-view friendship frog-fountain garden golden-gates humpback-bridge
  iron-bridge izhora-gates lieven-column lime-alley lower-round-pond mausoleum old-chalet
  old-nursery-pond old-oak palace palace-stables parents pil-tower rose-cascade rose-pavilion
  rossi-pavilion round-hall ruin-cascade small-birch-circle south-birch-view staircase
  summer-theatre three-graces turkish-gazebo upper-rose-pond upper-round-pond visconti-bridge
  walking-square
`.trim().split(/\s+/)
assert.deepEqual(gates.map(g => g.id).sort(), savedGates)
assert.deepEqual(places.map(p => p.id).sort(), savedPlaces)
assert.deepEqual(new Set(gates.flatMap(g => g.stopIds)), new Set(savedPlaces))

for (const place of places) {
  assert.ok(place.title && place.mission && place.hint && place.story.length >= 2, place.id)
  assert.ok(place.sources.length && place.sources.every(url => new URL(url).protocol === 'https:'), place.id)
}

const riddles = new Set()
const answers = new Set()
for (const gate of gates) {
  const route = getRoute(gate)
  assert.ok(typeof gate.riddle === 'string' && gate.riddle.trim(), `${gate.name}: нужна загадка`)
  assert.match(gate.answer, /^[А-ЯЁ]+$/, `${gate.name}: ответ должен состоять из заглавных русских букв`)
  assert.equal(gate.answer.length, route.length, `${gate.name}: нужна одна буква на каждую остановку`)
  const riddle = gate.riddle.trim().toLowerCase()
  assert.ok(!riddles.has(riddle), `${gate.name}: загадка повторяется`)
  assert.ok(!answers.has(gate.answer), `${gate.name}: ответ повторяется`)
  riddles.add(riddle)
  answers.add(gate.answer)
  assert.ok(route.length >= 10 && route.length <= 15, gate.name)
  assert.equal(new Set(route.map(p => p.id)).size, route.length, gate.name)
  const radius = Math.max(...route.map(p => metres(gate.position, p.position)))
  assert.ok(radius <= 3000, gate.name)
  const { path } = gate
  assert.ok(Array.isArray(path) && path.length > 1, `${gate.name}: нет дорожек`)
  assert.deepEqual(path[0], gate.position, `${gate.name}: неверный старт`)
  assert.deepEqual(path.at(-1), gate.position, `${gate.name}: неверный финиш`)

  // Keep the first visit even if the walk returns along part of the same path.
  const firstVisit = new Map()
  let length = 0
  for (const [i, point] of path.entries()) {
    assert.ok(Array.isArray(point) && point.length === 2 && point.every(Number.isFinite),
      `${gate.name}: неверные координаты узла ${i}`)
    if (i > 0) {
      const step = metres(path[i - 1], point)
      assert.ok(step < 250, `${gate.name}: разрыв перед узлом ${i} (${Math.round(step)} м)`)
      length += step
    }
    const key = point.join(',')
    if (!firstVisit.has(key)) firstVisit.set(key, length)
  }
  assert.ok(length >= 1000, gate.name)
  let previous = 0
  for (const stop of route) {
    const distance = firstVisit.get(stop.position.join(','))
    assert.notEqual(distance, undefined, `${gate.name}: пропущено место «${stop.title}»`)
    assert.ok(distance >= previous, `${gate.name}: нарушен порядок у «${stop.title}»`)
    previous = distance
  }
  // The chosen direction must start no farther away than the reverse direction.
  const outward = firstVisit.get(route[0].position.join(','))
  assert.ok(outward <= length - previous + 1, `${gate.name}: проверьте направление обхода`)
  console.log(gate.name, { stops: route.length, radiusM: Math.ceil(radius), loopM: Math.floor(length) })
}
