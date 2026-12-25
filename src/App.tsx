import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type PointerEvent, type ReactNode } from 'react'
import { makeExploreIndex, searchEntries, searchKey, suggestExploreTags, tagKey, tagLabel } from './exploreSearch'

const asset = (file: string) => `/assets/${file}`
const normalize = (text: string) => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()
const icons = {
  mark: '3eae34ae6a3b2e33.svg', search: 'cc17a00829d0f711.svg', field: '90ea106552c8fe3e.svg',
  bell: '6a7210ac4cab8ead.svg', play: 'dedf19246dba65f1.svg', bigPlay: '4e72fbaddd067576.svg',
  spark: '82d4c24f1712db4b.svg', close: '2f5fdb0e2c94eb2b.svg', home: '164add06ec670033.svg',
  homeOn: '09f81891772e1df4.svg', explore: '23bb8bf02cbe9b99.svg', exploreOn: '4898a02ad335e376.svg',
  list: '4790130452e0f463.svg', downloads: '26c73ce62a838e7c.svg', profile: '70ae91d254032938.svg',
  back: '41026535e17d1079.svg', cast: '5730c9b4ac2efb89.svg', muted: 'cb5915e45b6914ec.svg',
  bookmark: '763c21fcda4a0364.svg', share: 'd5d228aaa6d75af5.svg', star: '21068f6f6dd03677.svg',
  chevron: 'ae7c9f51bf461a66.svg', download: '879fc005c0152f84.svg',
  searchClose: '1faec73ae8779fc2.svg', thinking: '64593b08d13a98d5.svg',
  assistantMic: '7902ccb76201d870.svg', listeningMic: 'e1cbb186c85e775e.svg', assistantStop: '967713c76e92d9f0.svg',
  sendIdle: 'c49192abb2409e00.svg', sendActive: 'c1c0a9c1503f3bcb.svg', quickStar: '7380781c6d234f50.svg',
  trend: 'c3c2383662b7332a.svg', clock: '1b1a841e4b346e45.svg', historySpark: '189ad39f9079695b.svg',
  historyArrow: '8c7464f50505002e.svg', responseSpark: '4b5747c40d08f8cc.svg',
} as const

type Person = { name: string; role: string; image?: string }
type Movie = {
  id: string; title: string; poster?: string; backdrop?: string; score?: string; overview?: string
  year?: string; runtime?: string; genres?: string; clues?: string[]; cast?: Person[]; language?: string; catalogPage?: number
  popularity?: number; releaseDate?: string
}

const makeMovie = (id: string, title: string, poster: string, score?: string, extras: Partial<Movie> = {}): Movie =>
  ({ id, title, poster: asset(poster), score, ...extras })
const demoClues = ['Comedy', 'Love', 'Two lovers in one movie']
const [comedy, love, lovers] = demoClues
const featured = makeMovie('thugs', 'Thugs of Hindustan', '1005704b3630fdec.webp', '9.6', { year: '2018', genres: 'Action, Thriller, Romance', overview: 'A band of rebels takes on the British East India Company in this high-seas adventure.' })
const avatar = makeMovie('avatar', 'Avatar: The Way of Water', 'c407e9686a7ea0ab.webp', '9.8', {
  year: '2022', genres: 'Action, Superhero, Science Fiction, Romance, Thriller',
  overview: 'Jake Sully and Neytiri have formed a family and are doing everything to stay together. When a familiar threat returns, they flee into the regions of Pandora and seek refuge with the ocean-dwelling Metkayina clan.',
  cast: [
    { name: 'James Cameron', role: 'Director', image: asset('041923b0ead7615e.png') },
    { name: 'Sam Worthington', role: 'Cast', image: asset('260a9f909af4847f.png') },
    { name: 'Zoe Saldana', role: 'Cast', image: asset('e58ed596929ca9a3.png') },
    { name: 'Sigourney Weaver', role: 'Cast', image: asset('3ca03c5b3fa9e1a6.png') },
  ],
})
const continuing = [
  makeMovie('wick', 'John Wick', 'e299ebe14ae96002.webp', '9.3', { year: '2014', genres: 'Action, Thriller', overview: 'A retired hitman returns to the criminal underworld to avenge the loss of his dog.' }),
  makeMovie('avengers', 'The Avengers', '5066a4d9c6d14481.webp', '9.8', { year: '2012', genres: 'Action, Science Fiction', overview: 'Nick Fury assembles an unlikely team of heroes to stop Loki and an invading army.' }),
  makeMovie('panther', 'Black Panther', '654a8913ed9e1362.webp', '8.2', { year: '2018', genres: 'Action, Science Fiction', overview: 'T’Challa returns to Wakanda to take the throne, only to face a challenger who would change the country’s future.' }),
]
const exploreCardSamples: Partial<Record<string, { score: string; runtime: string; overview: string }>> = {
  wick: { score: '9.6', runtime: '2h 30min', overview: 'Best Sniper in the world' },
}
const mood = [
  makeMovie('cloned', 'They Cloned Tyrone', 'e6f2fbb22b645106.webp', '9.3', { year: '2023', genres: 'Comedy, Science Fiction', clues: [comedy], overview: 'Three unlikely allies uncover a cloning conspiracy hidden beneath their neighborhood.' }),
  makeMovie('kalki', 'Kalki 2898 AD', '7c0ba9482a569cd4.webp', '9.7', { year: '2024', genres: 'Action, Science Fiction', overview: 'In a dystopian future, a bounty hunter pursues a woman whose child could change the world.' }),
  makeMovie('jurassic', 'Jurassic Park', 'e22e3e8947773bbc.webp', '9.6', { year: '1993', genres: 'Adventure, Science Fiction', overview: 'A preview tour of an island theme park becomes a fight for survival when its cloned dinosaurs break loose.' }),
]
const weekly = [
  makeMovie('batman', 'The Batman', '280d2b1c4980eff7.webp', '9.8', { year: '2022', genres: 'Action, Thriller', overview: 'Batman follows cryptic clues from the Riddler into the heart of Gotham’s corruption.' }),
  makeMovie('kahaani', 'Kahaani', '8e7471d25bd02952.webp', '9.7', { year: '2012', genres: 'Mystery, Thriller', overview: 'A pregnant woman arrives in Kolkata looking for her missing husband, but no one admits to knowing him.' }),
  featured,
]
const matches = [
  makeMovie('bawaal', 'Bawaal', '6146c0f17fa7190e.webp', '6.6', { year: '2023', runtime: '2h 17min', overview: 'A trip to Europe tests a troubled marriage.', clues: [comedy, love] }),
  makeMovie('golmaal', 'Golmaal 5', 'b7628f394700c5c0.webp', undefined, { runtime: '2h 32min', overview: 'Gopal and his gang return for more chaos.', clues: [comedy] }),
  makeMovie('jersey', 'Jersey', '995f1ece17380c33.webp', '7.3', { year: '2022', runtime: '2h 50min', overview: 'A former cricketer makes a comeback for his son.', clues: [comedy, love] }),
  makeMovie('good-newwz', 'Good Newwz', '9b23637662a8b7f4.webp', '6.8', { year: '2019', runtime: '2h 14min', overview: 'An IVF mix-up brings two couples together.', clues: [comedy, love, lovers] }),
]
const related = [
  makeMovie('lightyear', 'Lightyear', '19067ced818c22f8.webp', '9.7', { year: '2022', genres: 'Adventure, Animation, Science Fiction', overview: 'Stranded on a hostile planet, a space ranger’s attempts to get his crew home send him years into the future.' }),
  makeMovie('strange', 'Doctor Strange in the Multiverse of Madness', 'ff2e2515d9d21d85.webp', '9.8', { year: '2022', genres: 'Action, Fantasy', overview: 'Doctor Strange protects a teenager who can travel between universes from a threat that follows them across realities.' }),
]
const localMovies = [...matches, featured, ...continuing, ...mood, ...weekly.slice(0, 2), avatar, ...related]
const shelfSize = 7
function uniqueMovies(movies: Movie[]) {
  const titles = new Set<string>()
  return movies.filter(movie => {
    const title = normalize(movie.title)
    if (titles.has(title)) return false
    titles.add(title)
    return true
  })
}
const fillShelf = (primary: Movie[], fallback: Movie[] = []) => uniqueMovies([...primary, ...fallback]).slice(0, shelfSize)
const homeShelves = [
  { title: 'Continue watching', movies: fillShelf([...continuing, avatar, ...related, featured]) },
  { title: 'Your Previous Mood', movies: fillShelf([...mood, ...matches]) },
  { title: 'Top Movies This Week', movies: fillShelf([...weekly, avatar, ...related, continuing[2]]) },
]
const heroMovies = [featured, avatar, weekly[0], mood[1], mood[2]]
const heroInterval = 30 * 60 * 1000
function nextHeroLineup(current: Movie[], catalog: Movie[], random = Math.random) {
  const titles = new Set(current.map(movie => normalize(movie.title)))
  const ids = new Set(current.map(movie => movie.id))
  const artwork = new Set(current.flatMap(movie => [movie.poster, movie.backdrop].filter(Boolean)))
  const candidates = uniqueMovies([...catalog, ...localMovies].filter(movie =>
    (movie.poster || movie.backdrop) && !ids.has(movie.id) && !titles.has(normalize(movie.title)) &&
    ![movie.poster, movie.backdrop].some(url => url && artwork.has(url)),
  ))
  return Array.from({ length: Math.min(heroMovies.length, candidates.length) }, () =>
    candidates.splice(Math.floor(random() * candidates.length), 1)[0],
  )
}
type Pick = [id: string, title: string, year: string, image: string, overview: string]
const filmPicks = (genres: string, picks: Pick[]): Movie[] => picks.map(([id, title, year, image, overview]) => ({
  id: `pick-${id}`, title, year, overview, genres, poster: `https://image.tmdb.org/t/p/w500/${image}.jpg`,
}))
const comedyPicks = filmPicks('Comedy', [
  ['groundhog', 'Groundhog Day', '1993', 'gCgt1WARPZaXnq523ySQEUKinCs', 'A cynical weatherman keeps waking up on the same day in a small Pennsylvania town.'],
  ['superbad', 'Superbad', '2007', 'ek8e8txUyUwd2BNqj6lFEerJfbq', 'Two best friends try to make the most of one last party before graduation.'],
  ['game-night', 'Game Night', '2018', '85R8LMyn9f2Lev2YPBF8Nughrkv', 'A group of friends mistakes a real kidnapping for part of their game night.'],
  ['grand-budapest', 'The Grand Budapest Hotel', '2014', 'eWdyYQreja6JGCzqHWXpWHDrrPo', 'A meticulous concierge and his lobby boy are swept up in a dispute over a valuable painting.'],
])
const thrillerPicks = filmPicks('Thriller, Mystery', [
  ['gone-girl', 'Gone Girl', '2014', 'ts996lKsxvjkO2yiYG0ht4qAicO', 'A woman disappears on her wedding anniversary and suspicion turns toward her husband.'],
  ['prisoners', 'Prisoners', '2013', 'uhviyknTT5cEQXbn6vWIqfM4vGm', 'A desperate father takes matters into his own hands after two children go missing.'],
  ['nightcrawler', 'Nightcrawler', '2014', 'j9HrX8f7GbZQm1BrBiR40uFQZSb', 'An ambitious freelancer films crime scenes for the Los Angeles evening news.'],
  ['zodiac', 'Zodiac', '2007', '6YmeO4pB7XTh8P8F960O1uA14JO', 'A cartoonist, a reporter, and detectives try to identify a killer who sends coded letters.'],
])
const ghostPicks = filmPicks('Supernatural, Ghosts', [
  ['conjuring', 'The Conjuring', '2013', 'wVYREutTvI2tmxr6ujrHT704wGF', 'Paranormal investigators help a family terrorized by a presence in its farmhouse.'],
  ['others', 'The Others', '2001', 'p8g1vlTvpM6nr2hMMiZ1fUlKF0D', 'A mother and her children begin to suspect their isolated home is haunted.'],
  ['sixth-sense', 'The Sixth Sense', '1999', 'vOyfUXNFSnaTk7Vk5AjpsKTUWsu', 'A child psychologist meets a boy who says he can see ghosts.'],
  ['insidious', 'Insidious', '2011', 'tmlDFIUpGRKiuWm9Ixc6CYDk4y0', 'A family searches for their son in a realm inhabited by restless spirits.'],
  ['poltergeist', 'Poltergeist', '1982', '4eMN3GANH5GG4kXdHkrTZEUuQ9M', 'A family’s suburban home is invaded by spirits that take their youngest daughter.'],
  ['haunting', 'The Haunting', '1999', 'xwLldS5JnB4441iS50ha9ZrkaA8', 'Volunteers in a sleep study discover that the mansion hosting them is haunted.'],
  ['woman-in-black', 'The Woman in Black', '2012', 'peKkO5lYyyZ7flxeFuXoZPXArXo', 'A young lawyer encounters a vengeful ghost in an isolated village.'],
])
const sciencePicks = filmPicks('Science Fiction', [
  ['interstellar', 'Interstellar', '2014', 'yQvGrMoipbRoddT0ZR8tPoR7NfX', 'A former pilot joins a mission through a wormhole to find a new home for humanity.'],
  ['arrival', 'Arrival', '2016', 'pEzNVQfdzYDzVK0XqxERIw2x2se', 'A linguist tries to understand visitors from space before fear sparks a global conflict.'],
])
const romancePicks = filmPicks('Romance, Drama', [
  ['past-lives', 'Past Lives', '2023', 'k3waqVXSnvCZWfJYNtdamTgTtTA', 'Two childhood friends reunite in New York. Their reunion forms a quiet love triangle with Nora’s husband.'],
  ['challengers', 'Challengers', '2024', 'H6vke7zGiuLsz4v4RPeReb9rsv', 'A tennis coach and two former friends revisit a years-long love triangle on the court.'],
  ['la-la-land', 'La La Land', '2016', 'uDO8zWDhfWwoFdKS4fzkUJt0Rf0', 'An aspiring actor and a jazz musician fall for each other while trying to build careers in Los Angeles.'],
  ['pride-prejudice', 'Pride & Prejudice', '2005', 'sGjIvtVvTlWnia2zfJfHz81pZ9Q', 'Elizabeth Bennet and Mr. Darcy have to reconsider their first impressions of each other.'],
  ['titanic', 'Titanic', '1997', '9xjZS2rlVxm8SFx8kPC3aIGCOYQ', 'A young artist and a woman traveling with her fiancé fall in love aboard the ill-fated ocean liner.'],
  ['about-time', 'About Time', '2013', 'qK7Ssnrfvrt65F66A1thvehfQg2', 'A young man who can revisit his past discovers that building a life with the woman he loves takes more than getting the timing right.'],
  ['notting-hill', 'Notting Hill', '1999', 'hHRIf2XHeQMbyRb3HUx19SF5Ujw', 'A London bookseller’s quiet life changes when a famous actor walks into his shop.'],
])
const seriesPicks: Movie[] = ([
  ['severance', 'Severance', '2022', '548/1371406', 'Office workers whose work and personal memories are separated begin to question their employer.'],
  ['bear', 'The Bear', '2022', '629/1574642', 'A fine-dining chef returns to Chicago to run his family’s sandwich shop.'],
  ['last-of-us', 'The Last of Us', '2023', '563/1409008', 'A smuggler escorts a teenage girl across a country transformed by a pandemic.'],
  ['shogun', 'Shōgun', '2024', '506/1265637', 'A shipwrecked navigator arrives in Japan as rival lords prepare for war.'],
  ['andor', 'Andor', '2022', '564/1411766', 'Cassian Andor is drawn into the growing rebellion against the Empire.'],
  ['slow-horses', 'Slow Horses', '2022', '641/1604425', 'A team of sidelined British intelligence agents ends up at the center of a dangerous case.'],
  ['only-murders', 'Only Murders in the Building', '2021', '652/1630933', 'Three true-crime fans investigate a suspicious death in their apartment building.'],
] satisfies Pick[]).map(([id, title, year, image, overview]) => ({
  id: `series-${id}`, title, year, overview, genres: 'TV Series', poster: `https://static.tvmaze.com/uploads/images/medium_portrait/${image}.jpg`,
}))
type CatalogSection = { id: string; title: string; picks: Movie[]; clues?: RegExp; source?: 'live' }
const catalogSections: CatalogSection[] = [
  { id: 'live', title: 'Browse the Catalog', picks: [], source: 'live' },
  { id: 'romance', title: 'Romance Movies', picks: romancePicks, clues: /\b(?:romance|romantic (?:comedy|drama|relationship)|love (?:story|triangle)|(?:fall|falls|falling) in love|star crossed lovers)\b/ },
  { id: 'comedy', title: 'Comedy', picks: [matches[3], mood[0], ...comedyPicks, matches[1]], clues: /\b(?:comed(?:y|ies|ian)|hilarious|slapstick|satir(?:e|ical))\b/ },
  { id: 'series', title: 'Top Series This Week', picks: seriesPicks },
  { id: 'action', title: 'Action', picks: [...continuing, weekly[0], mood[1], featured, related[1]], clues: /\b(?:assassins?|mercenar(?:y|ies)|martial arts|gunfights?|special forces|action packed)\b/ },
  { id: 'thriller', title: 'Thriller', picks: [...thrillerPicks, weekly[1], continuing[0], weekly[0]], clues: /\b(?:thriller|serial killer|hostage|blackmail(?:s|ed)?|conspiracy)\b/ },
  { id: 'ghost', title: 'Ghost Movies', picks: ghostPicks, clues: /\b(?:ghosts?|haunted|haunting|poltergeists?|paranormal)\b/ },
  { id: 'science', title: 'Sci-Fi', picks: [...sciencePicks, avatar, mood[1], mood[2], related[0], mood[0]], clues: /\b(?:science fiction|sci fi|spaceships?|spacecraft|extraterrestrial|dystopi(?:a|an)|time travel)\b/ },
]
const exampleQuery = 'i wnat a comedy movie which have govinda and madhuri'
const actor = (name: string): Person => ({ name, role: 'Cast' })
const exampleMatches = [
  { movie: makeMovie('bade-miyan', 'Bade Miyan Chote Miyan', 'da9b8a0dfbfa074d.png', '6.1', { year: '1998', runtime: '2h 22m', language: 'hi', genres: 'Action, Comedy', overview: 'Lookalikes turn a police case into chaos.', cast: [actor('Govinda'), actor('Madhuri Dixit')] }), reason: 'Govinda stars; Madhuri has a cameo.', percent: 91 },
  { movie: makeMovie('izzatdaar', 'Izzatdaar', '79801687fe44373f.png', '5.3', { year: '1990', runtime: '2h 53m', language: 'hi', genres: 'Action, Drama', overview: 'A wronged man seeks revenge.', cast: [actor('Govinda'), actor('Madhuri Dixit')] }), reason: 'Both actors star; it’s an action drama.', percent: 73 },
  { movie: makeMovie('coolie-1995', 'Coolie No. 1', '1f3980e488054e06.png', '6.6', { year: '1995', runtime: '2h 41m', language: 'hi', genres: 'Comedy, Romance', overview: 'A porter poses as a rich suitor.', cast: [actor('Govinda')] }), reason: 'Govinda + slapstick comedy.', percent: 86 },
  { movie: makeMovie('dulhe-raja', 'Dulhe Raja', '5e6f16847e0ff78e.png', '6.8', { year: '1998', runtime: '2h 40m', language: 'hi', genres: 'Comedy', overview: 'A food-stall owner clashes with a hotelier.', cast: [actor('Govinda')] }), reason: 'Govinda + over-the-top rivalry.', percent: 84 },
  { movie: makeMovie('hum-aapke', 'Hum Aapke Hain Koun..!', '92e078b2160aecb4.png', '7.5', { year: '1994', runtime: '3h 19m', language: 'hi', genres: 'Comedy, Family, Romance', overview: 'A wedding brings two families together.', cast: [actor('Madhuri Dixit')] }), reason: 'Madhuri + lighthearted family romance.', percent: 77 },
]
const catalogMovies = uniqueMovies([...localMovies, ...catalogSections.flatMap(section => section.picks), ...exampleMatches.map(match => match.movie)])
const sectionMovies = (section: CatalogSection, live: Movie[]) => {
  if (section.source === 'live') return live
  const matcher = section.clues
  return uniqueMovies([...live.filter(movie => matcher?.test(normalize(`${movie.title} ${movie.overview || ''}`))), ...section.picks])
}
const movieHash = (movie: Movie) => `#${new URLSearchParams({ movie: movie.id, ...(movie.catalogPage ? { page: String(movie.catalogPage) } : {}) })}`
const trailers = [
  { title: 'Trailer 3: Final', duration: '1m 45s', image: 'c88ade323f46c630.png', video: 'o5F8MOz_IDw', update: true },
  { title: 'Trailer 2', duration: '1m 24s', image: '38900720b73f4466.png', video: 'd9MyW72ELq0', update: false },
]
const API = 'https://jsonfakery.com/movies/paginated'
const catalogTarget = 500
const catalogBatchSize = 5
const catalogPageLimit = 80
const safeImage = (url?: string) => typeof url === 'string' && url.trim().startsWith('https://') ? url.trim() : undefined
const tmdbImage = (url: string | undefined, size: 'w500' | 'w780') =>
  safeImage(url)?.replace(/^https:\/\/image\.tmdb\.org\/t\/p\/original\//, `https://image.tmdb.org/t/p/${size}/`)
type MovieRecord = {
  id: string; movie_id: string; original_title: string; overview?: string; poster_path?: string; backdrop_path?: string
  release_date?: string; vote_average?: string; original_language?: string; popularity?: string | number
  casts?: { name: string; character?: string; profile_path?: string }[]
}
type Page = { data: MovieRecord[]; next_page_url?: string | null }
type CatalogPage = { page: number; hasNext: boolean; movies: Movie[] }
function parseMovie(record: MovieRecord, catalogPage: number): Movie {
  return {
    id: `live-${record.movie_id || record.id}`, title: record.original_title, overview: record.overview,
    poster: tmdbImage(record.poster_path, 'w500'), backdrop: tmdbImage(record.backdrop_path, 'w780'),
    score: record.vote_average && Number.isFinite(Number(record.vote_average)) ? Number(record.vote_average).toFixed(1) : undefined,
    year: record.release_date?.match(/^\d{4}/)?.[0], releaseDate: record.release_date?.match(/^\d{4}-\d{2}-\d{2}/)?.[0], language: record.original_language, catalogPage,
    popularity: record.popularity == null ? undefined : Number(record.popularity) || 0,
    cast: record.casts?.filter(person => person?.name).map(person => ({ name: person.name, role: person.character || 'Cast', image: safeImage(person.profile_path) })),
  }
}

async function fetchCatalogPage(page: number, signal: AbortSignal): Promise<CatalogPage> {
  const controller = new AbortController()
  const abort = () => controller.abort()
  signal.addEventListener('abort', abort, { once: true })
  const timeout = window.setTimeout(abort, 12000)
  try {
    if (signal.aborted) abort()
    const response = await fetch(`${API}?page=${page}`, { signal: controller.signal })
    if (!response.ok) throw new Error('Catalog request failed')
    const body: Page = await response.json()
    if (!Array.isArray(body.data)) throw new Error('Invalid catalog response')
    const movies = body.data
      .filter(item => item && (item.movie_id || item.id) && typeof item.original_title === 'string' && normalize(item.original_title))
      .map(item => parseMovie(item, page))
      .filter(movie => movie.poster || movie.backdrop)
    return { page, hasNext: !!body.next_page_url && body.data.length > 0, movies }
  } finally {
    window.clearTimeout(timeout)
    signal.removeEventListener('abort', abort)
  }
}

function nextCatalogPages(loaded: Map<number, CatalogPage>) {
  const end = Math.min(catalogPageLimit, ...[...loaded.values()].filter(page => !page.hasNext).map(page => page.page))
  const pages: number[] = []
  for (let page = 1; page <= end && pages.length < catalogBatchSize; page++) {
    if (!loaded.has(page)) pages.push(page)
  }
  return pages
}

function catalogWithArtwork(movies: Movie[], failed: ReadonlySet<string>) {
  const ids = new Set<string>()
  return uniqueMovies(movies.filter(movie => {
    if (failed.has(movie.id) || ids.has(movie.id)) return false
    ids.add(movie.id)
    return true
  })).slice(0, catalogTarget)
}

async function fillCatalog(loaded: Map<number, CatalogPage>, failed: ReadonlySet<string>,
  signal: AbortSignal, publish: (movies: Movie[], hasMore: boolean) => void, readPage = fetchCatalogPage) {
  let pages = nextCatalogPages(loaded)
  while (pages.length && !signal.aborted) {
    const batch = await Promise.allSettled(pages.map(page => readPage(page, signal)))
    if (signal.aborted) return false
    for (const result of batch) if (result.status === 'fulfilled') loaded.set(result.value.page, result.value)
    const movies = [...loaded.values()].sort((a, b) => a.page - b.page).flatMap(page => page.movies)
    pages = nextCatalogPages(loaded)
    publish(movies, pages.length > 0)
    if (batch.some(result => result.status === 'rejected')) return true
    if (catalogWithArtwork(movies, failed).length >= catalogTarget) break
  }
  return false
}

function Icon({ name }: { name: keyof typeof icons }) {
  const lightOnDark = ['home', 'explore', 'list', 'downloads', 'profile', 'field', 'searchClose', 'assistantMic', 'sendIdle', 'historyArrow', 'share'].includes(name)
  return <img aria-hidden="true" alt="" className={`shrink-0 ${lightOnDark ? 'dark:brightness-0 dark:invert' : ''}`} src={asset(icons[name])} />
}
function PosterPlaceholder() {
  return <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden bg-[radial-gradient(circle_at_24%_20%,#fff5db,transparent_55%),linear-gradient(145deg,#fff5f1,#f7edf9)] dark:bg-[radial-gradient(circle_at_24%_20%,#3a1920,transparent_65%),linear-gradient(145deg,#20171d,#171719)]">
    <svg viewBox="0 0 120 94" fill="none" className="h-auto max-h-[86%] w-[70%] max-w-36">
      <path d="M17 26c4 0 6-2 6-6 0 4 2 6 6 6-4 0-6 2-6 6 0-4-2-6-6-6Z" fill="#ffd989" stroke="#855222" strokeWidth="1.4" />
      <path d="M93 19v10m-5-5h10M104 65v9m-4.5-4.5h9" stroke="#ab659b" strokeWidth="2" strokeLinecap="round" />
      <circle cx="17" cy="63" r="2" fill="#e4a0b3" /><circle cx="103" cy="41" r="2.5" fill="#c6a1dc" /><circle cx="41" cy="15" r="2.5" fill="#e4a0b3" />
      <g transform="rotate(17 78 57)">
        <path d="M64 45h28v7a5 5 0 0 0 0 10v7H64v-7a5 5 0 0 0 0-10Z" fill="#e6d8fa" stroke="#694d84" strokeWidth="2" strokeLinejoin="round" />
        <path d="M77 52v10m-5-5h10" stroke="#694d84" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g transform="rotate(-13 48 53)">
        <path d="M32 48c-4-2-4-10 2-11 0-5 6-8 10-5 3-5 11-4 13 1 7-2 12 5 8 11 4 5 0 12-7 10H38c-4 0-7-2-6-6Z" fill="#fff2c4" stroke="#8a4c58" strokeWidth="2" strokeLinejoin="round" />
        <path d="M30 48h38l-5 27H35Z" fill="#f7b5c6" stroke="#8a4c58" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="43" cy="59" r="1.55" fill="#653543" /><circle cx="55" cy="59" r="1.55" fill="#653543" />
        <path d="M46 64q3 3 6 0" stroke="#653543" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  </span>
}

function Artwork({ src, alternate, onMissing, label, className = '', lazy = false, absolute = false }: {
  src?: string; alternate?: string; onMissing?: () => void; label: string; className?: string; lazy?: boolean; absolute?: boolean
}) {
  const [failed, setFailed] = useState<string[]>([])
  const [loaded, setLoaded] = useState<string>()
  const current = [src, alternate].find(url => url && !failed.includes(url))
  const ready = !!current && loaded === current
  return <span className={`${absolute ? 'absolute' : 'relative'} block overflow-hidden ${className}`}>
    {!ready && <PosterPlaceholder />}
    {current ? <img key={current} src={current} alt="" draggable={false} loading={lazy ? 'lazy' : undefined} decoding="async"
      className={`absolute inset-0 size-full [object-fit:inherit] [object-position:inherit] ${ready ? 'opacity-100' : 'opacity-0'}`}
      onLoad={() => setLoaded(current)} onError={() => {
        setFailed(previous => [...previous, current])
        if (![src, alternate].some(url => url && url !== current && !failed.includes(url))) onMissing?.()
      }} /> :
      <span className="absolute inset-x-1 bottom-1 line-clamp-2 rounded-md bg-[#fff9f7] px-1.5 py-1 text-center font-title text-sm leading-tight font-bold text-ink dark:bg-panel">{label}</span>}
  </span>
}
const iconButton = 'grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-black/10 dark:hover:bg-white/15'
const redButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-mova px-4 font-title text-sm font-bold text-white transition-colors hover:bg-[#bd0f1b]'
const heading = 'font-title text-xl leading-6 font-bold'
const pageWidth = 'mx-auto w-full max-w-[1200px] px-6'
const tabs = [
  { id: 'home', text: 'Home', icon: 'home', active: 'homeOn' },
  { id: 'explore', text: 'Explore', icon: 'explore', active: 'exploreOn' },
  { id: 'list', text: 'My List', icon: 'list', active: 'list' },
  { id: 'downloads', text: 'Download', icon: 'downloads', active: 'downloads' },
  { id: 'profile', text: 'Profile', icon: 'profile', active: 'profile' },
] as const
type Tab = typeof tabs[number]['id']

function ThemeToggle({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  return <button type="button" role="switch" aria-checked={dark} aria-label="Dark mode" title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    onClick={toggle} className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-current/25 bg-current/5 px-3 text-sm font-semibold transition-colors hover:bg-current/10 focus-visible:outline-2 dark:border-signal/45 dark:bg-[#2b1519] dark:text-signal dark:hover:bg-[#401c23]">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0">
      {dark ? <path d="M20.8 14.1A8.9 8.9 0 0 1 9.9 3.2a9 9 0 1 0 10.9 10.9Z" /> :
        <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" /></>}
    </svg>
    <span className="hidden sm:inline">Dark mode</span>
  </button>
}

function Navigation({ tab, navigate }: { tab: Tab; navigate: (tab: Tab) => void }) {
  return <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-20 border-t border-[#f1f1f1] bg-white pb-[env(safe-area-inset-bottom)] dark:border-edge dark:bg-[#111113]">
    <div className="mx-auto grid max-w-[680px] grid-cols-5 px-3 sm:px-6">
      {tabs.map(item => <button key={item.id} aria-current={item.id === tab ? 'page' : undefined} onClick={() => navigate(item.id)}
        className={`flex min-h-[68px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-2 font-semi text-xs leading-[14px] font-semibold transition-colors hover:bg-[#f8f8f8] sm:text-sm dark:hover:bg-raised ${item.id === tab ? 'text-mova dark:bg-[#251316] dark:text-signal' : 'text-[#666] dark:text-copy'}`}>
        <Icon name={item.id === tab ? item.active : item.icon} />{item.text}
      </button>)}
    </div>
  </nav>
}

function MovieCard({ movie, open, compact = false, shape = 'result', onMissing }: {
  movie: Movie; open: (movie: Movie) => void; compact?: boolean; shape?: 'rail' | 'result' | 'similar' | 'explore'; onMissing?: (id: string) => void
}) {
  const explore = shape === 'explore'
  const sample = explore ? exploreCardSamples[movie.id] : undefined
  const score = sample?.score || movie.score
  return <button aria-label={`View ${movie.title}`} onClick={() => open(movie)} className="group block w-full min-w-0 rounded-xl text-left">
    <span className={`relative block overflow-hidden rounded-xl bg-[#282427] ${shape === 'rail' ? 'aspect-[3/4]' : shape === 'similar' ? 'aspect-[186/229]' : 'aspect-[182/200]'}`}>
      <Artwork key={movie.poster || movie.backdrop} src={movie.poster || movie.backdrop} alternate={movie.backdrop}
        onMissing={movie.catalogPage ? () => onMissing?.(movie.id) : undefined} label={movie.title} absolute lazy className="inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105" />
      {score && <span className={`absolute rounded-md bg-mova font-title text-xs leading-[14px] font-bold text-white ${explore ? 'top-3 left-3 grid h-6 w-[34px] place-items-center' : `px-2.5 py-[5px] ${shape === 'rail' ? 'top-2 left-2' : 'top-3 left-3'}`}`}>{score}</span>}
    </span>
    {explore ? <span className="mt-3 block">
      <span className="flex min-w-0 items-center justify-between gap-2">
        <span title={movie.title} className="min-w-0 truncate font-title text-lg leading-[22px] font-bold text-ink">{movie.title}</span>
        <span className="shrink-0 whitespace-nowrap font-[family-name:var(--font-medium)] text-xs leading-[18px] font-[500] tracking-[.02em] text-mova dark:text-signal">{sample?.runtime || movie.runtime || 'Runtime TBA'}</span>
      </span>
      <span className="mt-1 block truncate font-[family-name:var(--font-medium)] text-xs leading-[18px] font-[500] tracking-[.02em] text-copy">{sample?.overview || movie.overview?.trim() || 'Synopsis coming soon.'}</span>
    </span> : !compact && <span className="mt-3 block">
      <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="font-title text-lg leading-[22px] font-bold text-ink">{movie.title}</span>
        {movie.runtime && <span className="text-xs leading-[18px] text-mova dark:text-signal">{movie.runtime}</span>}
      </span>
      {movie.overview && <span className="mt-1 block line-clamp-2 text-xs leading-[18px] tracking-[.02em] text-copy md:text-sm md:leading-5">{movie.overview}</span>}
    </span>}
  </button>
}
function MovieGrid({ movies, open, similar = false, explore = false, onMissing }: {
  movies: Movie[]; open: (movie: Movie) => void; similar?: boolean; explore?: boolean; onMissing?: (id: string) => void
}) {
  return <div className={`grid grid-cols-2 items-start ${similar ? 'gap-2 sm:grid-cols-3 lg:grid-cols-4' : 'gap-4 sm:grid-cols-3 lg:grid-cols-4'}`}>
    {movies.map(movie => <MovieCard key={movie.id} movie={movie} open={open} onMissing={onMissing} compact={similar} shape={similar ? 'similar' : explore ? 'explore' : 'result'} />)}
  </div>
}
const gridPageSize = 48
function CatalogSkeleton({ shelf = false }: { shelf?: boolean }) {
  return <div aria-hidden="true" className={shelf ? 'flex gap-2 overflow-hidden pb-2 md:gap-4' : 'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4'}>
    {Array.from({ length: shelf ? shelfSize : 8 }, (_, index) => <div key={index}
      className={`${shelf ? 'w-[30%] min-w-24 shrink-0 sm:w-36 lg:w-44' : 'min-w-0'} ${!shelf && index >= 4 ? 'hidden lg:block' : ''}`}>
      <div className={`relative overflow-hidden rounded-xl motion-safe:animate-catalog-breathe ${shelf ? 'aspect-[3/4]' : 'aspect-[182/200]'}`}>
        <PosterPlaceholder />
      </div>
      {!shelf && <div className="mt-3 space-y-2 motion-safe:animate-catalog-breathe">
        <div className="h-4 w-3/4 rounded-full bg-[#ecddd9] dark:bg-edge" /><div className="h-3 w-1/2 rounded-full bg-[#f3e7e3] dark:bg-raised" />
      </div>}
    </div>)}
  </div>
}
function CatalogLoading({ count, compact = false }: { count: number; compact?: boolean }) {
  return <div role="status" className="flex items-center gap-3 rounded-xl border border-[#eedad8] bg-[#fff6f3] px-4 py-3 text-sm dark:border-edge dark:bg-panel">
    <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-[#e5b6bd] border-t-[#a81132] motion-safe:animate-spin" />
    <div><p className="font-title font-bold text-[#712433] dark:text-ink">{count ? 'Loading more movies…' : 'Loading movies…'}</p>
      {!compact && <p className="text-copy">{count ? `${count} of ${catalogTarget} movies available.` : 'Getting the catalog ready.'}</p>}
    </div>
  </div>
}
function CatalogGrid({ movies, open, onMissing }: { movies: Movie[]; open: (movie: Movie) => void; onMissing: (id: string) => void }) {
  const [limit, setLimit] = useState(gridPageSize)
  return <>
    <MovieGrid movies={movies.slice(0, limit)} open={open} onMissing={onMissing} explore />
    {limit < movies.length && <button type="button" className={`${redButton} mt-5`} onClick={() => setLimit(previous => previous + gridPageSize)}>
      Show more movies ({Math.min(limit, movies.length)} of {movies.length})
    </button>}
  </>
}
function HomeHero({ catalog, open, explore, notify, themeControl }: { catalog: Movie[]; open: (movie: Movie) => void; explore: () => void; notify: () => void; themeControl: ReactNode }) {
  const [lineup, setLineup] = useState(heroMovies)
  const [index, setIndex] = useState(0)
  const [autoplay, setAutoplay] = useState<boolean | null>(null)
  const [reducedMotion, setReducedMotion] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [dragging, setDragging] = useState(false)
  const gesture = useRef<{ pointer: number; x: number; y: number } | null>(null)
  const active = lineup[index]
  const rotates = autoplay ?? !reducedMotion

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(preference.matches)
    sync()
    preference.addEventListener('change', sync)
    return () => preference.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!rotates || hovered || focused || dragging) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex(current => (current + 1) % lineup.length)
    }, heroInterval)
    return () => window.clearInterval(timer)
  }, [index, lineup, rotates, hovered, focused, dragging])

  function step(direction: number) {
    setIndex(current => (current + direction + lineup.length) % lineup.length)
  }
  function refreshHero() {
    const next = nextHeroLineup(lineup, catalog)
    if (next.length !== heroMovies.length) return
    setLineup(next)
    setIndex(0)
  }
  function startDrag(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('button')) return
    gesture.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
  }
  function endDrag(event: PointerEvent<HTMLElement>, swipe = false) {
    const start = gesture.current
    if (!start || start.pointer !== event.pointerId) return
    gesture.current = null
    setDragging(false)
    const offsetX = event.clientX - start.x
    const offsetY = event.clientY - start.y
    if (swipe && Math.abs(offsetX) >= 40 && Math.abs(offsetX) > Math.abs(offsetY) * 1.25) step(offsetX < 0 ? 1 : -1)
  }

  return <section aria-label="Featured movies" aria-roledescription="carousel"
    onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
    onPointerLeave={event => { if (event.pointerType === 'mouse') setHovered(false) }}
    onPointerDown={startDrag} onPointerUp={event => endDrag(event, true)}
    onPointerCancel={event => endDrag(event)} onLostPointerCapture={event => endDrag(event)}
    onFocus={event => { if (event.target.matches(':focus-visible')) setFocused(true) }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
    onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      step(event.key === 'ArrowLeft' ? -1 : 1)
    }}
    onDragStart={event => event.preventDefault()}
    className={`relative isolate mx-auto flex min-h-[360px] max-w-[1200px] touch-pan-y select-none flex-col justify-between overflow-hidden bg-[#201d18] text-white sm:min-h-[400px] sm:rounded-b-2xl lg:min-h-[455px] dark:bg-cinema ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div key={active.id} className="absolute inset-0 motion-safe:animate-dissolve">
        <Artwork src={active.backdrop || active.poster} alternate={active.poster} label={active.title} absolute className="inset-0 h-full w-full object-cover object-[center_28%] sm:left-auto sm:w-[79%] lg:w-[72%]" />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#15120f_0%,#15120fee_22%,#15120f16_68%,#15120fb8_100%)] sm:bg-[linear-gradient(90deg,#201d18_8%,#201d18ef_27%,#201d1826_76%),linear-gradient(0deg,#15120fcf,transparent_58%,#15120f5e)]" />
      <div className="absolute inset-0 hidden bg-[linear-gradient(0deg,#0c0c0e_1%,#0c0c0ee8_27%,#0c0c0e17_68%,#0c0c0ee0)] sm:bg-[linear-gradient(90deg,#0c0c0e_10%,#0c0c0ecf_33%,transparent_78%),linear-gradient(0deg,#0c0c0e,transparent_65%,#0c0c0ed4)] dark:block" />
    </div>
    <header className="flex items-center justify-between px-5 pt-[clamp(24px,10vw,56px)] sm:px-10 sm:pt-6">
      <button type="button" aria-label="MOVA: Refresh featured movies" title="Refresh featured movies" onClick={refreshHero} className={`${iconButton} -ml-1.5 hover:bg-white/20`}>
        <Icon name="mark" />
      </button>
      <div className="flex items-center gap-1 sm:gap-2">
        {themeControl}
        <button aria-label="Search movies" onClick={explore} className={`${iconButton} hover:bg-white/20`}><Icon name="search" /></button>
        <button aria-label="Notifications" onClick={notify} className={`${iconButton} hover:bg-white/20`}><Icon name="bell" /></button>
      </div>
    </header>
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-3 px-5 pb-5 sm:gap-6 sm:px-10 sm:pb-8">
      <div className="min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-center gap-x-2 text-sm font-semibold">
          <span className="rounded-full bg-black/70 px-2.5 py-1 dark:bg-[#a90f22] dark:tracking-wide">Featured</span>
          <span className="tabular-nums">{String(index + 1).padStart(2, '0')} / {String(lineup.length).padStart(2, '0')}</span>
        </div>
        <div aria-live={!rotates || hovered || focused || dragging ? 'polite' : 'off'} aria-atomic="true" className="space-y-1">
          <h1 className="wrap-anywhere font-title text-2xl leading-tight font-bold sm:text-4xl lg:text-5xl">{active.title}</h1>
          <p className="text-sm leading-5">{[active.year, active.genres].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className={redButton} aria-label={`Play: ${active.title}`} onClick={() => open(active)}><Icon name="play" />Play</button>
          <button type="button" aria-label={rotates ? 'Pause featured movies' : 'Play featured movies'} onClick={() => setAutoplay(!rotates)}
            className="grid size-11 place-items-center rounded-full border border-white/60 bg-black/60 text-white hover:bg-black">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 fill-current">{rotates ? <path d="M5 4h3v12H5zm7 0h3v12h-3z" /> : <path d="M6 3.5 16 10 6 16.5z" />}</svg>
          </button>
        </div>
      </div>
      <ul aria-label="Choose a featured movie" className="grid gap-1 rounded-xl bg-black/65 p-1.5">
        {lineup.map((movie, position) => <li key={movie.id}>
          <button type="button" onClick={() => setIndex(position)} aria-label={`Show ${movie.title}`} aria-current={position === index ? 'true' : undefined}
            className={`relative block h-11 w-12 rounded-md border-2 bg-[#26221e] hover:border-white sm:h-[50px] sm:w-[68px] ${position === index ? 'border-white ring-1 ring-white dark:border-signal dark:ring-signal' : 'border-transparent'}`}>
            <Artwork src={movie.poster || movie.backdrop} alternate={movie.backdrop} label={movie.title} className="size-full rounded-sm object-cover object-[center_25%]" />
          </button>
        </li>)}
      </ul>
    </div>
  </section>
}

function Shelf({ title, movies, open, seeAll, onMissing }: { title: string; movies: Movie[]; open: (movie: Movie) => void; seeAll: () => void; onMissing?: (id: string) => void }) {
  const drag = useRef<{ id: number; origin: number; scroll: number; lastX: number; lastTime: number; speed: number } | null>(null)
  const moved = useRef(false)
  const [dragging, setDragging] = useState(false)
  const scrollBehavior = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  function dragStart(event: PointerEvent<HTMLUListElement>) {
    moved.current = false
    const list = event.currentTarget
    if (event.pointerType !== 'mouse' || event.button !== 0 || list.scrollWidth <= list.clientWidth) return
    list.scrollTo({ left: list.scrollLeft, behavior: 'instant' })
    drag.current = { id: event.pointerId, origin: event.clientX, scroll: list.scrollLeft, lastX: event.clientX, lastTime: event.timeStamp, speed: 0 }
  }
  function dragMove(event: PointerEvent<HTMLUListElement>) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId || !(event.buttons & 1)) return
    const offset = event.clientX - gesture.origin
    if (!moved.current && Math.abs(offset) < 6) return
    const list = event.currentTarget
    if (!moved.current) {
      moved.current = true
      list.setPointerCapture(event.pointerId)
      setDragging(true)
    }
    list.scrollLeft = gesture.scroll - offset
    gesture.speed = (gesture.lastX - event.clientX) / Math.max(8, event.timeStamp - gesture.lastTime)
    gesture.lastX = event.clientX
    gesture.lastTime = event.timeStamp
  }
  function dragEnd(event: PointerEvent<HTMLUListElement>, glide = false) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    drag.current = null
    setDragging(false)
    const list = event.currentTarget
    if (list.hasPointerCapture(event.pointerId)) list.releasePointerCapture(event.pointerId)
    if (glide && moved.current && event.timeStamp - gesture.lastTime < 80 && scrollBehavior() === 'smooth') {
      list.scrollBy({ left: Math.max(-210, Math.min(210, gesture.speed * 100)), behavior: 'smooth' })
    }
  }
  const railId = `shelf-${normalize(title).replaceAll(' ', '-')}`
  return <section className="min-w-0" aria-labelledby={`${railId}-title`}>
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 id={`${railId}-title`} className={heading}>{title}</h2>
      <button onClick={seeAll} aria-label={`See all: ${title}`} className="min-h-11 shrink-0 rounded font-title text-sm font-bold text-mova hover:underline dark:text-signal">See all</button>
    </div>
    <ul id={railId} aria-label={title} tabIndex={0}
      onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={event => dragEnd(event, true)} onPointerCancel={event => dragEnd(event)}
      onPointerLeave={event => { if (!moved.current) dragEnd(event) }} onLostPointerCapture={event => dragEnd(event)}
      onClickCapture={event => { if (moved.current && event.detail > 0) { event.preventDefault(); event.stopPropagation(); moved.current = false } }}
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        const list = event.currentTarget
        const step = (list.children[1] as HTMLElement | undefined)?.offsetLeft ?? list.clientWidth
        list.scrollBy({ left: event.key === 'ArrowLeft' ? -step : step, behavior: scrollBehavior() })
      }}
      className={`relative -ml-1 -mr-(--shelf-gutter) flex select-none items-start gap-2 overflow-x-auto overscroll-x-contain py-1 pl-1 [--shelf-gutter:max(1.5rem,calc(50cqw-600px+1.5rem))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-4 ${dragging ? 'cursor-grabbing [&_button]:cursor-grabbing' : 'cursor-grab [&_button]:cursor-grab'}`}>
      {movies.map(movie => <li key={movie.id} className="w-[30%] min-w-24 shrink-0 last:mr-(--shelf-gutter) sm:w-36 lg:w-44">
        <MovieCard movie={movie} open={open} onMissing={onMissing} compact shape="rail" />
      </li>)}
    </ul>
  </section>
}

type Sheet = { title: string; text?: string; movie?: Movie; video?: string; rating?: string }
type Collection = { title: string; movies: Movie[]; catalog?: CatalogSection }
type MovaRoute = { depth: number; tab: Tab; collection?: Collection; assistant?: boolean; movieId?: string; hash?: string; sheet?: Sheet }
const homeRoute: MovaRoute = { depth: 0, tab: 'home' }
const activeRoute = (history: History) => (history.state as { movaRoute?: MovaRoute } | null)?.movaRoute
function startMovaHistory(history: History, hash: string) {
  const savedRoute = activeRoute(history)
  if (savedRoute && (savedRoute.hash ?? '') === hash) return savedRoute
  const movieId = new URLSearchParams(hash.slice(1)).get('movie')
  if (!movieId) {
    history.replaceState({ ...history.state, movaRoute: homeRoute }, '')
    return homeRoute
  }
  // A shared movie link still needs a Home entry behind it for Back.
  history.replaceState({ ...history.state, movaRoute: homeRoute }, '', '#')
  const detail: MovaRoute = { ...homeRoute, depth: 1, movieId, hash }
  history.pushState({ movaRoute: detail }, '', hash)
  return detail
}

function Dialog({ sheet, close, children }: { sheet: Sheet | null; close: () => void; children?: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    if (sheet && element && !element.open) element.showModal()
    if (!sheet && element?.open) element.close()
  }, [sheet])
  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); close() }} onClick={event => { if (event.target === event.currentTarget) close() }}
    className="m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-xl rounded-2xl bg-white text-ink backdrop:bg-black/55 dark:border dark:border-edge dark:bg-panel">
    {sheet && <div className="animate-dissolve space-y-4 p-6">
      <header className="flex items-center justify-between gap-2">
        <h2 id="dialog-title" className={heading}>{sheet.title}</h2>
        <button className={iconButton} onClick={close} aria-label="Close dialog"><span aria-hidden="true" className="text-2xl">×</span></button>
      </header>
      {sheet.text && <p className="text-sm text-copy">{sheet.text}</p>}
      {sheet.rating && <p className="font-title text-3xl font-bold text-mova dark:text-signal">{sheet.rating} / 10</p>}
      {sheet.video && <iframe title={sheet.title} src={`https://www.youtube-nocookie.com/embed/${sheet.video}`} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="aspect-video w-full rounded-xl bg-black" />}
      {sheet.movie && <a className={redButton} href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${sheet.movie.title} official trailer`)}`} target="_blank" rel="noreferrer">Find an official trailer</a>}
      {children}
    </div>}
  </dialog>
}

function Detail({ movie, back, open, saved, toggleSave, download, show, suggestions }: {
  movie: Movie; back: () => void; open: (movie: Movie) => void; saved: boolean; toggleSave: () => void
  download: () => void; show: (sheet: Sheet) => void; suggestions: Movie[]
}) {
  const isAvatar = movie.id === 'avatar'
  const [tab, setTab] = useState(isAvatar ? 'Trailers' : 'Details')
  const [expanded, setExpanded] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const isSeries = movie.id.startsWith('series-')
  const overview = movie.overview?.trim() || `There’s no synopsis for ${movie.title} yet. Watch the trailer or explore related titles to learn more.`
  const trailerAction = () => show(isAvatar ? { title: 'Trailer 3: Final', text: 'Official trailer preview', video: trailers[0].video, movie } : { title: `${movie.title} · Trailer`, text: 'Find the official trailer or preview on YouTube.', movie })
  const metadata = isAvatar ? ['13+', 'United States', 'Subtitle'] : movie.language ? [movie.language.toUpperCase()] : []
  const detailTabs = isAvatar ? ['Trailers', 'More Like This'] : ['Details', 'Trailers', 'More Like This']
  const detailFacts = [
    ['Format', isSeries ? 'TV series' : 'Movie'],
    ['Release date', movie.releaseDate || movie.year || 'Not listed'],
    ['Genre', movie.genres || 'Not listed'],
    ['Runtime', movie.runtime || 'Not listed'],
    ['Rating', movie.score ? `${movie.score} / 10` : 'Not yet rated'],
  ]
  return <article className="mx-auto w-full max-w-[1200px] animate-dissolve pb-10">
    <div className="relative aspect-[428/320] max-h-[490px] overflow-hidden bg-[#0d1218] sm:aspect-[2/1] sm:rounded-b-2xl">
      <Artwork key={movie.id} src={movie.backdrop || movie.poster} alternate={movie.poster} label={movie.title} absolute className={`inset-0 size-full ${isAvatar ? 'object-cover sm:object-contain' : 'object-cover object-[center_28%]'}`} />
      <div className="absolute inset-x-6 top-[clamp(24px,17vw,70px)] flex justify-between text-white sm:top-6">
        <button aria-label="Back" onClick={back} className={`${iconButton} bg-black/20 hover:bg-black/50`}><Icon name="back" /></button>
        <button aria-label="Casting options" onClick={() => show({ title: 'Cast to a device', text: 'Casting is not available in this prototype. Open an official trailer to use your device’s playback options.', movie })} className={`${iconButton} bg-black/20 hover:bg-black/50`}><Icon name="cast" /></button>
      </div>
      <button aria-label="Open trailer with sound controls" onClick={trailerAction} className={`${iconButton} absolute right-6 bottom-[18px] border border-white/20 bg-black/45 text-white hover:bg-black/65`}><Icon name="muted" /></button>
    </div>
    <div className="px-6 pt-4 sm:pt-6">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2">
        <h1 className="min-w-0 flex-1 font-title text-2xl leading-[29px] font-bold">{movie.title}</h1>
        <div className="flex">
          <button aria-pressed={saved} aria-label={saved ? 'Remove from My List' : 'Save to My List'} onClick={toggleSave} className={`${iconButton} ${saved ? 'bg-[#fceced] dark:bg-[#38191e]' : ''}`}><Icon name="bookmark" /></button>
          <button aria-label="Share movie" className={iconButton} onClick={async () => {
            const url = new URL(window.location.href)
            url.hash = movieHash(movie)
            try { await navigator.clipboard.writeText(url.href); show({ title: 'Link copied', text: movie.title }) }
            catch { show({ title: 'Share movie', text: url.href }) }
          }}><Icon name="share" /></button>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2.5">
        {movie.score && <button aria-label={`${movie.score} out of 10 rating`} onClick={() => show({ title: 'Movie rating', rating: movie.score })} className="flex min-h-11 items-center gap-2 rounded text-xs text-mova dark:text-signal"><Icon name="star" />{movie.score}<Icon name="chevron" /></button>}
        {movie.year && <span className="font-semi text-sm font-semibold text-copy">{movie.year}</span>}
        {metadata.map(label => <button key={label} aria-pressed={selected.includes(label)} onClick={() => setSelected(value => value.includes(label) ? value.filter(item => item !== label) : [...value, label])} className={`flex min-h-11 items-center rounded-md font-semi text-xs font-semibold ${selected.includes(label) ? 'text-white' : 'text-mova dark:text-signal'}`}>
          <span className={`rounded-md border border-mova px-2.5 py-2 ${selected.includes(label) ? 'animate-select-chip' : ''}`}>{label}</span>
        </button>)}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:max-w-[470px]">
        <button onClick={trailerAction} className={`${redButton} font-semi text-base font-semibold`}><Icon name="play" />{isAvatar ? 'Play' : 'Watch trailer'}</button>
        <button onClick={download} className="flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-mova px-2 font-semi text-base font-semibold text-mova transition-colors hover:bg-[#fceced] dark:text-signal dark:hover:bg-[#38191e]"><Icon name="download" />Download</button>
      </div>
      <div className="mt-5 space-y-1 text-xs leading-[18px] tracking-[.02em] md:max-w-3xl md:text-sm md:leading-5">
        {movie.genres && <p>Genre: {movie.genres}{isAvatar ? ', ...' : ''}</p>}
        <p className="text-copy">{!expanded && overview.length > 152 ? `${overview.slice(0, 152).replace(/\s+\S*$/, '')}…` : overview}{overview.length > 152 && <> <button aria-expanded={expanded} onClick={() => setExpanded(x => !x)} className="rounded text-mova hover:underline dark:text-signal">{expanded ? 'View Less' : 'View More'}</button></>}</p>
      </div>
      {!!movie.cast?.length && <ul aria-label="Cast and crew" className="mt-7 -mr-6 flex gap-5 overflow-x-auto pb-2 pr-6 sm:mr-0">
        {movie.cast.slice(0, 8).map(person => <li key={person.name} className="flex shrink-0 items-center gap-3">
          <Artwork key={person.image} src={person.image} label={person.name.slice(0, 1)} className="size-10 rounded-full object-cover" />
          <div className="max-w-[76px] text-[10px] leading-3 md:max-w-[112px] md:text-sm md:leading-4"><p className="max-w-[9ch] font-title font-bold">{person.name}</p><p className="mt-1 font-semi font-semibold text-copy">{person.role}</p></div>
        </li>)}
      </ul>}
      <div role="tablist" aria-label="Movie extras" className="mt-3 flex border-b-2 border-[#ededed] dark:border-edge">
        {detailTabs.map((label, index) => <button key={label} id={`extra-${index}`} role="tab" aria-selected={tab === label} aria-controls="extras" tabIndex={tab === label ? 0 : -1} onClick={() => setTab(label)} onKeyDown={event => {
          if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
            event.preventDefault()
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? detailTabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + detailTabs.length) % detailTabs.length
            setTab(detailTabs[next]); document.getElementById(`extra-${next}`)?.focus()
          }
        }} className={`relative min-h-[53px] flex-1 rounded font-semi text-base font-semibold ${tab === label ? 'text-mova after:absolute after:inset-x-0 after:-bottom-0.5 after:h-1 after:rounded-full after:bg-mova dark:text-signal' : 'text-copy'}`}>{label}</button>)}
      </div>
      <div id="extras" role="tabpanel" aria-labelledby={`extra-${detailTabs.indexOf(tab)}`} className="pt-6">
        <div key={tab} className="animate-dissolve">
          {tab === 'Details' ? <section aria-label={`About ${movie.title}`} className="space-y-5">
            <h2 className={heading}>About this {isSeries ? 'series' : 'movie'}</h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-5 rounded-xl bg-neutral-100 p-4 sm:grid-cols-3 sm:p-5 dark:bg-panel">
              {detailFacts.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-sm text-copy">{label}</dt><dd className="mt-1 font-semi text-base font-semibold">{value}</dd></div>)}
            </dl>
            <div className="flex flex-wrap gap-3">
              <button aria-pressed={saved} onClick={toggleSave} className={redButton}>{saved ? 'Remove from My List' : 'Add to My List'}</button>
              <button onClick={() => setTab('More Like This')} className="min-h-11 rounded-full border border-mova px-4 font-semi text-sm font-semibold text-mova hover:bg-[#fceced] dark:text-signal dark:hover:bg-[#38191e]">Explore related titles</button>
            </div>
          </section> : tab === 'More Like This' ? <MovieGrid movies={suggestions} open={open} similar /> : isAvatar ?
            <div className="grid gap-3 md:grid-cols-2">{trailers.map(trailer => <button key={trailer.title} onClick={() => show({ title: trailer.title, video: trailer.video, movie })} className="flex items-center gap-5 rounded-xl text-left transition-colors hover:bg-[#f7f7f7] dark:hover:bg-panel">
              <span className="relative grid aspect-[150/113] w-[min(42%,150px)] shrink-0 place-items-center overflow-hidden rounded-xl">
                <Artwork src={asset(trailer.image)} label={trailer.title} absolute className="inset-0 size-full object-cover" />
                <span className="relative"><Icon name="bigPlay" /></span>
              </span>
              <span className="flex flex-col items-start gap-3"><span className="font-title text-lg leading-[22px] font-bold">{trailer.title}</span><span className="font-semi text-sm font-semibold text-copy">{trailer.duration}</span>{trailer.update && <span className="rounded-md bg-[#fceced] px-2.5 py-1.5 font-semi text-xs font-semibold text-mova dark:bg-[#38191e] dark:text-signal">Update</span>}</span>
            </button>)}</div> : <button className={redButton} onClick={trailerAction}><Icon name="play" />Find a trailer</button>}
        </div>
      </div>
    </div>
  </article>
}

const normalizeDisplay = (tag: string) => tag.replace(/^./u, letter => letter.toUpperCase())

const quickStarts = [
  { label: 'Top rated in India', icon: 'quickStar' },
  { label: 'Trending now', icon: 'trend' },
  { label: 'Under 2 hours', icon: 'clock' },
] as const
const exampleHistory = { label: 'A comedy with Govinda and Madhuri', prompt: exampleQuery }
const knownRuntimes: Partial<Record<string, number>> = {
  wick: 101, 'pick-groundhog': 101, 'pick-superbad': 113, 'pick-game-night': 100, 'pick-grand-budapest': 99,
  'pick-others': 104, 'pick-sixth-sense': 107, 'pick-insidious': 103, 'pick-past-lives': 106, 'pick-arrival': 116,
}
type Recommendation = { movie: Movie; reason: string; percent?: number }
type SearchHistory = { label: string; prompt: string }
type AssistantAnswer = { title: string; note: string; closest: Recommendation[]; extras: { title: string; items: Recommendation[] }[] }
const assistantStopWords = new Set('tell looking something movies movie films film want wnat what which have has had would like find about that this with from only there then make give show please now some must kind similar more ever'.split(' '))
const promptAliases = { funny: 'comedy', scary: 'horror ghost haunted supernatural', spooky: 'ghost haunted supernatural', scifi: 'science fiction', romantic: 'romance love', futuristic: 'science fiction future' }
function runtimeMinutes(movie: Movie) {
  if (!movie.runtime) return knownRuntimes[movie.id]
  const time = movie.runtime.match(/(?:(\d+)\s*h)?\s*(?:(\d+)\s*m)?/)
  return time?.[0].trim() ? Number(time[1] || 0) * 60 + Number(time[2] || 0) : undefined
}
function assistantMatch(movies: Movie[], prompt: string, context = ''): AssistantAnswer {
  const query = normalize(prompt).replace(/\bsci fi\b/g, 'scifi')
  const source = uniqueMovies(movies)
  if (query.includes('govinda') && query.includes('madhuri') && query.includes('comedy')) {
    return {
      title: 'A comedy with Govinda & Madhuri', note: 'An action-comedy with a Madhuri cameo, plus an action drama starring both.',
      closest: exampleMatches.slice(0, 2),
      extras: [{ title: 'Govinda only', items: exampleMatches.slice(2, 4) }, { title: 'Madhuri Dixit only', items: exampleMatches.slice(4) }],
    }
  }
  const matchLimit = query.match(/\b(?:under|less than|max(?:imum)?) (\d+)\s*(hours?|hrs?|h|minutes?|mins?|m)\b/)
  const maxRuntime = matchLimit ? Number(matchLimit[1]) * (matchLimit[2].startsWith('h') ? 60 : 1) : null
  const eligible = maxRuntime === null ? source : source.filter(movie => (runtimeMinutes(movie) ?? Infinity) < maxRuntime)
  const rating = (movie: Movie) => Number(movie.score) || 0
  if (query === 'top rated in india' || query === 'trending now' || query === 'under 2 hours') {
    const trending = query === 'trending now'
    const india = query === 'top rated in india'
    const picks = india ? eligible.filter(movie => /^(?:hi|ta|te|ml|kn|bn|mr|gu|pa|as|or)$/.test(movie.language || '')) : eligible
    const ranked = picks
      .filter(movie => trending ? movie.popularity !== undefined : india ? !!movie.score : true)
      .sort((a, b) => trending ? (b.popularity ?? 0) - (a.popularity ?? 0) : rating(b) - rating(a))
    return { title: normalizeDisplay(prompt), note: trending ? 'Ranked by popularity in the loaded JSON Fakery catalog.' : india ? 'Highest-rated titles in Indian languages in this catalog.' : 'Only titles with a known runtime under two hours are included.', closest: ranked.slice(0, 7).map(movie => ({ movie, reason: trending ? 'Popular in the loaded catalog.' : india ? 'Ranked by catalog rating.' : `Known runtime: ${runtimeMinutes(movie)} minutes.` })), extras: [] }
  }
  const terms = [...new Set(query.replace(matchLimit?.[0] ?? /$^/, '').split(' ').filter(word => word.length >= 3 && !assistantStopWords.has(word)))].slice(0, 12)
  const contextTerms = [...new Set(normalize(context).split(' ').filter(word => word.length >= 3 && !assistantStopWords.has(word)))].slice(0, 8)
  const ranked = eligible.map(movie => {
    const title = ` ${normalize(movie.title)} `
    const metadata = ` ${normalize([movie.genres, ...((movie.cast ?? []).map(person => person.name))].join(' '))} `
    const overview = ` ${normalize([movie.overview, exploreCardSamples[movie.id]?.overview].join(' '))} `
    const relatedTerms = (word: string) => [word, ...(promptAliases[word as keyof typeof promptAliases] || '').split(' ').filter(Boolean)]
    const has = (field: string, word: string) => relatedTerms(word).some(value => field.includes(` ${value} `) || field.includes(` ${value}s `))
    const exactTitle = query === normalize(movie.title)
    const found = terms.filter(word => has(title, word) || has(metadata, word) || has(overview, word))
    const relevance = found.reduce((score, word) => score + (has(title, word) ? 4 : has(metadata, word) ? 3 : 1), 0)
    const carry = contextTerms.filter(word => has(title, word) || has(metadata, word) || has(overview, word)).length
    return { movie, found, weight: relevance + (exactTitle ? 20 : 0) + (relevance ? Math.min(3, carry) : 0) }
  }).filter(item => item.weight > 0 || (maxRuntime !== null && terms.length === 0)).sort((a, b) => b.weight - a.weight || rating(b.movie) - rating(a.movie))
  const picks = ranked.slice(0, 8).map(({ movie, found }) => ({
    movie,
    reason: found.length ? `Matches: ${found.join(', ')}.` : `Known runtime: ${runtimeMinutes(movie)} minutes.`,
    percent: terms.length ? Math.round(found.length / terms.length * 100) : undefined,
  }))
  return {
    title: 'Movies for your prompt', note: picks.length ? 'Ranked by the words in your prompt and the details available for each movie.' : 'No close matches in the loaded catalog. Try a title, actor, genre, or plot detail.',
    closest: picks.slice(0, 4), extras: picks.length > 4 ? [{ title: 'Related picks', items: picks.slice(4) }] : [],
  }
}

type VoiceResult = { results: ArrayLike<ArrayLike<{ transcript: string }>> }
type VoiceRecognition = {
  lang: string; interimResults: boolean
  onresult: ((event: VoiceResult) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void; stop: () => void; abort: () => void
}
type VoiceWindow = Window & { SpeechRecognition?: new () => VoiceRecognition; webkitSpeechRecognition?: new () => VoiceRecognition }
const waveform = [6, 12, 20, 12, 28, 40, 28, 18, 32, 18, 10, 6, 14]
const assistantSquare = 'grid size-11 shrink-0 place-items-center rounded-xl'
const neutralControl = 'bg-[#f5f5f5] hover:bg-neutral-200 dark:bg-raised dark:hover:bg-edge'
const caption = 'text-xs leading-[18px] tracking-[.02em]'
const itemTitle = 'font-title text-lg leading-[22px] font-bold'

function AssistantMatches({ title, items, open, onMissing, compact = false, smallHeading = false }: {
  title: string; items: Recommendation[]; open: (movie: Movie) => void; onMissing: (id: string) => void; compact?: boolean; smallHeading?: boolean
}) {
  const id = useId()
  if (!items.length) return null
  return <section aria-labelledby={id} className="min-w-0 space-y-3">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h3 id={id} className={smallHeading ? 'font-title text-sm leading-[19px] font-bold' : itemTitle}>{title}</h3>
      {items.length > 1 && <p className={`${caption} text-copy`}>{items.length} films · Swipe →</p>}
    </div>
    <ul aria-labelledby={id} tabIndex={0} className="-mx-6 flex snap-x snap-proximity items-start gap-3 overflow-x-auto overscroll-x-contain px-6 pb-1 [scrollbar-width:none] sm:-mx-1 sm:px-1">
      {items.map(({ movie, reason, percent }) => {
        const minutes = runtimeMinutes(movie)
        const time = movie.runtime || (minutes ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : '')
        return <li key={movie.id} className={`min-w-0 shrink-0 snap-start ${items.length === 1 ? 'w-full' : 'w-[min(336px,calc(100%-24px))]'}`}>
          <button onClick={() => open(movie)} className="group flex w-full items-start gap-2.5 rounded-2xl border border-[#eee] px-3 py-2.5 text-left hover:border-neutral-400 dark:border-edge dark:bg-panel dark:hover:border-signal">
            <Artwork src={movie.poster || movie.backdrop} alternate={movie.backdrop} onMissing={movie.catalogPage ? () => onMissing(movie.id) : undefined}
              label={movie.title} lazy className={`shrink-0 rounded-lg object-cover ${compact ? 'h-[82px] w-[62px]' : 'h-[100px] w-[82px]'}`} />
            <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
              <span className="wrap-anywhere font-title text-sm leading-[19px] font-bold">{movie.title}</span>
              <span className={`${caption} text-copy`}>{[movie.year, time].filter(Boolean).join(' · ')}{movie.score && <>{(movie.year || time) ? ' · ' : ''}<span className="font-rating-symbol">★</span> {movie.score}</>}{!movie.year && !time && !movie.score && 'Details not listed'}</span>
              {movie.overview && <span className={`${caption} line-clamp-2 text-copy`}>{movie.overview}</span>}
              <span className={caption}>{reason}</span>
              {percent !== undefined && <span className={`${caption} rounded-full bg-mova px-2 py-0.5 text-white`}>{percent}% match</span>}
            </span>
          </button>
        </li>
      })}
    </ul>
  </section>
}

function MovieAssistant({ movies, historyItems, onSearch, close, open, onMissing, initialDraft }: {
  movies: Movie[]; historyItems: SearchHistory[]; onSearch: (prompt: string) => void
  close: () => void; open: (movie: Movie) => void; onMissing: (id: string) => void; initialDraft: string
}) {
  const [draft, setDraft] = useState(initialDraft)
  const [stage, setStage] = useState<'welcome' | 'review' | 'voice' | 'results'>(initialDraft ? 'review' : 'welcome')
  const [submitted, setSubmitted] = useState('')
  const [context, setContext] = useState('')
  const [voiceError, setVoiceError] = useState('')
  const [spoken, setSpoken] = useState('')
  const recognition = useRef<VoiceRecognition | null>(null)
  const beforeVoice = useRef<'welcome' | 'review' | 'results'>('welcome')
  const transcript = useRef('')
  const composer = useRef<HTMLTextAreaElement>(null)
  const stageHeading = useRef<HTMLHeadingElement>(null)
  const answer = submitted ? assistantMatch(movies, submitted, context) : null
  const terms = normalize(draft)
  const historyRows = historyItems.some(item => normalize(item.prompt) === normalize(exampleQuery)) ? historyItems : [...historyItems, exampleHistory]
  useEffect(() => () => {
    const active = recognition.current
    recognition.current = null
    active?.abort()
  }, [])
  useEffect(() => {
    if (stage === 'voice' || stage === 'results') stageHeading.current?.focus({ preventScroll: true })
  }, [stage, submitted])
  function review(prompt: string) {
    setDraft(prompt)
    setStage(submitted ? 'results' : 'review')
    composer.current?.focus({ preventScroll: true })
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const prompt = draft.trim()
    if (!terms) return
    setContext(submitted)
    setSubmitted(prompt)
    onSearch(prompt)
    setDraft('')
    setStage('results')
    window.scrollTo(0, 0)
  }
  function startVoice() {
    if (stage === 'voice') return
    beforeVoice.current = stage
    setVoiceError('')
    setSpoken('')
    transcript.current = ''
    setStage('voice')
    const browser = window as VoiceWindow
    const Recognition = browser.SpeechRecognition || browser.webkitSpeechRecognition
    if (!Recognition) { setVoiceError('Voice input isn’t available in this browser. You can type your prompt instead.'); return }
    const active = new Recognition()
    recognition.current = active
    active.lang = navigator.language || 'en-US'
    active.interimResults = true
    active.onresult = event => {
      if (recognition.current !== active) return
      transcript.current = Array.from(event.results, result => result[0].transcript).join(' ').trim()
      setSpoken(transcript.current)
    }
    active.onerror = event => {
      if (recognition.current !== active) return
      recognition.current = null
      setVoiceError(event.error === 'not-allowed' ? 'Microphone access was not granted. You can type your prompt instead.' : 'No voice input was captured. You can type your prompt instead.')
    }
    active.onend = () => {
      if (recognition.current !== active) return
      recognition.current = null
      if (transcript.current) review(transcript.current)
      else setVoiceError('No voice input was captured. You can type your prompt instead.')
    }
    try { active.start() } catch { recognition.current = null; setVoiceError('Voice input could not start. You can type your prompt instead.') }
  }
  function endVoice(cancel: boolean) {
    const active = recognition.current
    if (cancel) {
      recognition.current = null
      active?.abort()
      setStage(beforeVoice.current)
      return
    }
    if (active) active.stop()
    else review(transcript.current || draft)
  }
  return <article className="mx-auto flex min-h-dvh w-full max-w-[760px] animate-dissolve flex-col bg-white dark:bg-cinema">
    <header className="flex items-center gap-3 px-6 pt-[clamp(24px,10vw,60px)] pb-4 sm:pt-8">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-mova bg-[#fceced] dark:bg-[#38191e]"><Icon name="spark" /></span>
      <div className="min-w-0 flex-1"><h1 className={itemTitle}>Movie assistant</h1><p className={`${caption} text-copy`}>MOVA AI</p></div>
      <button type="button" aria-label="Close assistant" onClick={close} className={`${assistantSquare} ${neutralControl}`}><Icon name="searchClose" /></button>
    </header>
    <div key={stage} className="flex flex-1 animate-dissolve flex-col px-6 pt-6 pb-4">
      {stage === 'voice' ? <div className="space-y-14 pt-8 sm:pt-12">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-mova"><Icon name="listeningMic" /></span>
          <h2 ref={stageHeading} tabIndex={-1} className="font-title text-2xl leading-[29px] font-bold outline-none">{voiceError ? 'Voice input unavailable' : 'Listening…'}</h2>
          <p className="font-semi text-base leading-[22px] font-semibold text-copy" role="status">{voiceError || spoken || 'Describe the kind of movie you want.'}</p>
          {!voiceError && <div aria-hidden="true" className="flex h-10 items-center justify-center gap-1">
            {waveform.map((height, index) => <span key={index} className="w-1 rounded bg-mova" style={{ height }} />)}
          </div>}
        </div>
        <button type="button" onClick={() => endVoice(true)} className={`min-h-11 w-full rounded-xl px-3 font-title text-sm font-bold ${neutralControl}`}>Cancel voice input</button>
      </div> : stage === 'results' && answer ? <div className="space-y-5">
        <p className="ml-auto w-fit max-w-[84%] wrap-anywhere rounded-2xl bg-[#fceced] p-3 font-semi text-sm leading-5 font-semibold dark:bg-[#38191e]">{submitted}</p>
        <div className="space-y-1">
          <div className={`flex items-center gap-1.5 ${caption} text-copy`}><Icon name="responseSpark" /> MOVA AI</div>
          <h2 ref={stageHeading} tabIndex={-1} className={`${heading} outline-none`}>{answer.title}</h2>
          <p className="font-semi text-sm leading-5 font-semibold text-copy">{answer.note}</p>
        </div>
        <AssistantMatches title="Closest matches" items={answer.closest} open={open} onMissing={onMissing} />
        {!!answer.extras.length && <div className="space-y-3 border-t border-[#eee] pt-3 dark:border-edge">
          <div><h3 className={itemTitle}>More from your prompt</h3><p className={`${caption} mt-1 text-copy`}>{answer.title.includes('Govinda & Madhuri') ? 'Three picks that match one actor or part of the mood.' : 'More titles that match part of your prompt.'}</p></div>
          {answer.extras.map(group => <AssistantMatches key={group.title} title={group.title} items={group.items} open={open} onMissing={onMissing} compact smallHeading />)}
        </div>}
      </div> : <>
        <section className="flex items-start gap-3 rounded-3xl bg-[#f5f5f5] p-6 dark:bg-panel">
          <span className="relative h-[39px] w-[37px] shrink-0 overflow-hidden"><img alt="" src={asset('c62bee3d3fd7b1db.png')} className="absolute -top-[17.95%] -left-[18.92%] h-[130.77%] w-[137.84%] max-w-none" /></span>
          <div className="min-w-0 space-y-2"><h2 className="font-title text-2xl leading-[29px] font-bold">Hello, Vivek!</h2>
            <p className="font-[family-name:var(--font-assistant-body)] text-lg leading-[25px] font-normal text-copy">Tell me what you’re in the mood for. I’ll find a movie that fits.</p></div>
        </section>
        {stage === 'welcome' && <>
          <section className="mt-8 space-y-4">
            <div className="space-y-2"><h2 className={heading}>Quick starts</h2><p className="font-semi text-sm leading-5 font-semibold text-copy">Pick a shortcut to start exploring.</p></div>
            <div className="grid grid-cols-3 gap-2.5">
              {quickStarts.map(item => <button key={item.label} type="button" onClick={() => review(item.label)} className="flex min-h-[92px] min-w-0 flex-col items-start gap-2 rounded-2xl border border-[#eee] p-2.5 text-left font-semi text-sm leading-5 font-semibold hover:bg-[#f5f5f5] sm:p-3 dark:border-edge dark:hover:bg-panel"><Icon name={item.icon} />{item.label}</button>)}
            </div>
          </section>
          <section className="mt-8 space-y-4">
            <h2 className={itemTitle}>Your Previous Searches</h2>
            <ul className="space-y-2">{historyRows.slice(0, 5).map(item => <li key={item.prompt}>
              <button type="button" onClick={() => review(item.prompt)} className={`flex min-h-11 w-full items-center gap-3 rounded-2xl px-4 py-2 text-left font-semi text-sm leading-5 font-semibold ${neutralControl}`}><Icon name="historySpark" /><span className="min-w-0 flex-1 wrap-anywhere">{item.label}</span><Icon name="historyArrow" /></button>
            </li>)}</ul>
          </section>
        </>}
      </>}
    </div>
    <footer className="sticky bottom-0 z-10 space-y-1.5 bg-white px-6 pt-2 pb-[max(20px,env(safe-area-inset-bottom))] dark:bg-cinema">
      {stage === 'voice' ? <div className="flex items-center gap-2 rounded-2xl border border-mova bg-[#fceced] p-3 dark:bg-[#38191e]">
        <p className="min-w-0 flex-1 font-semi text-sm leading-5 font-semibold text-mova dark:text-signal">{voiceError ? 'Continue with text' : 'Listening…'}</p>
        <button type="button" onClick={() => endVoice(false)} aria-label={voiceError ? 'Continue with text' : 'Stop listening and review prompt'} className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-white dark:hover:bg-raised"><Icon name="assistantStop" /></button>
      </div> : <form onSubmit={submit} className={`flex items-center gap-2 rounded-2xl border bg-white p-3 dark:bg-panel ${terms ? 'border-mova' : 'border-[#eee] dark:border-edge'}`}>
        <textarea ref={composer} value={draft} rows={2} maxLength={260} aria-label={stage === 'results' ? 'Ask a follow-up' : 'Describe a movie or a mood'}
          placeholder={stage === 'results' ? 'Ask a follow-up…' : 'Describe a movie or a mood…'}
          onChange={event => { setDraft(event.target.value); if (stage === 'welcome') setStage('review') }}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }}
          className={`h-11 min-w-0 flex-1 resize-none rounded-md bg-transparent font-semi text-sm leading-5 font-semibold placeholder:text-copy ${terms ? 'py-0.5' : 'pt-3'}`} />
        <button type="button" onClick={startVoice} aria-label="Start voice input" className={`${assistantSquare} ${neutralControl}`}><Icon name="assistantMic" /></button>
        <button type="submit" disabled={!terms} aria-label="Find movie matches" className={`${assistantSquare} ${terms ? 'bg-mova hover:bg-[#bd0f1b]' : neutralControl}`}><Icon name={terms ? 'sendActive' : 'sendIdle'} /></button>
      </form>}
      <p className={`${caption} text-center text-copy`}>AI can make mistakes. Verify its output.</p>
    </footer>
  </article>
}

type LibraryKind = 'list' | 'downloads'
const libraryText = {
  list: {
    title: 'My List', intro: 'A shortlist for your next movie night.', empty: 'Your watchlist starts here',
    help: 'Open a movie and tap the bookmark to save it for later.', unit: 'saved',
  },
  downloads: {
    title: 'Downloads', intro: 'Movie detail files from this session.', empty: 'No files downloaded yet',
    help: 'Open a movie and tap Download to export its details as a JSON file. Videos aren’t available offline.', unit: 'downloaded',
  },
}
const quietButton = 'inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-[#ddd3d1] bg-white px-3 text-sm font-semibold text-ink hover:bg-[#f8eeeb] dark:border-edge dark:bg-panel dark:hover:bg-raised'
const libraryTitle = 'font-title text-3xl leading-tight font-bold sm:text-4xl'

function LibraryIllustration({ kind }: { kind: LibraryKind }) {
  return <svg aria-hidden="true" viewBox="0 0 360 210" className="mx-auto h-auto w-full max-w-[330px]">
    <ellipse cx="180" cy="182" rx="109" ry="12" fill="#eecdc6" />
    <circle cx="182" cy="98" r="77" fill="#fae2dd" />
    <circle cx="182" cy="98" r="91" fill="none" stroke="#e5aaa2" strokeDasharray="3 7" />
    <path d="M58 76v18m-9-9h18m244 38v18m-9-9h18M285 46v12m-6-6h12" fill="none" stroke="#a91228" strokeLinecap="round" strokeWidth="2" />
    {kind === 'list' ? <>
      <g transform="rotate(-15 139 103)"><rect x="98" y="44" width="88" height="124" rx="12" fill="#8f1a30" /><rect x="108" y="54" width="68" height="89" rx="6" fill="#f7b5a6" /><path d="m111 127 27-35 34 35z" fill="#b33c51" /></g>
      <g transform="rotate(13 221 109)"><rect x="176" y="48" width="88" height="124" rx="12" fill="#a83b32" /><rect x="186" y="58" width="68" height="89" rx="6" fill="#f5c599" /><circle cx="220" cy="101" r="23" fill="#bd6555" /></g>
      <g className="motion-safe:animate-library-lift"><rect x="135" y="32" width="90" height="134" rx="12" fill="#241a1c" /><rect x="145" y="42" width="70" height="94" rx="6" fill="#5b2331" /><path d="M166 65h28v51l-14-9-14 9z" fill="#ff9d9e" /><path d="M155 151h50" stroke="#efbdb8" strokeWidth="3" strokeLinecap="round" /></g>
    </> : <>
      <path d="M78 113h204l-21 55H99z" fill="#ad2237" />
      <g className="motion-safe:animate-library-lift"><path d="M146 33h55l25 25v84h-80z" fill="#fff9f5" stroke="#7d2330" strokeWidth="3" strokeLinejoin="round" /><path d="M201 33v25h25" fill="none" stroke="#7d2330" strokeWidth="3" /><path d="M186 68v35m-12-11 12 12 12-12" fill="none" stroke="#ae1933" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>
      <path d="M78 113h69l11 17h44l11-17h69l-21 55H99z" fill="#261c1f" /><path d="M161 150h38" stroke="#ffb4b3" strokeWidth="3" strokeLinecap="round" />
    </>}
  </svg>
}

function LibraryPage({ kind, movies, browse, open, action }: {
  kind: LibraryKind; movies: Movie[]; browse: () => void; open: (movie: Movie) => void; action: (movie: Movie) => void
}) {
  const text = libraryText[kind]
  const titleRef = useRef<HTMLHeadingElement>(null)
  return <section className="mx-auto w-full max-w-[920px] px-6 pt-[clamp(36px,10vw,66px)]">
    <header className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="space-y-1">
        <h1 ref={titleRef} tabIndex={-1} className={libraryTitle}>{text.title}</h1>
        <p className="text-base text-copy">{text.intro}</p>
      </div>
      <p className="rounded-full bg-[#f8eeeb] px-3 py-1.5 text-sm font-semibold text-[#7d2330] dark:bg-[#38191e] dark:text-signal" role="status">{movies.length} {text.unit}</p>
    </header>
    {!movies.length ? <div className="overflow-hidden rounded-[28px] border border-[#f1dcd5] bg-gradient-to-br from-[#fff7f2] via-[#fffaf8] to-[#f8e7e4] px-5 pt-6 pb-9 text-center motion-safe:animate-dissolve sm:px-10 sm:pt-9 dark:border-edge dark:from-[#27151a] dark:via-panel dark:to-cinema">
      <LibraryIllustration kind={kind} />
      <div className="mx-auto mt-3 max-w-sm space-y-3">
        <h2 className="font-title text-2xl font-bold">{text.empty}</h2>
        <p className="text-base text-copy">{text.help}</p>
        <button type="button" onClick={browse} className={redButton}>Explore movies <span aria-hidden="true">→</span></button>
      </div>
    </div> : <>
      <h2 className="mb-2 font-title text-lg font-bold">{kind === 'list' ? 'Saved movies' : 'Movie detail files'}</h2>
      <ul className="divide-y divide-[#eae0dd] border-y border-[#eae0dd] dark:divide-edge dark:border-edge">
        {movies.map(movie => <li key={movie.id} className="flex min-w-0 items-center gap-2 py-2 motion-safe:animate-dissolve sm:gap-4">
          <button type="button" onClick={() => open(movie)} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-lg py-1 text-left hover:bg-[#faf3f1] dark:hover:bg-panel">
            <Artwork src={movie.poster || movie.backdrop} label={movie.title} lazy className="h-16 w-11 shrink-0 overflow-hidden rounded-md object-cover" />
            <span className="min-w-0">
              <span className="block wrap-anywhere font-title text-lg leading-tight font-bold">{movie.title}</span>
              <span className="mt-1 block text-sm text-copy">{[movie.year, kind === 'downloads' ? 'JSON file' : movie.genres || 'Movie'].filter(Boolean).join(' · ')}</span>
            </span>
          </button>
          <button type="button" className={quietButton} aria-label={kind === 'list' ? `Remove ${movie.title} from My List` : `Download ${movie.title} again`}
            onClick={() => { if (kind === 'list') titleRef.current?.focus({ preventScroll: true }); action(movie) }}>{kind === 'list' ? 'Remove' : 'Get file'}</button>
        </li>)}
      </ul>
      {kind === 'downloads' && <p className="mt-4 text-sm text-copy">These files contain movie details only, not video.</p>}
    </>}
  </section>
}

function GuestProfile({ saved, downloads, go }: { saved: number; downloads: number; go: (target: Tab) => void }) {
  const links = [{ id: 'list', count: saved, label: 'My List', noun: 'saved movie' }, { id: 'downloads', count: downloads, label: 'Downloads', noun: 'movie detail file' }] as const
  return <section className="mx-auto w-full max-w-[920px] px-6 pt-[clamp(36px,10vw,66px)] motion-safe:animate-dissolve">
    <h1 className={`${libraryTitle} mb-6`}>Profile</h1>
    <div className="relative isolate overflow-hidden rounded-[28px] bg-[#251b1f] px-5 py-7 text-white sm:px-8 sm:py-10">
      <svg aria-hidden="true" viewBox="0 0 280 210" className="pointer-events-none absolute top-1/2 right-0 -z-10 w-48 -translate-y-1/2 opacity-50 sm:w-72">
        <circle cx="207" cy="105" r="93" fill="#69243b" /><circle cx="207" cy="105" r="76" fill="none" stroke="#dd8998" /><circle cx="207" cy="105" r="54" fill="none" stroke="#dd8998" strokeDasharray="3 7" /><path d="m75 188 192-166M94 209 279 47" stroke="#dd8998" />
      </svg>
      <div className="grid size-14 place-items-center rounded-2xl bg-[#ffebe7]"><Icon name="mark" /></div>
      <h2 className="mt-4 font-title text-2xl font-bold">Guest profile</h2>
      <p className="mt-1 max-w-xs text-base text-[#f2dede]">No account needed. Make yourself a watchlist and explore at your own pace.</p>
    </div>
    <h2 className="mt-7 mb-2 font-title text-lg font-bold">Your library</h2>
    <ul className="divide-y divide-[#eae0dd] border-y border-[#eae0dd] dark:divide-edge dark:border-edge">
      {links.map(({ id, count, label, noun }) => <li key={id}>
        <button type="button" onClick={() => go(id)} className="flex min-h-18 w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-[#faf3f1] dark:hover:bg-panel">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f8eeeb] dark:bg-raised"><Icon name={id} /></span>
          <span className="min-w-0 flex-1"><span className="block font-title text-lg font-bold">{label}</span><span className="block text-sm text-copy">{count} {noun}{count === 1 ? '' : 's'}</span></span>
          <span aria-hidden="true" className="pr-1 text-xl text-[#9a2133] dark:text-signal">→</span>
        </button>
      </li>)}
    </ul>
    <p className="mt-5 text-sm leading-relaxed text-copy">Your saved list and download history reset when you reload. Files you’ve already downloaded stay on your device.</p>
  </section>
}

const splashDuration = 1650

function SplashScreen() {
  return <div role="status" aria-label="Opening MOVA" style={{ animationDuration: `${splashDuration}ms` }}
    className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-[#fffaf8] text-[#261619] motion-safe:animate-splash-exit dark:bg-cinema">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,#ffe5e2_0%,transparent_65%)] dark:bg-[radial-gradient(ellipse_at_center,#311218_0%,transparent_65%)]" />
    <div aria-hidden="true" className="pointer-events-none absolute h-[min(65vh,30rem)] w-[min(80vw,26rem)] bg-[repeating-linear-gradient(90deg,transparent_0px,transparent_8px,#e21220_9px,#e21220_10px,transparent_11px,transparent_16px,#ad1438_17px,transparent_19px)] mask-[radial-gradient(ellipse_at_center,black,transparent_72%)] opacity-0 motion-safe:animate-splash-trails" />
    <svg aria-hidden="true" viewBox="0 0 108 34" className="relative h-auto w-[clamp(180px,58vw,320px)] overflow-visible text-mova drop-shadow-[0_10px_22px_#be15262b]">
      <g className="motion-safe:animate-splash-slide">
        <image href={asset(icons.mark)} x="1.4" y="2" width="30" height="30" className="motion-safe:animate-splash-mark [transform-box:fill-box] [transform-origin:center]" />
      </g>
      <path fill="currentColor" fillRule="evenodd" className="motion-safe:animate-splash-letters [transform-box:fill-box]"
        d="M41 5.5a11.5 11.5 0 1 0 0 23 11.5 11.5 0 0 0 0-23Zm0 4.6a6.9 6.9 0 1 1 0 13.8 6.9 6.9 0 0 1 0-13.8ZM54 6h5l6 15.7L71 6h5l-8.9 22h-4.2L54 6Zm32.5 0h5l8.8 22h-4.9l-1.8-4.7h-9.2L82.6 28h-4.9l8.8-22Zm-0.5 13h6l-3-8-3 8Z" />
    </svg>
  </div>
}

export default function App() {
  const [dark, setDark] = useState(() => {
    try { return window.localStorage.getItem('mova-theme') !== 'light' }
    catch { return true }
  })
  const [route, setRoute] = useState(homeRoute)
  const routeRef = useRef(route)
  const { tab, collection, assistant: assistantOpen, sheet } = route
  const [clues, setClues] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [assistantHistory, setAssistantHistory] = useState<SearchHistory[]>([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchPointerFocus, setSearchPointerFocus] = useState(false)
  const [saved, setSaved] = useState<Movie[]>([])
  const [downloads, setDownloads] = useState<Movie[]>([])
  const [live, setLive] = useState<Movie[]>([])
  const [linkedMovie, setLinkedMovie] = useState<Movie | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [apiError, setApiError] = useState(false)
  const [loading, setLoading] = useState(true)
  const pending = useRef<AbortController | null>(null)
  const loadedPages = useRef(new Map<number, CatalogPage>())
  const failedArtwork = useRef(new Set<string>())
  const [missingArtwork, setMissingArtwork] = useState<ReadonlySet<string>>(new Set())
  const main = useRef<HTMLElement>(null)
  const tagInput = useRef<HTMLInputElement>(null)
  const [notice, setNotice] = useState('')
  const [splash, setSplash] = useState(true)

  useEffect(() => {
    try { window.localStorage.setItem('mova-theme', dark ? 'dark' : 'light') }
    catch { /* The theme still works if browser storage is unavailable. */ }
  }, [dark])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timeout = window.setTimeout(() => setSplash(false), reduced || window.location.hash ? 0 : splashDuration)
    return () => window.clearTimeout(timeout)
  }, [])

  async function loadCatalog() {
    if (pending.current) return
    const controller = new AbortController()
    pending.current = controller
    setLoading(true)
    setApiError(false)
    try {
      const error = await fillCatalog(loadedPages.current, failedArtwork.current, controller.signal, (movies, more) => {
        setLive(movies)
        setHasMore(more)
      })
      if (!controller.signal.aborted) setApiError(error)
    } catch {
      if (!controller.signal.aborted) setApiError(true)
    } finally {
      if (pending.current === controller) { pending.current = null; setLoading(false) }
    }
  }
  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams(window.location.hash.slice(1))
    const page = Number(params.get('page'))
    const id = params.get('movie')
    void loadCatalog()
    if (id?.startsWith('live-') && Number.isInteger(page) && page > catalogBatchSize && page <= 500) {
      void fetchCatalogPage(page, controller.signal).then(result => {
        if (!controller.signal.aborted) setLinkedMovie(result.movies.find(item => item.id === id) ?? null)
      }).catch(() => { /* The regular catalog request can still resolve the link. */ })
    }
    return () => { controller.abort(); pending.current?.abort(); pending.current = null }
  }, [])

  const movie = route.movieId ? [...catalogMovies, ...live].find(item => item.id === route.movieId) ??
    (linkedMovie?.id === route.movieId ? linkedMovie : undefined) : undefined
  const detailOpen = !!route.movieId
  const focusPage = () => requestAnimationFrame(() => { window.scrollTo(0, 0); main.current?.focus({ preventScroll: true }) })
  useEffect(() => { routeRef.current = route }, [route])
  useEffect(() => {
    setRoute(startMovaHistory(window.history, window.location.hash))
    const restore = (event: PopStateEvent) => {
      const next = (event.state as { movaRoute?: MovaRoute } | null)?.movaRoute ?? homeRoute
      if (!routeRef.current.sheet && !next.sheet) requestAnimationFrame(() => main.current?.focus({ preventScroll: true }))
      setRoute(next)
      setSearchOpen(false)
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  function pushRoute(next: Omit<MovaRoute, 'depth'>, moveFocus = true) {
    const depth = (activeRoute(window.history)?.depth ?? route.depth) + 1
    const entry: MovaRoute = { ...next, depth }
    window.history.pushState({ movaRoute: entry }, '', entry.hash || window.location.pathname + window.location.search)
    setRoute(entry)
    setSearchOpen(false)
    if (moveFocus) focusPage()
  }
  function back() { if ((activeRoute(window.history)?.depth ?? 0) > 0) window.history.back() }
  function showSheet(sheet: Sheet) { pushRoute({ ...route, sheet }, false) }
  function open(item: Movie) {
    if (route.movieId !== item.id) pushRoute({ ...route, movieId: item.id, hash: movieHash(item), sheet: undefined })
  }
  function go(target: Tab) {
    if (target === 'home') {
      const depth = activeRoute(window.history)?.depth ?? 0
      if (depth > 0) window.history.go(-depth)
      else focusPage()
    } else if (tab !== target || collection || detailOpen || assistantOpen) {
      pushRoute({ tab: target })
    } else {
      setSearchOpen(false)
      focusPage()
    }
  }
  function explore() {
    setClues([])
    setQuery('')
    go('explore')
  }
  function addClue(raw: string, refine = false) {
    if (!tagKey(raw)) return
    const values = refine ? [query, raw] : [raw]
    setClues(previous => {
      const next = [...previous]
      for (const value of values) {
        const label = tagLabel(value.trim().replace(/\s+/g, ' '))
        const key = tagKey(label)
        if (key && !next.some(item => tagKey(item) === key)) next.push(label)
      }
      return next
    })
    setQuery('')
    tagInput.current?.focus({ preventScroll: true })
    setSearchOpen(false)
  }
  function removeClue(clue: string) {
    setClues(previous => previous.filter(item => item !== clue))
    tagInput.current?.focus({ preventScroll: true })
  }
  function removeMissingArtwork(id: string) {
    if (failedArtwork.current.has(id)) return
    failedArtwork.current.add(id)
    setMissingArtwork(new Set(failedArtwork.current))
  }
  const exploreMovies = useMemo(() => catalogWithArtwork(live, missingArtwork), [live, missingArtwork])
  const exploreIndex = useMemo(() => makeExploreIndex(tab === 'explore' ? exploreMovies : [], item => exploreCardSamples[item.id]?.overview), [tab, exploreMovies])
  const appliedResults = useMemo(() => searchEntries(exploreIndex.entries, clues), [exploreIndex, clues])
  const previewTag = tab === 'explore' && searchKey(query) ? query : undefined
  const resultEntries = previewTag ? searchEntries(appliedResults, [previewTag]) : appliedResults
  const results = resultEntries.map(entry => entry.movie)
  const hasFilter = clues.length > 0 || !!previewTag
  const suggestions = searchOpen && tab === 'explore' && !movie ? suggestExploreTags(exploreIndex, appliedResults, resultEntries, clues, query) : null
  function dismissSearch() {
    tagInput.current?.focus({ preventScroll: true })
    setSearchOpen(false)
  }
  function launchAssistant() { pushRoute({ tab, assistant: true }) }
  function rememberAssistantSearch(prompt: string) {
    setAssistantHistory(previous => [{ label: normalize(prompt) === normalize(exampleQuery) ? exampleHistory.label : prompt, prompt }, ...previous.filter(item => normalize(item.prompt) !== normalize(prompt))].slice(0, 5))
  }
  const see = (title: string, movies: Movie[]) => pushRoute({ tab, collection: { title, movies } })
  const save = (item: Movie) => setSaved(previous => previous.some(entry => entry.id === item.id) ? previous.filter(entry => entry.id !== item.id) : [...previous, item])
  const download = (item: Movie) => {
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob([JSON.stringify(item, null, 2)], { type: 'application/json' }))
    link.href = url; link.download = `${normalize(item.title).replaceAll(' ', '-')}.json`; link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setDownloads(previous => previous.some(entry => entry.id === item.id) ? previous : [...previous, item])
    setNotice(`Movie details downloaded for ${item.title}.`)
    showSheet({ title: 'Movie details downloaded', text: 'The JSON file contains the movie details only. This prototype does not download video.' })
  }
  const liveControls = loading || apiError || (hasMore && exploreMovies.length < catalogTarget) ? <div className="space-y-2">
    {loading && <CatalogLoading count={exploreMovies.length} />}
    {apiError && <p role="status" className="text-sm text-copy">Some movies couldn’t load from JSON Fakery. Any movies already loaded are still available.</p>}
    {!loading && (apiError || hasMore) && <button onClick={() => void loadCatalog()} className={redButton}>{apiError ? 'Retry catalog' : 'Load more from JSON Fakery'}</button>}
  </div> : null
  const movieSections = movie ? catalogSections.filter(section => section.source !== 'live' && sectionMovies(section, [movie]).some(item => item.id === movie.id)) : []
  const matching = movie?.id === 'avatar' ? related : uniqueMovies([
    ...movieSections.flatMap(section => sectionMovies(section, exploreMovies)),
    ...catalogMovies.filter(item => item.genres?.split(', ').some(genre => movie?.genres?.includes(genre))),
    ...related,
  ].filter(item => normalize(item.title) !== normalize(movie?.title || ''))).slice(0, 8)

  const themeControl = <ThemeToggle dark={dark} toggle={() => setDark(value => !value)} />
  return <div data-theme={dark ? 'dark' : 'light'} className="min-h-dvh bg-white text-ink dark:bg-cinema">
    {splash && <SplashScreen />}<div inert={splash} className={`min-h-dvh ${detailOpen || assistantOpen ? '' : 'pb-[calc(90px+env(safe-area-inset-bottom))]'}`}>
    <main ref={main} tabIndex={-1} className="outline-none">
      {assistantOpen && <div hidden={detailOpen}><MovieAssistant movies={exploreMovies} historyItems={assistantHistory} onSearch={rememberAssistantSearch} close={back} open={open} onMissing={removeMissingArtwork} initialDraft={query} /></div>}
      {movie ? <Detail key={movie.id} movie={movie} back={back} open={open} saved={saved.some(item => item.id === movie.id)} toggleSave={() => save(movie)} download={() => download(movie)} show={showSheet} suggestions={matching} /> :
        detailOpen ? <section className={`${pageWidth} space-y-4 pt-10`}>
          <button onClick={back} className="min-h-11 rounded font-semi font-semibold text-mova dark:text-signal">← Back</button>
          {loading ? <CatalogLoading count={0} compact /> : <p role="status" className="text-copy">This movie isn’t available in the catalog.</p>}
        </section> :
        assistantOpen ? null :
        collection ? <div className={`${pageWidth} animate-dissolve space-y-5 pt-8`}>
          <button onClick={back} className="min-h-11 rounded font-semi font-semibold text-mova dark:text-signal">← Back</button>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className={heading}>{collection.title}</h1>
            {collection.catalog?.id === 'series' && <a className="py-3 font-semi text-sm font-semibold text-mova hover:underline dark:text-signal" href="https://www.tvmaze.com/" target="_blank" rel="noreferrer">Posters from TVmaze</a>}
          </div>
          {(collection.catalog?.clues || collection.catalog?.source) && liveControls}
          {loading && collection.catalog?.source && !exploreMovies.length ? <CatalogSkeleton /> :
            <CatalogGrid movies={collection.catalog ? sectionMovies(collection.catalog, exploreMovies) : collection.movies} open={open} onMissing={removeMissingArtwork} />}
        </div> :
        tab === 'home' ? <div className="@container animate-dissolve">
          <HomeHero catalog={exploreMovies} open={open} explore={explore} themeControl={themeControl} notify={() => showSheet({ title: 'Notifications', text: 'You’re all caught up. There are no new notifications.' })} />
          <div className={`${pageWidth} space-y-4 pt-4 sm:space-y-7 sm:pt-6`}>
            {homeShelves.map(({ title, movies }, index) => <div key={title} className="space-y-4 sm:space-y-7">
              <Shelf title={title} movies={movies} open={open} seeAll={() => see(title, movies)} />
              {index === 0 && <aside className="rounded-xl bg-mova p-4 text-white lg:p-7 dark:border dark:border-[#743039] dark:bg-[linear-gradient(115deg,#55151f,#2c141a_60%,#191316)]">
                <h2 className="font-semi text-lg leading-[22px] font-semibold lg:text-[22px] lg:leading-[26px]">Don’t know the movie name ?</h2>
                <p className="mt-1 font-[family-name:var(--font-medium)] text-sm leading-[18px] font-medium lg:text-base lg:leading-[22px]">What movie are you thinking of? Share what you remember, and we’ll help you find it.</p>
                <button onClick={explore} className="mt-4 min-h-11 rounded-full bg-white px-4 font-title text-base font-bold text-mova hover:bg-[#fceced] dark:bg-mova dark:text-white dark:hover:bg-[#bd0f1b]">Let’s Find out</button>
              </aside>}
            </div>)}
            {loading && !exploreMovies.length && <section aria-label="Browse the Catalog" className="space-y-3">
              <h2 className={heading}>Browse the Catalog</h2>
              <CatalogLoading count={0} compact />
              <CatalogSkeleton shelf />
            </section>}
            {catalogSections.map(section => {
              const movies = sectionMovies(section, exploreMovies)
              return movies.length ? <Shelf key={section.id} title={section.title} movies={movies.slice(0, shelfSize)} open={open} onMissing={removeMissingArtwork} seeAll={() => pushRoute({ tab, collection: { title: section.title, movies: [], catalog: section } })} /> : null
            })}
          </div>
        </div> : tab === 'explore' ? <section className={`${pageWidth} animate-dissolve pt-[clamp(42px,16vw,68px)] sm:pt-12`}>
          <header className="mx-auto mb-6 max-w-xl space-y-1.5 text-center">
            <div className="mb-3 flex justify-end">{themeControl}</div>
            <h1 className={`${heading} text-mova sm:text-2xl dark:text-signal`}>What You’ve Remembered</h1>
            <p className="text-sm text-copy">Search by title, actor, release date, or anything you remember from the plot.</p>
          </header>
          <form role="search" onSubmit={(event: FormEvent) => { event.preventDefault(); addClue(query) }}
            onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false) }}
            onKeyDown={event => { if (event.key === 'Escape' && searchOpen) { event.preventDefault(); dismissSearch() } }}
            className="mx-auto flex max-w-xl items-start gap-3">
            <div className="relative z-10 min-w-0 flex-1">
              <div className={`flex h-14 items-center gap-3 border border-[#eee] bg-[#f5f5f5] pl-3 pr-1.5 sm:pl-5 sm:pr-3 dark:border-edge dark:bg-panel ${searchOpen ? 'rounded-t-xl border-b-transparent dark:border-b-transparent' : 'rounded-xl pr-3 sm:pr-5'}`}>
                <label htmlFor="movie-tag" onPointerDown={() => setSearchPointerFocus(true)} className="grid shrink-0 place-items-center"><Icon name="field" /><span className="sr-only">Search movies</span></label>
                <input id="movie-tag" ref={tagInput} value={query} onFocus={() => setSearchOpen(true)} onClick={() => setSearchOpen(true)} onChange={event => { setQuery(event.target.value); setSearchOpen(true) }}
                  onPointerDown={() => setSearchPointerFocus(true)} onBlur={() => setSearchPointerFocus(false)}
                  aria-controls={searchOpen ? 'movie-tag-suggestions' : undefined} maxLength={100} enterKeyHint="search" placeholder="e.g. haunted house or 2019"
                  className={`min-h-11 min-w-0 flex-1 rounded-md bg-transparent font-semi text-sm leading-5 font-semibold text-ink placeholder:text-[#646464] dark:placeholder:text-copy ${searchPointerFocus ? 'focus-visible:outline-hidden' : 'focus-visible:outline-neutral-600 dark:focus-visible:outline-signal'}`} />
                {searchOpen && <button type="button" aria-label="Close search suggestions" onPointerDown={event => event.preventDefault()} onClick={dismissSearch} className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-neutral-200 dark:hover:bg-raised"><Icon name="searchClose" /></button>}
              </div>
              {suggestions && <div id="movie-tag-suggestions" role="region" aria-label="Tag suggestions" tabIndex={0}
                className="absolute inset-x-0 top-full -mt-px max-h-[min(40dvh,14rem)] animate-dissolve overflow-y-auto overscroll-y-contain rounded-b-xl border border-t-0 border-[#eee] bg-[#f5f5f5] px-3 pt-1 pb-3 shadow-sm [scrollbar-width:none] focus-visible:outline-offset-[-2px] sm:px-5 dark:border-edge dark:bg-panel [&::-webkit-scrollbar]:hidden">
                {suggestions.correction && <p className="mb-2 flex items-center gap-3 text-sm leading-[18px] tracking-[.02em] text-ink">
                  <span className="grid size-5 shrink-0 place-items-center"><Icon name="thinking" /></span>
                  <span>Did you mean <button type="button" onPointerDown={event => event.preventDefault()} onClick={() => addClue(suggestions.correction!)} className="inline-flex min-h-11 items-center rounded-md text-mova hover:underline dark:text-signal">“{suggestions.correction}”</button> by this?</span>
                </p>}
                <p className="font-semi text-sm leading-5 font-semibold text-neutral-600 dark:text-copy">Suggested tags</p>
                <p role="status" className="sr-only">{suggestions.rows.length} related tags{suggestions.correction ? `; did you mean ${suggestions.correction}?` : ''}</p>
                {suggestions.rows.length ? <ul aria-label="Related movie tags">
                  {suggestions.rows.map(({ tag, count, refine }, position) => <li key={tag}>
                    {refine && !suggestions.rows[position - 1]?.refine && <p className="mt-1 border-t border-neutral-200 pt-2 font-semi text-sm font-semibold text-copy dark:border-edge">Related tags</p>}
                    <button type="button" aria-label={`${tag}, ${count} ${count === 1 ? 'movie' : 'movies'}`} onPointerDown={event => event.preventDefault()} onClick={() => addClue(tag, refine)} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-2 text-left transition-colors duration-300 ease-in hover:bg-neutral-200 active:bg-neutral-200 dark:hover:bg-raised dark:active:bg-raised">
                      <span className="min-w-0 wrap-anywhere py-1 font-semi text-sm leading-5 font-semibold text-ink">{tag}</span>
                      <span className="shrink-0 text-sm leading-[18px] tracking-[.02em] text-mova dark:text-signal">{count}</span>
                    </button>
                  </li>)}
                </ul> : !suggestions.correction && <p className="py-2 text-sm text-copy">{loading && !exploreMovies.length ? 'Loading tags…' : 'No related tags in the loaded movies.'}</p>}
              </div>}
            </div>
            <button type="button" onClick={launchAssistant} aria-label="Open movie assistant" className="grid size-14 shrink-0 place-items-center rounded-2xl border border-mova bg-[#fceced] focus-visible:outline-neutral-600 dark:bg-[#38191e] dark:focus-visible:outline-signal"><Icon name="spark" /></button>
          </form>
          {!!clues.length && <div role="group" aria-label="Applied tags" className="mt-5 flex flex-wrap items-center gap-3 sm:justify-center">
            {clues.map(clue => <button key={clue} onClick={() => removeClue(clue)} aria-label={`Remove ${clue} tag`} className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full bg-mova px-[22px] font-semi text-base leading-[22px] font-semibold text-white hover:bg-[#bd0f1b]"><span className="wrap-anywhere text-left">{clue}</span><Icon name="close" /></button>)}
            {clues.length > 1 && <button onClick={() => { setClues([]); tagInput.current?.focus() }} className="min-h-11 rounded-full px-3 font-semi text-sm font-semibold text-mova hover:underline dark:text-signal">Clear tags</button>}
          </div>}
          <div className="mt-6 mb-3 flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className={heading}>{hasFilter ? 'Matching movies' : 'All movies'}</h2>
            {(!loading || results.length > 0) && <p className="text-sm text-copy" role="status">{results.length} {hasFilter ? (results.length === 1 ? 'match' : 'matches') : (results.length === 1 ? 'movie' : 'movies')}</p>}
          </div>
          {!hasFilter && !!exploreIndex.tags.size && <p className="mb-4 text-sm text-copy">{exploreIndex.tags.size.toLocaleString()} searchable tags in this catalog</p>}
          {liveControls && <div className="mb-4">{liveControls}</div>}
          <div key={[...clues, searchKey(query)].join('|')}>
            {results.length ? <CatalogGrid movies={results} open={open} onMissing={removeMissingArtwork} /> : loading ? <CatalogSkeleton /> : <div className="rounded-xl bg-[#f5f5f5] p-6 text-center dark:bg-panel">
              <h3 className={heading}>{hasFilter ? 'No matches in the movies loaded so far' : 'No catalog movies available'}</h3>
              <p className="mt-2 text-sm text-copy">{hasFilter ? 'Try a different word or remove a tag.' : 'Check back when JSON Fakery is available.'}</p>
            </div>}
          </div>
        </section> : tab === 'profile' ? <GuestProfile saved={saved.length} downloads={downloads.length} go={go} /> :
          <LibraryPage key={tab} kind={tab} movies={tab === 'list' ? saved : downloads} open={open} browse={explore} action={tab === 'list' ? save : download} />}
    </main>
    {!detailOpen && !assistantOpen && <Navigation tab={tab} navigate={target => { if (target === 'explore' && tab !== 'explore') explore(); else go(target) }} />}
    <p className="sr-only" role="status">{notice}</p>
    <Dialog sheet={sheet ?? null} close={back} />
  </div></div>
}
