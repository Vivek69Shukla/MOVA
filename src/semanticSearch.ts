import { useEffect, useRef, useState } from 'react'

type Movie = { id: string; title: string; overview?: string; genres?: string; cast?: { name: string }[] }
type Item<M> = { movie: M; reason: string; percent?: number }
type Answer<M> = { title: string; note: string; closest: Item<M>[]; extras: { title: string; items: Item<M>[] }[] }

const LIBRARY = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5'
const MODEL = 'Xenova/all-MiniLM-L6-v2'
// These need filtering or sorting by numbers, which keyword logic already does
const KEYWORD_ONLY = /top rated|trending|under \d|less than \d|max(imum)? \d/i

let model: Promise<any> | null = null
const cache = new Map<string, number[]>()

function loadModel() {
  model ??= import(/* @vite-ignore */ LIBRARY)
    .then(lib => lib.pipeline('feature-extraction', MODEL, { dtype: 'q8' }))
    .catch(error => { model = null; throw error })
  return model
}

async function embed(texts: string[]): Promise<number[][]> {
  const run = await loadModel()
  const missing = [...new Set(texts.filter(text => !cache.has(text)))]
  for (let i = 0; i < missing.length; i += 16) {
    const batch = missing.slice(i, i + 16)
    const vectors: number[][] = (await run(batch, { pooling: 'mean', normalize: true })).tolist()
    batch.forEach((text, n) => cache.set(text, vectors[n]))
  }
  return texts.map(text => cache.get(text)!)
}

const describe = (movie: Movie) =>
  [movie.title, movie.genres, movie.cast?.slice(0, 5).map(p => p.name).join(', '), movie.overview]
    .filter(Boolean).join('. ')

async function rank<M extends Movie>(movies: M[], prompt: string): Promise<Item<M>[]> {
  const [query, ...vectors] = await embed([prompt, ...movies.map(describe)])
  return movies
    // Vectors have length 1, so the dot product is the cosine similarity
    .map((movie, i) => ({ movie, score: vectors[i].reduce((sum, v, n) => sum + v * query[n], 0) }))
    .filter(hit => hit.score > 0.2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ movie }) => ({ movie, reason: 'Close in meaning to your description.' }))
}

export function useSmartAnswer<M extends Movie>(base: Answer<M> | null, movies: M[], prompt: string): Answer<M> | null {
  const latest = useRef(movies)
  latest.current = movies
  const [result, setResult] = useState<{ prompt: string; items?: Item<M>[] }>({ prompt: '' })
  const skip = !prompt || KEYWORD_ONLY.test(prompt)

  useEffect(() => {
    if (skip) return
    let active = true
    rank(latest.current, prompt)
      .then(items => { if (active) setResult({ prompt, items }) })
      .catch(() => { if (active) setResult({ prompt }) })
    return () => { active = false }
  }, [prompt, skip])

  if (!base || skip) return base
  if (result.prompt !== prompt) return { ...base, note: 'Keyword results for now. Searching by meaning…' }
  if (!result.items) return { ...base, note: 'Smart search couldn’t load, so these are keyword results.' }
  return {
    title: 'Movies for your prompt',
    note: result.items.length ? 'Ranked by meaning, using an on-device AI model.' : 'No close matches in the loaded movies.',
    closest: result.items.slice(0, 4),
    extras: result.items.length > 4 ? [{ title: 'Related picks', items: result.items.slice(4) }] : [],
  }
}

// Explore bar: movies related in meaning to what was typed or tagged
export function useMeaningSearch<M extends Movie>(movies: M[], text: string): M[] {
  const [result, setResult] = useState<{ text: string; movies: M[] }>({ text: '', movies: [] })
  // Short words and years are better left to exact matching
  const skip = text.trim().length < 3 || /^[\d\s-]+$/.test(text)

  useEffect(() => {
    if (skip) return
    let active = true
    const timer = window.setTimeout(() => {
      rank(movies, text)
        .then(items => { if (active) setResult({ text, movies: items.map(item => item.movie) }) })
        .catch(() => { /* Exact matches are still shown. */ })
    }, 600)
    return () => { active = false; window.clearTimeout(timer) }
  }, [movies, text, skip])

  return !skip && result.text === text ? result.movies : []
}
