export const searchKey = (value: string) => value.normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1').normalize('NFC')
  .toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()

const synonyms = [
  ['Home', 'House', 'Ghar', 'घर', 'Homes', 'Houses'],
  ['Comedy', 'Funny', 'Humor', 'Humour'],
  ['Romance', 'Love', 'Romantic', 'Pyaar', 'Pyar', 'प्यार'],
  ['Ghosts', 'Ghost', 'Bhoot', 'भूत'],
  ['Science Fiction', 'Sci-fi', 'Scifi'],
  ['Family', 'Parivaar', 'Parivar', 'परिवार'],
  ['Mystery', 'Mysteries', 'Rahasya', 'रहस्य'],
]
const aliases = new Map(synonyms.flatMap(group => group.map(alias => [searchKey(alias), group] as const)))
export const tagLabel = (value: string) => aliases.get(searchKey(value))?.[0] ?? value
export const tagKey = (value: string) => searchKey(tagLabel(value))

const stopWords = new Set('a an and are as at be been being but by can could did do does for from had has have he her here hers him his how i in into is it its just me more most my not of on only or other our out over same she so some than that the their them then there these they this those through to too up us very was we were what when where which while who will with would you your after before about against all also any both down each even first get going must new now off old once own say see since still such take takes together under until upon way well years year film films movie movies'.split(' '))
const months = 'January February March April May June July August September October November December'.split(' ')
const languages: Record<string, string> = { hi: 'Hindi', en: 'English', ko: 'Korean', ja: 'Japanese', it: 'Italian', fr: 'French', es: 'Spanish', ta: 'Tamil', te: 'Telugu', ml: 'Malayalam', bn: 'Bengali' }
type SearchableMovie = {
  id: string; title: string; year?: string; releaseDate?: string; overview?: string; genres?: string; language?: string
  clues?: string[]; cast?: { name: string; role: string }[]
}
type Tag = { label: string; kind: 'title' | 'cast' | 'release' | 'topic'; ids: Set<string>; weight: number }
type Entry<T> = { movie: T; title: string; fields: string[]; words: Set<string>; dates: Set<string> }
type Index<T> = { entries: Entry<T>[]; tags: Map<string, Tag>; common: [string, Tag][] }

export function makeExploreIndex<T extends SearchableMovie>(movies: T[], extraOverview?: (movie: T) => string | undefined): Index<T> {
  const tags = new Map<string, Tag>()
  const entries = movies.map(movie => {
    const fields = new Set<string>()
    const dates = new Set<string>()
    function remember(label: string, kind: Tag['kind'], weight: number) {
      const key = tagKey(label)
      if (!key) return
      const prior = tags.get(key)
      const ids = prior?.ids ?? new Set<string>()
      ids.add(movie.id)
      if (!prior || weight > prior.weight) tags.set(key, { label: tagLabel(label), kind, weight, ids })
    }
    function field(label: string | undefined, kind: Tag['kind'], weight: number) {
      if (!label || !searchKey(label)) return
      fields.add(searchKey(label))
      if (kind === 'release') dates.add(searchKey(label))
      remember(label, kind, weight)
    }
    field(movie.title, 'title', 8)
    for (const person of movie.cast ?? []) {
      field(person.name, 'cast', 7)
      if (!/^(?:cast|director|uncredited|self)$/i.test(person.role)) field(person.role, 'topic', 3)
    }
    field(movie.year, 'release', 5)
    if (movie.year && /^\d{4}$/.test(movie.year)) field(`${movie.year.slice(0, 3)}0s`, 'release', 4)
    if (movie.releaseDate) {
      const [year, month, day] = movie.releaseDate.split('-')
      const name = months[Number(month) - 1]
      field(movie.releaseDate, 'release', 4)
      if (name && Number(day)) {
        field(`${name} ${year}`, 'release', 5)
        field(`${name} ${Number(day)}, ${year}`, 'release', 5)
        for (const alias of [`${Number(day)} ${name} ${year}`, `${name.slice(0, 3)} ${Number(day)} ${year}`, `${name.slice(0, 3)} ${year}`, `${month} ${day} ${year}`, `${Number(month)} ${Number(day)} ${year}`, `${day} ${month} ${year}`, `${Number(day)} ${Number(month)} ${year}`]) {
          fields.add(searchKey(alias))
          dates.add(searchKey(alias))
        }
      }
    }
    field(languages[movie.language ?? ''], 'topic', 5)
    for (const value of [...(movie.genres?.split(',') ?? []), ...(movie.clues ?? [])]) field(value.trim(), 'topic', 6)
    for (const source of [movie.title, movie.overview, extraOverview?.(movie)]) {
      if (!source) continue
      for (const sentence of source.split(/[.!?;\n]+/)) {
        const text = searchKey(sentence)
        if (!text) continue
        fields.add(text)
        const words = text.split(' ')
        const meaningful = (word: string) => word.length >= 3 && !stopWords.has(word) && /\p{L}/u.test(word)
        for (let i = 0; i < words.length; i++) {
          if (!meaningful(words[i])) continue
          remember(words[i].replace(/^./u, letter => letter.toUpperCase()), 'topic', 2)
          for (let end = i + 1; end <= i + 2 && end < words.length; end++) {
            if (meaningful(words[end])) remember(words.slice(i, end + 1).join(' ').replace(/^./u, letter => letter.toUpperCase()), 'topic', 1)
          }
        }
      }
    }
    return { movie, title: searchKey(movie.title), fields: [...fields].map(text => ` ${text} `), words: new Set([...fields].flatMap(text => text.split(' '))), dates }
  })
  const common = [...tags].sort(([, a], [, b]) => b.ids.size - a.ids.size || b.weight - a.weight || a.label.localeCompare(b.label)).slice(0, 40)
  return { entries, tags, common }
}

function score<T>(entry: Entry<T>, input: string) {
  if (!input) return 1
  if (entry.title === input) return 100
  const equivalent = aliases.get(input)
  if (equivalent) return equivalent.some(term => entry.fields.some(field => field.includes(` ${searchKey(term)} `))) ? 24 : 0
  const cleaned = input.replace(/^(?:(?:movies?|films?) )?(?:(?:released|published)(?: in| on)?|from|in|on) (?=.*\b\d{4}s?\b)/, '')
  if (entry.dates.has(cleaned)) return 55
  if (cleaned !== input || /^(?:\d{4}s?|\d{4} \d{1,2} \d{1,2}|\d{1,2} \d{1,2} \d{4})$/.test(cleaned)) return 0
  if (entry.fields.some(field => field.includes(` ${cleaned} `))) return entry.title.startsWith(input) ? 75 : 45
  const tokens = cleaned.split(' ')
  const last = tokens[tokens.length - 1]
  const dateTerms = tokens.filter(term => /^\d{4}s?$/.test(term))
  if (dateTerms.some(term => !entry.words.has(term))) return 0
  if (!/^\d+$/.test(last) && entry.fields.some(field => field.includes(` ${cleaned}`))) return entry.title.startsWith(input) ? 65 : 30
  const words = tokens.filter(word => !stopWords.has(word))
  if (!words.length) return 0
  return words.every(word => {
    const group = aliases.get(word)
    return group ? group.some(term => entry.fields.some(field => field.includes(` ${searchKey(term)} `))) :
      entry.words.has(word) || (word === last && word.length >= 3 && !/^\d/.test(word) && [...entry.words].some(candidate => candidate.startsWith(word)))
  }) ? 12 : 0
}

export function searchEntries<T>(entries: Entry<T>[], filters: string[]) {
  const inputs = filters.map(searchKey).filter(Boolean)
  if (!inputs.length) return entries
  return entries.flatMap(entry => {
    let rank = 0
    for (const input of inputs) {
      const found = score(entry, input)
      if (!found) return []
      rank += found
    }
    return [{ entry, rank }]
  }).sort((a, b) => b.rank - a.rank).map(({ entry }) => entry)
}

function spellingDistance(from: string, to: string) {
  const rows = [Array.from({ length: to.length + 1 }, (_, j) => j)]
  for (let i = 1; i <= from.length; i++) {
    const row = [i]
    for (let j = 1; j <= to.length; j++) {
      row[j] = Math.min(row[j - 1] + 1, rows[i - 1][j] + 1, rows[i - 1][j - 1] + Number(from[i - 1] !== to[j - 1]))
      if (i > 1 && j > 1 && from[i - 1] === to[j - 2] && from[i - 2] === to[j - 1]) row[j] = Math.min(row[j], rows[i - 2][j - 2] + 1)
    }
    rows.push(row)
  }
  return rows[from.length][to.length]
}

export function suggestExploreTags<T extends SearchableMovie>(index: Index<T>, base: Entry<T>[], results: Entry<T>[], applied: string[], query: string) {
  const input = searchKey(query)
  const canonical = tagKey(query)
  const excluded = new Set(applied.map(tagKey))
  const baseIds = new Set(base.map(({ movie }) => movie.id))
  const resultIds = new Set(results.map(({ movie }) => movie.id))
  const rows: { tag: string; count: number; kind: Tag['kind']; refine: boolean }[] = []
  const seen = new Set<string>()
  const countIn = (tag: Tag, ids: Set<string>) => {
    let count = 0
    for (const id of tag.ids) if (ids.has(id)) count++
    return count
  }
  type Candidate = { key: string; tag: Tag; rank: number }
  const direct: Candidate[] = []
  const related: Candidate[] = []
  let correction: string | undefined
  let bestCorrection = Infinity
  const aliasPrefixes = new Set(input ? [...aliases].filter(([key]) => key.startsWith(input)).map(([, group]) => tagKey(group[0])) : [])
  const sources = !input && !applied.length ? index.common : index.tags
  for (const [key, tag] of sources) {
    if (excluded.has(key)) continue
    const exact = input && canonical === key
    const prefix = input && (key.startsWith(input) || key.includes(` ${input}`) || aliasPrefixes.has(key))
    if (exact || prefix || (!input && !applied.length)) {
      const count = countIn(tag, baseIds)
      if (count) direct.push({ key, tag, rank: (exact ? 1000 : key.startsWith(input) ? 50 : 0) + tag.weight * 4 + Math.min(count, 30) })
    } else if (results.length && (input || applied.length)) {
      const count = countIn(tag, resultIds)
      if (count) related.push({ key, tag, rank: (tag.kind === 'title' ? 4 : tag.weight * 3) + Math.min(count, 25) + (tag.kind === 'topic' && count > 1 ? 8 : 0) })
    } else if (!results.length && input.length >= 3 && input.length <= 45 && Math.abs(key.length - input.length) <= 2 && !/^\d/u.test(input)) {
      const distance = spellingDistance(input, key)
      const rank = distance * 20 - tag.weight
      if (distance <= (input.length <= 5 ? 1 : 2) && rank < bestCorrection && countIn(tag, baseIds)) {
        correction = tag.label
        bestCorrection = rank
      }
    }
  }
  function append(candidates: Candidate[], limit: number, refine = false) {
    for (const { key, tag } of candidates.sort((a, b) => b.rank - a.rank || a.tag.label.length - b.tag.label.length)) {
      if (seen.has(key)) continue
      const input = searchKey(tag.label)
      const count = (refine ? results : base).filter(entry => score(entry, input) > 0).length
      if (!count) continue
      seen.add(key)
      rows.push({ tag: tag.label, kind: tag.kind, count, refine })
      if (rows.length >= limit) break
    }
  }
  append(direct, input && results.length ? 8 : 16)
  append(related, 20, Boolean(input))
  return { correction: rows.length ? undefined : correction, rows }
}
