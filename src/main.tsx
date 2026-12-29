import { createRoot } from 'react-dom/client'
import { useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, BookOpen, Check, ChevronRight, CircleCheck, Compass, Drama, ExternalLink, Flag, Landmark, Leaf, Lightbulb, MapPinned, RotateCcw, Route, TrainFront, Trees, X } from 'lucide-react'
import '@fontsource-variable/golos-text'
import '@fontsource-variable/lora'
import '@fontsource-variable/lora/wght-italic.css'
import './app.css'
import { gates, getRoute, places, type Gate } from './park'
import { useJournal } from './journal'
import { QuestMap } from './QuestMap'
import { Nature } from './Nature'

const symbols = [TrainFront, Trees, Landmark, Drama, Leaf]
function gateIcon(gate: Gate) {
  const Icon = symbols[['marble', 'nikolay', 'palace', 'theatre', 'service-road'].indexOf(gate.id)] ?? Trees
  return <Icon size={22} strokeWidth={1.65} />
}

function jump(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({block:'start'}))
}

function App() {
  const { journal, update, toggle, reset } = useJournal()
  const { found, seen } = journal
  const [choosing, setChoosing] = useState(false)
  const [walk, setWalk] = useState(0)
  const modal = useRef<HTMLDialogElement>(null)
  const active = gates.find(g => g.id === journal.gate)
  const gate = choosing ? null : active ?? null
  const route = useMemo(() => gate ? getRoute(gate) : [], [gate])
  const place = route.find(p => p.id === journal.selected) ?? route[0]
  const index = route.indexOf(place)
  const count = route.filter(stop => found.includes(stop.id)).length
  const done = place && found.includes(place.id)
  const letters = gate?.stopIds.map((id, i) => found.includes(id) ? gate.answer[i] : '·') ?? []
  const next = [...route.slice(index+1), ...route.slice(0,index)].find(stop => !found.includes(stop.id))
  function choose(g: Gate) {
    const first = g.stopIds[0]
    update(prev => ({ ...prev, gate:g.id, selected:g.id === prev.gate ? prev.selected ?? first : first }))
    setChoosing(false)
    jump('route')
  }
  function select(id: string) {
    update(prev => ({...prev, selected:id}))
    jump(matchMedia('(max-width: 800px)').matches ? 'task' : 'explore')
  }
  function startOver() {
    reset()
    setWalk(value => value + 1)
    setChoosing(false)
    modal.current?.close()
    history.replaceState(null, '', location.pathname + location.search)
    window.scrollTo(0,0)
  }
  return <>
    <header id="top">
      <div className="mast wrap">
        <a className="logo" href="#top"><img src="./acorn.svg" alt="" width="43" height="43" />Павловск</a>
        <nav aria-label="Разделы квеста">
          <a href="#route"><Route size={18}/>Маршрут</a>
          <a href="#nature"><BookOpen size={18}/>Природа парка</a>
        </nav>
        <button className="restart" onClick={()=>modal.current?.showModal()}><RotateCcw size={16}/>Начать заново</button>
      </div>
      <div className="cover wrap">
        <img className="panorama" alt="Белка на дубе над Славянкой. На берегу виден Храм Дружбы." src="./park.jpg" fetchPriority="high"/>
        <div className="cover-copy">
          <span className="overline"><Compass size={18}/>Семейный квест</span>
          <h1>Тайны <em>Павловского</em> парка</h1>
          <p>Сделано для любознательных прогулок по Павловскому парку.</p>
          <a href="#route" className="solid">{active && !choosing ? 'Продолжить прогулку' : 'Выбрать вход'}<ArrowDown size={18}/></a>
        </div>
      </div>
    </header>
    <main>
      <section id="route" className="wrap">
        {gate ? <div className="section-lead">
          <div><span className="overline"><Route size={17}/>Кольцевой маршрут</span><h2>{gate.name}</h2></div>
          <button className="outline" onClick={()=>{setChoosing(true);jump('route')}}>Сменить вход<RotateCcw size={15}/></button>
        </div> : <div className="section-lead">
          <div><span className="overline"><MapPinned size={17}/>Начало маршрута</span><h2>Где вы вошли в парк?</h2></div>
          {active && <button className="outline" onClick={()=>choose(active)}>К прогулке<ArrowRight size={17}/></button>}
        </div>}
        {gate && <div className="track" role="status">
          <span>{count === route.length ? 'Все места найдены!' : 'Найдено мест'} <b>{count} из {route.length}</b></span>
          <progress value={count} max={route.length}/>
          <span>Всего в парке <b>{found.length} из {places.length}</b></span>
        </div>}
        <div id="explore" className={gate ? 'explore walking' : 'explore choosing'}>
          {!gate && <div className="gates">
            <p>Выберите вход на карте или в списке. Отмечайте места, чтобы собрать ответ на загадку по буквам. Маршрут вернёт вас к месту старта.</p>
            {gates.map(g => <button key={g.id} className="gate" onClick={()=>choose(g)}>
              <span className="symbol">{gateIcon(g)}</span>
              <span><strong>{g.name}</strong><small>{g.subtitle}</small></span>
              <span className="amount">{g.stopIds.length} точек</span><ChevronRight size={18}/>
            </button>)}
          </div>}
          <div className="map-side">
            <div className="map-box"><QuestMap gate={gate} route={route} selected={place?.id ?? null} found={found} onGate={choose} onSelect={select}/></div>
            {gate && <p className="map-note">Рыжий пунктир ведёт по дорожкам и мостам обратно к вашему входу. Тонкие линии соединяют номера с местами остановок.</p>}
          </div>
          {gate && place && <article id="task" key={place.id} className="task-card">
            <div className="task-top"><span className="overline">Остановка {index+1} из {route.length}</span><a href="#stops">Все остановки</a></div>
            <h3>{place.title}</h3>
            <div className="challenge">
              <strong><Compass size={18}/>Задание</strong><p>{place.mission}</p>
              <details><summary><Lightbulb size={16}/>Подсказка</summary><p>{place.hint}</p></details>
            </div>
            <div className="task-buttons"><button className={done ? 'outline checked' : 'solid'} aria-pressed={done} onClick={()=>toggle('found',place.id)}>
              {done ? <CircleCheck size={18}/> : <Check size={18}/>}{done ? 'Место найдено' : 'Отметить место'}
            </button>
            {done && next && <button className="next" onClick={()=>select(next.id)}>Дальше<ArrowRight size={17}/></button>}
            </div>
            {count === route.length && <p className="finish" role="status"><Flag size={19}/>Квест пройден! Возвращайтесь к месту старта — {gate.name}.</p>}
            <div className="riddle" aria-live="polite">
              <strong>{count === route.length ? 'Слово собрано!' : 'Загадка маршрута'}</strong>
              <p>{gate.riddle}</p>
              <div className="letters" role="img" aria-label={count === route.length
                ? 'Ответ — ' + gate.answer
                : 'Собранные буквы ' + letters.join(' ')}>
                {letters.map((letter, i) => <span key={i} className={i === index ? 'current' : ''}>{letter}</span>)}
              </div>
            </div>
            <h4>История места</h4>
            {place.story.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            <div className="sources">{place.sources.map((link,i)=><a href={link} target="_blank" rel="noreferrer" key={link}>Источник{place.sources.length>1 ? ' '+(i+1) : ''}<ExternalLink size={12}/></a>)}</div>
            <div className="stepper"><a href="#explore"><MapPinned size={16}/>К карте</a>
            {index < route.length-1 ? <button className="next" onClick={()=>select(route[index+1].id)}>Следующая точка<ArrowRight size={16}/></button> : <a href="#stops">К финишу<Flag size={16}/></a>}</div>
          </article>}
        </div>
        {gate && <section id="stops"><h3>Остановки маршрута</h3>
          <ol>{route.map((stop,i)=><li key={stop.id}><button onClick={()=>select(stop.id)} aria-current={place?.id===stop.id ? 'step' : undefined}>
            <span className={found.includes(stop.id)?'num hit':'num'}>{found.includes(stop.id)?<Check size={16} aria-label="Найдено"/>:i+1}</span>{stop.title}<ChevronRight size={16}/></button></li>)}</ol>
          <p className="finish"><Flag size={18}/>Возвращайтесь к месту старта — {gate.name}.</p>
        </section>}
      </section>
      <div className="wrap guide-wrap"><Nature key={walk} seen={seen} onToggle={id=>toggle('seen',id)}/></div>
    </main>
    <footer><div className="wrap"><span>Тайны Павловского парка</span><a href="#top">Наверх<ArrowUp size={16}/></a></div></footer>
    <dialog ref={modal} aria-labelledby="restart-title">
      <button className="close" aria-label="Закрыть" onClick={()=>modal.current?.close()}><X size={20}/></button>
      <h3 id="restart-title">Начать заново?</h3>
      <p>Все отметки на маршрутах и в справочнике исчезнут. Собранные буквы тоже сотрутся.</p>
      <div className="task-buttons"><button className="outline" onClick={()=>modal.current?.close()}>Отмена</button><button className="solid" onClick={startOver}>Начать заново</button></div>
    </dialog>
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
