import { useState } from 'react'
import { ArrowUpRight, Check, Circle, Leaf } from 'lucide-react'
import { species, sheets, type Species } from './species'
import './nature.css'

const filters = ['Все', 'Растения', 'Звери', 'Птицы', 'Мои находки'] as const
type Filter = (typeof filters)[number]

function Plate({ item }: {item: Species}) {
  const [width, height] = sheets[item.sheet]
  const [x, y, w, h] = item.bounds
  return (
    <div className="atlas-plate" role="img" aria-label={`Иллюстрация — ${item.name}`}>
      <div style={{
        aspectRatio: `${w} / ${h}`,
        width: `${Math.min(100, 80 * w / h)}%`,
        backgroundImage: `url("${import.meta.env.BASE_URL}guide/${item.sheet}.jpg")`,
        backgroundSize: `${width / w * 100}% ${height / h * 100}%`,
        backgroundPosition: `${x / (width - w) * 100}% ${y / (height - h) * 100}%`,
      }} />
    </div>
  )
}

export function Nature({ seen, onToggle }: { seen: string[], onToggle: (id: string) => void }) {
  const [filter, setFilter] = useState<Filter>('Все')
  const finds = species.filter(item => seen.includes(item.id))
  const visible = filter === 'Мои находки' ? finds
    : species.filter(item => filter === 'Все' || item.group === filter)

  return (
    <section id="nature" className="atlas" aria-labelledby="atlas-heading">
      <div className="atlas-title">
        <h2 id="atlas-heading">Природа парка</h2>
        <span role="status"><Leaf size={17} aria-hidden /> Найдено {finds.length} из {species.length}</span>
      </div>
      <p className="atlas-intro">Сравнивай свои находки с рисунками и отмечай, кого удалось встретить. Оставляй растения на месте и наблюдай за животными издалека.</p>
      <div className="atlas-filters" role="group" aria-label="Что искать в парке">
        {filters.map(label => (
          <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>
        ))}
      </div>
      {visible.length === 0 && (
        <div className="atlas-empty" role="status">
          <p>Здесь появятся растения и животные, которых ты отметишь на прогулке.</p>
          <button type="button" onClick={() => setFilter('Все')}>Открыть весь справочник</button>
        </div>
      )}
      <div className="atlas-grid">
        {visible.map(item => {
          const found = seen.includes(item.id)
          return (
            <article key={item.id} className="atlas-card">
              <Plate item={item} />
              <div className="atlas-body">
                <h3>{item.name}</h3>
                <i lang="la">{item.latin}</i>
                <p>{item.clue}</p>
                <div className="atlas-actions">
                  <button type="button" aria-pressed={found} onClick={() => onToggle(item.id)}
                    aria-label={`Отметить находку — ${item.name}`}>
                    {found ? <Check size={17} aria-hidden /> : <Circle size={16} aria-hidden />}
                    {found ? 'Отмечено' : 'Отметить'}
                  </button>
                  <a href={item.source} target="_blank" rel="noreferrer" aria-label={`Источник — ${item.name}`}>
                    Источник <ArrowUpRight size={14} aria-hidden />
                  </a>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
