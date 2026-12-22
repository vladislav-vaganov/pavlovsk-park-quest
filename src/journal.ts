import { useState, useEffect } from 'react'
import { gates, places } from './park'
import { species } from './species'

type Journal = { gate: string | null, selected: string | null, found: string[], seen: string[] }
const empty: Journal = { gate: null, selected: null, found: [], seen: [] }
const key = 'pavlovsk-park-quest:journal:v1'

function validIds(input: unknown, catalog: readonly {id: string}[]) {
  return catalog.filter(item => Array.isArray(input) && input.includes(item.id)).map(item => item.id)
}

function readJournal(): Journal {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}')
    const gate = gates.find(item => item.id === data.gate)
    return {
      gate: gate?.id ?? null,
      selected: gate?.stopIds.find(id => id === data.selected) ?? null,
      found: validIds(data.found, places),
      seen: validIds(data.seen, species),
    }
  } catch { return empty }
}

export function useJournal() {
  const [journal, update] = useState(readJournal)
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(journal)) } catch { /* Continue in memory. */ }
  }, [journal])
  function toggle(collection: 'found' | 'seen', id: string) {
    update(prev => {
      const ids = prev[collection]
      return { ...prev, [collection]: ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id] }
    })
  }
  return { journal, update, toggle, reset: () => update(empty) }
}
