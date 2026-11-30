import { describe, expect, it } from 'vitest'
import {
  checkPublicApisConnectivity,
  fetchDailyWisdom,
  fetchLiveWeather,
  lookupConceptDefinition,
  searchGrowthBooks,
} from '../../services/publicApisService'

describe('Public APIs Service (public-apis/public-apis)', () => {
  it('returns valid weather data structure with fallback safety', async () => {
    const weather = await fetchLiveWeather()
    expect(weather).toHaveProperty('temperatureC')
    expect(weather).toHaveProperty('weatherDescription')
    expect(typeof weather.temperatureC).toBe('number')
    expect(typeof weather.isDay).toBe('boolean')
  })

  it('fetches daily wisdom or provides stoic resilience fallback', async () => {
    const wisdom = await fetchDailyWisdom()
    expect(wisdom).toHaveProperty('quote')
    expect(wisdom).toHaveProperty('author')
    expect(wisdom.quote.length).toBeGreaterThan(10)
  })

  it('queries concept glossary definition or falls back gracefully', async () => {
    const def = await lookupConceptDefinition('discipline')
    if (def) {
      expect(def.word.toLowerCase()).toBe('discipline')
      expect(def.definition.length).toBeGreaterThan(5)
    } else {
      expect(def).toBeNull()
    }
  })

  it('searches growth books and checks public API connectivity report', async () => {
    const books = await searchGrowthBooks('habits')
    expect(Array.isArray(books)).toBe(true)

    const statuses = await checkPublicApisConnectivity()
    expect(statuses.length).toBe(4)
    expect(statuses[0].id).toBe('open-meteo')
    expect(statuses[1].id).toBe('free-dict')
  }, 15000)
})
