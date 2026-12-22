import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { LocateFixed, Maximize, X } from 'lucide-react'
import { gates, type Gate, type Place } from './park'
import 'leaflet/dist/leaflet.css'
import './map.css'

type Props = {
  gate: Gate | null
  route: Place[]
  selected: string | null
  found: string[]
  onGate: (gate: Gate) => void
  onSelect: (id: string) => void
}

const gateIcon = L.divIcon({
  className: 'qm-gate',
  iconSize: [38, 38],
  html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <path d="M2 21h20M3 21V8h4v13m10 0V8h4v13M2 8h6m8 0h6M5 5v1m14-1v1M7 11a5 5 0 0 1 10 0M12 9v12m-5-8h10"/>
  </svg>`,
})

function stopIcon(number: number, active: boolean, done: boolean) {
  return L.divIcon({
    className: `qm-stop${active ? ' qm-active' : ''}${done ? ' qm-done' : ''}`,
    html: String(number),
    iconSize: [32, 32],
  })
}

// Keep the route at its true coordinates. Only move labels that would overlap.
function separate(points: L.Point[], size: L.Point) {
  const taken: L.Point[] = []
  for (const point of points) {
    let label = point
    const nearEdge = (p: L.Point) =>
      p.x < 22 || p.y < 22 || p.x > size.x - 22 || p.y > size.y - 28 ||
      (p.x > size.x - 75 && p.y < 160) || (p.x < 125 && p.y > size.y - 78)
    const onScreen = point.x >= 0 && point.x <= size.x && point.y >= 0 && point.y <= size.y
    for (let step = 1; taken.some(other => other.distanceTo(label) < 39) ||
      (onScreen && step < 60 && nearEdge(label)); step++) {
      const radius = 40 * Math.ceil(step / 12)
      const angle = step * Math.PI / 6
      label = point.add([Math.cos(angle) * radius, Math.sin(angle) * radius])
    }
    taken.push(label)
  }
  return taken
}

function overview(map: L.Map, points: L.LatLngTuple[]) {
  map.fitBounds(points, {
    paddingTopLeft: [42, 42], paddingBottomRight: [76, 65],
    maxZoom: 17, animate: false,
  })
}

export function QuestMap({ gate, route, selected, found, onGate, onSelect }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const instance = useRef<L.Map | null>(null)
  const location = useRef<L.CircleMarker | null>(null)
  const callbacks = useRef({ onGate, onSelect })
  const lastGate = useRef<string | undefined>(undefined)
  const pins = useRef<L.Marker[]>([])
  const [locating, setLocating] = useState(false)
  const [notice, setNotice] = useState('')
  const [tilesMissing, setTilesMissing] = useState(false)

  useEffect(() => { callbacks.current = { onGate, onSelect } }, [onGate, onSelect])

  useEffect(() => {
    const node = container.current!
    const map = L.map(node, { zoomControl: false, minZoom: 11, maxZoom: 19, scrollWheelZoom: false })
    instance.current = map
    L.control.zoom({ position: 'topright', zoomInTitle: 'Приблизить', zoomOutTitle: 'Отдалить' }).addTo(map)
    map.attributionControl.setPrefix(false)
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    })
    let loaded = false
    tiles.on('tileload', () => { loaded = true; setTilesMissing(false) })
    tiles.on('tileerror', () => { if (!loaded) setTilesMissing(true) })
    tiles.addTo(map)
    const resize = new ResizeObserver(() => map.invalidateSize())
    resize.observe(node)
    return () => {
      resize.disconnect()
      map.remove()
      instance.current = null
      location.current = null
      lastGate.current = undefined
    }
  }, [])

  useEffect(() => {
    const map = instance.current!
    const group = L.layerGroup().addTo(map)
    const items = gate ? [gate, ...route] : gates
    const positions = items.map(item => item.position)
    const key = gate?.id ?? 'all'
    if (lastGate.current !== key) {
      overview(map, positions)
      lastGate.current = key
      setNotice('')
    }
    if (gate) {
      const ring = [...positions, gate.position]
      L.polyline(ring, { color: '#fffaf0', weight: 6, opacity: 0.9, interactive: false }).addTo(group)
      L.polyline(ring, { color: '#b84d2d', weight: 3, dashArray: '5 8', interactive: false }).addTo(group)
    }
    const markers = items.map((item, index) => {
      const isGate = 'name' in item
      const label = isGate ? (gate ? 'Старт и финиш · ' : '') + item.name : index + '. ' + item.title
      const tip = document.createElement('span')
      tip.textContent = label
      const pin = L.marker(item.position, {
        icon: isGate ? gateIcon : stopIcon(index, false, false),
        title: label, zIndexOffset: isGate ? 500 : 0,
      }).bindTooltip(tip, { direction: 'top', offset: [0, -16], className: 'qm-tip' }).addTo(group)
      pin.getElement()?.setAttribute('aria-label', label)
      pin.on('click', () => {
        if (!isGate) callbacks.current.onSelect(item.id)
        else if (!gate) callbacks.current.onGate(item)
        else overview(map, positions)
      })
      return pin
    })
    pins.current = gate ? markers.slice(1) : []
    const leaders = L.layerGroup().addTo(group)
    function arrange() {
      leaders.clearLayers()
      const points = positions.map(p => map.latLngToContainerPoint(p))
      separate(points, map.getSize()).forEach((label, index) => {
        const coordinate = label === points[index] ? positions[index] : map.containerPointToLatLng(label)
        markers[index].setLatLng(coordinate)
        if (label !== points[index]) {
          L.polyline([positions[index], coordinate], {
            color: '#173f32', weight: 1.5, interactive: false,
          }).addTo(leaders)
        }
      })
    }
    function refit() {
      overview(map, positions)
      arrange()
    }
    arrange()
    map.on('zoomend', arrange)
    map.on('resize', refit)
    return () => {
      map.off('zoomend', arrange)
      map.off('resize', refit)
      group.remove()
    }
  }, [gate, route])

  useEffect(() => {
    route.forEach((place, index) => {
      const pin = pins.current[index]
      if (!pin) return
      const active = selected === place.id
      const done = found.includes(place.id)
      pin.setIcon(stopIcon(index + 1, active, done)).setZIndexOffset(active ? 1000 : 0)
      pin.getElement()?.setAttribute('aria-label', `${index + 1}. ${place.title}${done ? ', отмечено' : ''}`)
      pin.getElement()?.setAttribute('aria-pressed', String(active))
    })
  }, [gate, route, selected, found])

  useEffect(() => {
    const pin = pins.current.find(item => item.getElement()?.getAttribute('aria-pressed') === 'true')
    if (pin) instance.current?.panInside(pin.getLatLng(), { padding: [55, 55] })
  }, [selected])

  function locate() {
    const map = instance.current
    if (!map || !navigator.geolocation) {
      setNotice('Геолокация недоступна в этом браузере.')
      return
    }
    setNotice('')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (instance.current !== map) return
      setLocating(false)
      const point = L.latLng(coords.latitude, coords.longitude)
      if (gates.every(entry => point.distanceTo(entry.position) > 4000)) {
        setNotice('Вы далеко от парка. Попробуйте снова у входа.')
        return
      }
      location.current?.remove()
      location.current = L.circleMarker(point, {
        color: 'white', weight: 3, radius: 9, fillColor: '#2367c9', fillOpacity: 1,
      }).bindTooltip('Вы здесь').addTo(map)
      map.setView(point, Math.max(map.getZoom(), 16))
    }, error => {
      if (instance.current !== map) return
      setLocating(false)
      setNotice(error.code === 1 ? 'Разрешите доступ к геопозиции в браузере.' : 'Не удалось определить место. Попробуйте ещё раз.')
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 })
  }

  return <div className="quest-map">
    <div ref={container} className="qm-canvas" role="region" aria-label={gate ? 'Карта маршрута' : 'Карта входов в парк'} />
    <button className="qm-overview" type="button" aria-label="Показать всю карту парка" title="Обзор"
      onClick={() => overview(instance.current!, (gate ? [gate, ...route] : gates).map(item => item.position))}>
      <Maximize size={18} />
    </button>
    <button className="qm-locate" type="button" onClick={locate} disabled={locating}>
      <LocateFixed size={18} /> {locating ? 'Ищу…' : 'Где я'}
    </button>
    {(notice || tilesMissing) && <div className="qm-notice" role="status">
      {notice || 'Фон карты не загрузился. Метки доступны.'}
      <button type="button" aria-label="Закрыть сообщение" onClick={() => { setNotice(''); setTilesMissing(false) }}><X size={16} /></button>
    </div>}
  </div>
}
