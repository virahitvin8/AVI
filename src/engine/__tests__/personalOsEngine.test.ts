import { describe, expect, it } from 'vitest'
import { createInitialSeedState } from '../../data/seedData'
import {
  AVI_API_KEYS_STORAGE_KEY,
  AVI_STATE_STORAGE_KEY,
  clearAviApiKeys,
  completeForestFocusSession,
  computePrioritySubScores,
  executeAviCommandSync,
  formatAviVaultMarkdownExport,
  getAviExportFilename,
  loadAviApiKeys,
  loadAviState,
  resetAviDemoState,
  saveAviApiKeys,
  stripAviWakeWord,
  type StorageLike,
} from '../personalOsEngine'

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial))
  return {
    getItem: (key) => (map.has(key) ? (map.get(key) ?? null) : null),
    setItem: (key, val) => {
      map.set(key, val)
    },
    removeItem: (key) => {
      map.delete(key)
    },
  }
}

describe('AVI Personal OS Engine', () => {
  it('strips English and Telugu AVI wake words cleanly without polluting task titles', () => {
    const r1 = stripAviWakeWord('AVI, నేను ఈరోజు డీప్ వాయిస్ నేర్చుకోవాలనుకుంటున్నాను')
    expect(r1.wakeWordDetected).toBe(true)
    expect(r1.cleaned).toBe('నేను ఈరోజు డీప్ వాయిస్ నేర్చుకోవాలనుకుంటున్నాను')

    const r2 = stripAviWakeWord('హే అవి రేపు ఉదయం కాలేజీకి వెళ్ళాలి')
    expect(r2.wakeWordDetected).toBe(true)
    expect(r2.cleaned).toBe('రేపు ఉదయం కాలేజీకి వెళ్ళాలి')
  })

  it('computes transparent 4-part priority sub-scores accurately', () => {
    const sub = computePrioritySubScores(98, 95, 90, 83)
    expect(sub.weightedTime).toBe(39.2)
    expect(sub.weightedUrgency).toBe(28.5)
    expect(sub.weightedGoal).toBe(18)
    expect(sub.weightedStreak).toBe(8.3)
    expect(sub.total).toBe(94)
  })

  it('adds Deep Voice goal, updates [[Deep Voice Learning]], and auto-shuffles Morning College (~94) to #1', () => {
    const seed = createInitialSeedState()

    // Step 1: Add Deep Voice learning goal
    const step1 = executeAviCommandSync(
      seed,
      'AVI, నేను ఈరోజు డీప్ వాయిస్ నేర్చుకోవాలనుకుంటున్నాను',
    )
    expect(step1.exchange.routedIntents).toContain('FOCUS')
    expect(step1.exchange.citations).toContain('Deep Voice Learning')
    expect(step1.exchange.quadrants.input.length).toBeGreaterThan(5)
    expect(step1.exchange.quadrants.context.length).toBeGreaterThan(5)
    expect(step1.exchange.quadrants.action.length).toBeGreaterThan(5)
    expect(step1.exchange.quadrants.vision.length).toBeGreaterThan(5)

    const voiceNote = step1.nextState.vaultNotes.find((n) => n.title === 'Deep Voice Learning')
    expect(voiceNote?.contentMd).toContain('డీప్ వాయిస్')

    // Step 2: 10 minutes later walking — add Morning College commitment (including without ZWNJ)
    const step2 = executeAviCommandSync(
      step1.nextState,
      'నేను రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్కి వెళ్ళాలి',
    )
    const topTask = step2.nextState.tasks[0]
    expect(topTask.category).toBe('college')
    expect(topTask.computedScore).toBe(94)
    expect(topTask.currentRank).toBe(1)
    expect(step2.exchange.priorityShuffled).toBe(true)

    // Flexible Deep Voice task automatically shifts to post-college slot
    const shiftedVoiceTask = step2.nextState.tasks.find((t) => t.category === 'skill')
    expect(shiftedVoiceTask?.timeAnchorLabel).toContain('Post-College')
  })

  it('handles resilient Telugu/Tenglish variations for priority scoring', () => {
    const seed = createInitialSeedState()
    const variant = executeAviCommandSync(seed, 'రేపు ఉదయం 7 గంటలకు కాలేజీకి వెళ్ళాలి')
    expect(variant.nextState.tasks[0].computedScore).toBe(94)
    expect(variant.nextState.tasks[0].timeAnchorLabel).toContain('7 AM')
  })

  it('recovers safely from corrupted avi_personal_os_v1 JSON and preserves avi_api_keys on demo reset', () => {
    const localStore = createMemoryStorage({
      [AVI_STATE_STORAGE_KEY]: '{broken-json-payload!!!',
    })
    const sessionStore = createMemoryStorage()

    saveAviApiKeys(
      { geminiApiKey: 'AIza-secret-test', groqApiKey: 'gsk-secret-test', storageScope: 'session' },
      sessionStore,
      localStore,
    )

    const recovered = loadAviState(localStore)
    expect(recovered.schemaVersion).toBe(1)
    expect(recovered.tasks.length).toBeGreaterThan(0)

    // Mutate state and then reset demo state
    const mutated = completeForestFocusSession(recovered, recovered.tasks[0].id, 25, true)
    expect(mutated.habitStreakDays).toBe(7)

    const afterReset = resetAviDemoState(localStore)
    expect(afterReset.habitStreakDays).toBe(6)

    // Verify API keys remain intact
    const keysAfterReset = loadAviApiKeys(sessionStore, localStore)
    expect(keysAfterReset.geminiApiKey).toBe('AIza-secret-test')
    expect(keysAfterReset.groqApiKey).toBe('gsk-secret-test')
    expect(sessionStore.getItem(AVI_API_KEYS_STORAGE_KEY)).toBeTruthy()

    // Explicit Clear API Keys removes saved credentials cleanly
    clearAviApiKeys(sessionStore, localStore)
    const keysAfterClear = loadAviApiKeys(sessionStore, localStore)
    expect(keysAfterClear.geminiApiKey).toBe('')
    expect(keysAfterClear.groqApiKey).toBe('')
  })

  it('preserves user-edited transcript words when routing tasks and logs Forest sessions into .md vault', () => {
    const seed = createInitialSeedState()
    const edited = executeAviCommandSync(
      seed,
      'AVI, సాయంత్రం 25 నిమిషాలు Python DSA ప్రాక్టీస్ చేయాలి',
    )
    expect(edited.nextState.tasks.some((t) => t.titleTe.includes('Python DSA'))).toBe(true)

    const targetTask = edited.nextState.tasks.find((t) => t.titleTe.includes('Python DSA'))!
    const afterFocus = completeForestFocusSession(edited.nextState, targetTask.id, 25, true)
    const dailyNote = afterFocus.vaultNotes.find((n) => n.title === '2026-11-12 Daily Plan')
    expect(dailyNote?.contentMd).toContain('Forest 25m · SAPLING')
    expect(dailyNote?.contentMd).toContain('Python DSA')
  })

  it('formats UTF-8 vault exports with avi-vault-YYYY-MM-DD naming and Telugu text intact', () => {
    const seed = createInitialSeedState()
    expect(getAviExportFilename('md', '2026-11-12')).toBe('avi-vault-2026-11-12.md')
    expect(getAviExportFilename('json', '2026-11-12')).toBe('avi-vault-2026-11-12.json')
    const md = formatAviVaultMarkdownExport(seed)
    expect(md).toContain('AVI — Voice-First Personal OS Vault Export')
    expect(md).toContain('రోజువారీ ఒబ్సిడియన్ నోట్స్ సమీక్ష')
  })
})
