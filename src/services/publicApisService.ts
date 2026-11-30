/**
 * Public APIs Service for AVI
 * Curated from https://github.com/public-apis/public-apis
 * Integrates zero-auth open public APIs to power ambient intelligence,
 * real-time weather circadian anchors, mindset quotes, literature discovery,
 * and concept definitions into AVI's 5 pillars.
 */

export interface LiveWeatherInfo {
  temperatureC: number
  weatherCode: number
  weatherDescription: string
  isDay: boolean
  relativeHumidity: number
  locationName: string
}

export interface DailyWisdomQuote {
  quote: string
  author: string
  source: string
}

export interface ConceptDefinition {
  word: string
  phonetic?: string
  partOfSpeech: string
  definition: string
  example?: string
}

export interface BookReference {
  title: string
  author: string
  firstPublishYear?: number
  subject?: string[]
}

export interface PublicApiStatus {
  id: string
  name: string
  category: string
  url: string
  status: 'online' | 'fallback' | 'checking'
  latencyMs: number
}

// Weather WMO Code to Text
function parseWmoCode(code: number): string {
  if (code === 0) return 'Clear Sky'
  if (code <= 3) return 'Partly Cloudy'
  if (code <= 48) return 'Foggy'
  if (code <= 55) return 'Light Drizzle'
  if (code <= 65) return 'Rain Showers'
  if (code <= 75) return 'Snow Fall'
  if (code <= 82) return 'Heavy Showers'
  if (code <= 99) return 'Thunderstorm'
  return 'Overcast'
}

/**
 * 1. Open-Meteo Weather API (Open-Source Weather, Zero Key Required)
 * Powers circadian lighting, morning college walk status, and ambient weather HUD.
 */
export async function fetchLiveWeather(
  latitude = 17.385,
  longitude = 78.4867,
  locationName = 'Hyderabad / Telangana',
): Promise<LiveWeatherInfo> {
  const fallback: LiveWeatherInfo = {
    temperatureC: 24,
    weatherCode: 1,
    weatherDescription: 'Mainly Clear',
    isDay: true,
    relativeHumidity: 48,
    locationName,
  }

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4000)

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,is_day`
    const res = await fetch(url, { signal: controller.signal })
    clearTimeout(timer)

    if (!res.ok) return fallback
    const data = await res.json()
    const cur = data.current

    return {
      temperatureC: Math.round(cur.temperature_2m ?? 24),
      weatherCode: cur.weather_code ?? 1,
      weatherDescription: parseWmoCode(cur.weather_code ?? 1),
      isDay: cur.is_day === 1,
      relativeHumidity: cur.relative_humidity_2m ?? 50,
      locationName,
    }
  } catch {
    return fallback
  }
}

/**
 * 2. Advice Slip / Daily Wisdom API (Public API from public-apis/public-apis)
 * Powers motivation cards during Deep Focus sessions and daily reflection.
 */
export async function fetchDailyWisdom(): Promise<DailyWisdomQuote> {
  const fallbacks: DailyWisdomQuote[] = [
    {
      quote: 'Action cures fear. Discipline is choosing between what you want now and what you want most.',
      author: 'Marcus Aurelius',
      source: 'Stoic Meditations',
    },
    {
      quote: 'Consistency is the DNA of mastery. Focus on the routine, not the mountain.',
      author: 'James Clear',
      source: 'Atomic Habits',
    },
    {
      quote: 'You do not rise to the level of your goals. You fall to the level of your systems.',
      author: 'Epictetus',
      source: 'Discourses',
    },
  ]

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3500)

    const res = await fetch('https://api.adviceslip.com/advice', {
      signal: controller.signal,
      cache: 'no-cache',
    })
    clearTimeout(timer)

    if (!res.ok) {
      return fallbacks[Math.floor(Math.random() * fallbacks.length)]
    }

    const data = await res.json()
    if (data?.slip?.advice) {
      return {
        quote: data.slip.advice,
        author: 'Daily Wisdom',
        source: 'api.adviceslip.com',
      }
    }
    return fallbacks[0]
  } catch {
    return fallbacks[Math.floor(Math.random() * fallbacks.length)]
  }
}

/**
 * 3. Free Dictionary API (public-apis/public-apis)
 * Powers Second Brain concept expansion and voice glossary definitions.
 */
export async function lookupConceptDefinition(
  concept: string,
): Promise<ConceptDefinition | null> {
  const sanitized = concept.trim().toLowerCase().split(' ')[0]
  if (!sanitized) return null

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4000)

    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(sanitized)}`,
      { signal: controller.signal },
    )
    clearTimeout(timer)

    if (!res.ok) return null
    const list = await res.json()
    const entry = list[0]
    if (!entry) return null

    const firstMeaning = entry.meanings?.[0]
    const firstDef = firstMeaning?.definitions?.[0]

    return {
      word: entry.word,
      phonetic: entry.phonetic || entry.phonetics?.[0]?.text,
      partOfSpeech: firstMeaning?.partOfSpeech || 'noun',
      definition: firstDef?.definition || 'Concept definition in knowledge vault.',
      example: firstDef?.example,
    }
  } catch {
    return null
  }
}

/**
 * 4. Open Library Search API (public-apis/public-apis)
 * Powers literature search and book recommendations linked into Obsidian [[Notes]].
 */
export async function searchGrowthBooks(query: string): Promise<BookReference[]> {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4500)

    const res = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=3`,
      { signal: controller.signal },
    )
    clearTimeout(timer)

    if (!res.ok) return []
    const data = await res.json()
    return (data.docs || []).map((doc: any) => ({
      title: doc.title || 'Untitled',
      author: doc.author_name?.[0] || 'Unknown Author',
      firstPublishYear: doc.first_publish_year,
      subject: (doc.subject || []).slice(0, 3),
    }))
  } catch {
    return []
  }
}

/**
 * 5. Public APIs Health Checker for Models & Privacy Tab
 */
export async function checkPublicApisConnectivity(): Promise<PublicApiStatus[]> {
  const apis = [
    {
      id: 'open-meteo',
      name: 'Open-Meteo Weather API',
      category: 'Weather & Circadian',
      url: 'https://api.open-meteo.com',
      ping: 'https://api.open-meteo.com/v1/forecast?latitude=17.385&longitude=78.4867&current=temperature_2m',
    },
    {
      id: 'free-dict',
      name: 'Free Dictionary API',
      category: 'Second Brain Concepts',
      url: 'https://api.dictionaryapi.dev',
      ping: 'https://api.dictionaryapi.dev/api/v2/entries/en/discipline',
    },
    {
      id: 'advice-slip',
      name: 'Advice Slip Wisdom API',
      category: 'Deep Focus Motivation',
      url: 'https://api.adviceslip.com',
      ping: 'https://api.adviceslip.com/advice',
    },
    {
      id: 'open-library',
      name: 'Open Library Literature API',
      category: 'Habit & Reading Vault',
      url: 'https://openlibrary.org',
      ping: 'https://openlibrary.org/search.json?q=habits&limit=1',
    },
  ]

  const results: PublicApiStatus[] = []

  for (const api of apis) {
    const start = performance.now()
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 3000)
      const res = await fetch(api.ping, { signal: controller.signal })
      clearTimeout(timer)
      const latencyMs = Math.round(performance.now() - start)
      results.push({
        id: api.id,
        name: api.name,
        category: api.category,
        url: api.url,
        status: res.ok ? 'online' : 'fallback',
        latencyMs,
      })
    } catch {
      results.push({
        id: api.id,
        name: api.name,
        category: api.category,
        url: api.url,
        status: 'fallback',
        latencyMs: Math.round(performance.now() - start),
      })
    }
  }

  return results
}
