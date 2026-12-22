import assert from 'node:assert/strict'
import { gates, places, getRoute } from '../src/park.ts'

function metres(a, b) {
  const rad = Math.PI / 180
  const [lat1, lon1] = a.position.map(x => x * rad)
  const [lat2, lon2] = b.position.map(x => x * rad)
  const h = Math.sin((lat2 - lat1) / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2
  return 12_742_000 * Math.asin(Math.sqrt(h))
}

// Held–Karp with a fixed first stop. Only run this in the checks, never on a visitor's device.
// The metric is a lower bound: bends in trails and detours to bridges add to a walk.
function bestLoop(gate, route) {
  const distances = route.map(from => route.map(to => metres(from, to)))
  const n = route.length
  const memo = new Float64Array(n * (1 << n))
  function remaining(last, todo) {
    if (!todo) return metres(route[last], gate)
    const key = todo * n + last
    if (memo[key]) return memo[key]
    let best = Infinity
    for (let next = 1; next < n; next++) {
      if (todo & (1 << next)) {
        best = Math.min(best, distances[last][next] + remaining(next, todo ^ (1 << next)))
      }
    }
    memo[key] = best
    return best
  }
  return metres(gate, route[0]) + remaining(0, (1 << n) - 2)
}

assert.equal(gates.length, 5)
assert.equal(new Set(gates.map(g => g.id)).size, gates.length)
assert.equal(places.length, 49)
assert.equal(new Set(places.map(p => p.id)).size, places.length)
assert.deepEqual(new Set(gates.flatMap(g => g.stopIds)), new Set(places.map(p => p.id)))

for (const place of places) {
  assert.ok(place.title && place.mission && place.hint && place.story.length >= 2, place.id)
  assert.ok(place.sources.length && place.sources.every(url => new URL(url).protocol === 'https:'), place.id)
}

for (const gate of gates) {
  const route = getRoute(gate)
  assert.ok(route.length >= 10 && route.length <= 15, gate.name)
  assert.equal(new Set(route.map(p => p.id)).size, route.length, gate.name)
  const radius = Math.max(...route.map(p => metres(gate, p)))
  assert.ok(radius <= 3000, gate.name)
  assert.equal(metres(gate, route[0]), Math.min(...places.map(p => metres(gate, p))), gate.name)
  const walk = [gate, ...route, gate]
  const length = walk.slice(1).reduce((total, point, index) => total + metres(walk[index], point), 0)
  assert.ok(length >= 1000, gate.name)
  assert.ok(Math.abs(length - bestLoop(gate, route)) < 0.01, gate.name)
  console.log(gate.name, { stops: route.length, radiusM: Math.ceil(radius), loopM: Math.floor(length) })
}
