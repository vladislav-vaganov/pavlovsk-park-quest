const flora = 'https://sciencejournals.ru/view-article/?a=Pochved1911006Matinyan&j=pochved&n=11&v=0&y=2019'
const park = 'https://en.pavlovskmuseum.ru/about/park/'
const birds = 'https://t.me/s/pavlovskpalaceandpark/3041'
const mammals = 'https://t.me/s/pavlovskpalaceandpark?before=744'
const festivals = 'https://en.pavlovskmuseum.ru/activities/programs/festivals/index.php'

export const sheets = {
  'animals-1': [1536, 1024],
  'animals-2': [1312, 1199],
  'plants-1': [1254, 1254],
  'plants-2': [1237, 1272],
} as const

export type Species = {
  id: string
  name: string
  latin: string
  group: 'Растения' | 'Звери' | 'Птицы'
  clue: string
  source: string
  sheet: keyof typeof sheets
  // Each rectangle follows the actual drawing, including tails and ear tips.
  bounds: [left: number, top: number, width: number, height: number]
}

export const species: Species[] = [
  {
    id: 'squirrel', name: 'Белка', latin: 'Sciurus vulgaris', group: 'Звери',
    clue: 'Ищи пушистый хвост среди ветвей. В честь белки музей даже назвал семейный фестиваль «Павловская белка».',
    source: festivals, sheet: 'animals-1', bounds: [0, 0, 742, 475],
  },
  {
    id: 'oak', name: 'Дуб черешчатый', latin: 'Quercus robur', group: 'Растения',
    clue: 'На краях дубовых листьев закруглённые выемки. Осенью поищи под деревом жёлуди в шапочках.',
    source: flora, sheet: 'plants-1', bounds: [0, 0, 636, 596],
  },
  {
    id: 'tit', name: 'Большая синица', latin: 'Parus major', group: 'Птицы',
    clue: 'Посмотри, как синица прыгает с ветки на ветку. У неё белые щёки, а по жёлтой грудке тянется чёрный галстук.',
    source: birds, sheet: 'animals-1', bounds: [810, 0, 726, 482],
  },
  {
    id: 'linden', name: 'Липа мелколистная', latin: 'Tilia cordata', group: 'Растения',
    clue: 'Листья липы похожи на сердечки. Найди их на Тройной липовой аллее, которую задумал архитектор Чарльз Камерон.',
    source: park, sheet: 'plants-1', bounds: [652, 0, 602, 596],
  },
  {
    id: 'woodpecker', name: 'Большой пёстрый дятел', latin: 'Dendrocopos major', group: 'Птицы',
    clue: 'Слышишь короткую барабанную дробь? Осмотри стволы деревьев. У дятла чёрная спина и большие белые пятна на плечах.',
    source: birds, sheet: 'animals-1', bounds: [0, 475, 695, 549],
  },
  {
    id: 'pine', name: 'Сосна обыкновенная', latin: 'Pinus sylvestris', group: 'Растения',
    clue: 'Рассмотри веточку сосны. Длинные хвоинки растут по две, а зрелые шишки похожи на маленькие деревянные розы.',
    source: flora, sheet: 'plants-1', bounds: [0, 597, 638, 657],
  },
  {
    id: 'fox', name: 'Лисица', latin: 'Vulpes vulpes', group: 'Звери',
    clue: 'У лисицы острые уши, тёмные лапы и длинный пушистый хвост. Если повезёт её увидеть, понаблюдай издалека.',
    source: mammals, sheet: 'animals-2', bounds: [0, 556, 627, 643],
  },
  {
    id: 'birch', name: 'Берёза повислая', latin: 'Betula pendula', group: 'Растения',
    clue: 'Поищи белую кору с тёмными чёрточками и тонкие поникающие ветви. Один из районов парка так и называется «Белая Берёза».',
    source: flora, sheet: 'plants-1', bounds: [640, 597, 614, 657],
  },
  {
    id: 'spruce', name: 'Ель обыкновенная', latin: 'Picea abies', group: 'Растения',
    clue: 'У ели короткие иголки растут по одной. Посмотри вверх и найди длинные шишки, свисающие с ветвей.',
    source: flora, sheet: 'plants-2', bounds: [0, 0, 594, 631],
  },
  {
    id: 'mallard', name: 'Кряква', latin: 'Anas platyrhynchos', group: 'Птицы',
    clue: 'Присмотрись к уткам на Славянке. Весной селезня легко узнать по блестящей зелёной голове и белому кольцу на шее.',
    source: birds, sheet: 'animals-1', bounds: [796, 480, 740, 544],
  },
  {
    id: 'maple', name: 'Клён остролистный', latin: 'Acer platanoides', group: 'Растения',
    clue: 'Кленовый лист напоминает раскрытую ладонь с острыми пальцами. Крылатые плоды кружатся в воздухе, как вертолётики.',
    source: flora, sheet: 'plants-2', bounds: [595, 0, 642, 631],
  },
  {
    id: 'hedgehog', name: 'Ёж', latin: 'Erinaceus europaeus', group: 'Звери',
    clue: 'Днём ёж обычно прячется. В сумерках прислушайся к шороху листьев у кустов и попробуй заметить колючую спинку.',
    source: mammals, sheet: 'animals-2', bounds: [619, 36, 693, 527],
  },
  {
    id: 'rowan', name: 'Рябина обыкновенная', latin: 'Sorbus aucuparia', group: 'Растения',
    clue: 'Один большой лист рябины состоит из множества маленьких листочков. К осени на ветках краснеют гроздья плодов.',
    source: flora, sheet: 'plants-2', bounds: [0, 632, 608, 640],
  },
  {
    id: 'chaffinch', name: 'Зяблик', latin: 'Fringilla coelebs', group: 'Птицы',
    clue: 'Поищи две светлые полоски на каждом крыле. Весной у самца зяблика рыжеватая грудка и голубовато-серая шапочка.',
    source: birds, sheet: 'animals-2', bounds: [33, 18, 586, 539],
  },
  {
    id: 'willow', name: 'Ива белая', latin: 'Salix alba', group: 'Растения',
    clue: 'На берегу поищи дерево с длинными узкими листьями. Когда ветер переворачивает их, крона становится серебристой.',
    source: flora, sheet: 'plants-2', bounds: [610, 632, 627, 640],
  },
  {
    id: 'mole', name: 'Крот', latin: 'Talpa europaea', group: 'Звери',
    clue: 'Крот прокладывает ходы широкими передними лапами. Обычно над землёй видны только следы его работы — холмики рыхлой земли.',
    source: mammals, sheet: 'animals-2', bounds: [627, 657, 685, 529],
  },
]
