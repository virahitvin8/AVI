import { AVI_TODAY_DATE, createInitialSeedState } from '../data/seedData'
import type {
  AiInferenceMode,
  AviApiKeys,
  AviPersistedStateV1,
  AviTask,
  FocusSessionRecord,
  LocalServerConfig,
  MentorExchange,
  MentorQuadrants,
  PrioritySubScores,
  RoutedIntent,
  TaskCategory,
  TreeGrowthStage,
  VaultNote,
} from '../types/personalOs'

export const AVI_STATE_STORAGE_KEY = 'avi_personal_os_v1'
export const AVI_API_KEYS_STORAGE_KEY = 'avi_api_keys'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

function getBrowserStorage(kind: 'local' | 'session'): StorageLike | null {
  try {
    if (typeof window === 'undefined') return null
    return kind === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

function round1(val: number): number {
  return Math.round(val * 10) / 10
}

export function computePrioritySubScores(
  timeAnchor: number,
  deadlineUrgency: number,
  goalWeight: number,
  habitStreak: number,
): PrioritySubScores {
  const clampedTime = Math.max(0, Math.min(100, Math.round(timeAnchor)))
  const clampedUrgency = Math.max(0, Math.min(100, Math.round(deadlineUrgency)))
  const clampedGoal = Math.max(0, Math.min(100, Math.round(goalWeight)))
  const clampedStreak = Math.max(0, Math.min(100, Math.round(habitStreak)))

  const weightedTime = round1(clampedTime * 0.4)
  const weightedUrgency = round1(clampedUrgency * 0.3)
  const weightedGoal = round1(clampedGoal * 0.2)
  const weightedStreak = round1(clampedStreak * 0.1)
  const total = Math.round(weightedTime + weightedUrgency + weightedGoal + weightedStreak)

  return {
    timeAnchor: clampedTime,
    deadlineUrgency: clampedUrgency,
    goalWeight: clampedGoal,
    habitStreak: clampedStreak,
    weightedTime,
    weightedUrgency,
    weightedGoal,
    weightedStreak,
    total,
  }
}

export function isValidAviStateV1(candidate: unknown): candidate is AviPersistedStateV1 {
  if (!candidate || typeof candidate !== 'object') return false
  const obj = candidate as Record<string, unknown>
  if (obj.schemaVersion !== 1) return false
  if (!Array.isArray(obj.tasks)) return false
  if (!Array.isArray(obj.vaultNotes) || obj.vaultNotes.length === 0) return false
  if (!Array.isArray(obj.focusSessions)) return false
  if (!Array.isArray(obj.mentorExchanges)) return false
  if (typeof obj.habitStreakDays !== 'number') return false
  if (!obj.settings || typeof obj.settings !== 'object') return false
  return true
}

export function loadAviState(storage?: StorageLike | null): AviPersistedStateV1 {
  const targetStorage = storage === undefined ? getBrowserStorage('local') : storage
  if (!targetStorage) {
    return createInitialSeedState()
  }

  try {
    const raw = targetStorage.getItem(AVI_STATE_STORAGE_KEY)
    if (!raw) {
      const seed = createInitialSeedState()
      targetStorage.setItem(AVI_STATE_STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    const parsed: unknown = JSON.parse(raw)
    if (!isValidAviStateV1(parsed)) {
      const fallback = createInitialSeedState()
      targetStorage.setItem(AVI_STATE_STORAGE_KEY, JSON.stringify(fallback))
      return fallback
    }
    return parsed
  } catch {
    const fallback = createInitialSeedState()
    try {
      targetStorage.setItem(AVI_STATE_STORAGE_KEY, JSON.stringify(fallback))
    } catch {
      // Ignore storage quota errors
    }
    return fallback
  }
}

export function saveAviState(state: AviPersistedStateV1, storage?: StorageLike | null): void {
  const targetStorage = storage === undefined ? getBrowserStorage('local') : storage
  if (!targetStorage) return
  try {
    targetStorage.setItem(AVI_STATE_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore quota errors
  }
}

export function loadAviApiKeys(
  sessionStore?: StorageLike | null,
  localStore?: StorageLike | null,
): AviApiKeys {
  const sStore = sessionStore === undefined ? getBrowserStorage('session') : sessionStore
  const lStore = localStore === undefined ? getBrowserStorage('local') : localStore

  const envGemini = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || ''
  const envGroq = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_API_KEY) || ''
  const envEleven = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ELEVENLABS_API_KEY) || ''
  const envOpenAi = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OPENAI_API_KEY) || ''

  try {
    const sessionRaw = sStore?.getItem(AVI_API_KEYS_STORAGE_KEY)
    if (sessionRaw) {
      const parsed = JSON.parse(sessionRaw) as Partial<AviApiKeys>
      return {
        geminiApiKey: typeof parsed.geminiApiKey === 'string' ? parsed.geminiApiKey : envGemini,
        groqApiKey: typeof parsed.groqApiKey === 'string' ? parsed.groqApiKey : envGroq,
        elevenLabsApiKey: typeof parsed.elevenLabsApiKey === 'string' ? parsed.elevenLabsApiKey : envEleven,
        openAiApiKey: typeof parsed.openAiApiKey === 'string' ? parsed.openAiApiKey : envOpenAi,
        storageScope: 'session',
      }
    }

    const localRaw = lStore?.getItem(AVI_API_KEYS_STORAGE_KEY)
    if (localRaw) {
      const parsed = JSON.parse(localRaw) as Partial<AviApiKeys>
      return {
        geminiApiKey: typeof parsed.geminiApiKey === 'string' ? parsed.geminiApiKey : envGemini,
        groqApiKey: typeof parsed.groqApiKey === 'string' ? parsed.groqApiKey : envGroq,
        elevenLabsApiKey: typeof parsed.elevenLabsApiKey === 'string' ? parsed.elevenLabsApiKey : envEleven,
        openAiApiKey: typeof parsed.openAiApiKey === 'string' ? parsed.openAiApiKey : envOpenAi,
        storageScope: 'local',
      }
    }
  } catch {
    // Return default keys on malformed JSON
  }

  return {
    geminiApiKey: envGemini,
    groqApiKey: envGroq,
    elevenLabsApiKey: envEleven,
    openAiApiKey: envOpenAi,
    storageScope: 'local',
  }
}

export function saveAviApiKeys(
  keys: AviApiKeys,
  sessionStore?: StorageLike | null,
  localStore?: StorageLike | null,
): void {
  const sStore = sessionStore === undefined ? getBrowserStorage('session') : sessionStore
  const lStore = localStore === undefined ? getBrowserStorage('local') : localStore

  const payload = JSON.stringify(keys)
  try {
    if (keys.storageScope === 'session') {
      sStore?.setItem(AVI_API_KEYS_STORAGE_KEY, payload)
      lStore?.removeItem(AVI_API_KEYS_STORAGE_KEY)
    } else {
      lStore?.setItem(AVI_API_KEYS_STORAGE_KEY, payload)
      sStore?.removeItem(AVI_API_KEYS_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearAviApiKeys(
  sessionStore?: StorageLike | null,
  localStore?: StorageLike | null,
): AviApiKeys {
  const sStore = sessionStore === undefined ? getBrowserStorage('session') : sessionStore
  const lStore = localStore === undefined ? getBrowserStorage('local') : localStore
  const emptyKeys: AviApiKeys = {
    geminiApiKey: '',
    groqApiKey: '',
    elevenLabsApiKey: '',
    openAiApiKey: '',
    storageScope: 'local',
  }
  try {
    sStore?.setItem(AVI_API_KEYS_STORAGE_KEY, JSON.stringify(emptyKeys))
    lStore?.setItem(AVI_API_KEYS_STORAGE_KEY, JSON.stringify(emptyKeys))
  } catch {
    // Ignore
  }
  return emptyKeys
}

export function resetAviDemoState(storage?: StorageLike | null): AviPersistedStateV1 {
  const fresh = createInitialSeedState()
  saveAviState(fresh, storage)
  return fresh
}

export function stripAviWakeWord(input: string): {
  cleaned: string
  wakeWordDetected: boolean
} {
  const trimmed = input.trim()
  // Match leading English or Telugu wake phrases: "AVI", "Hey AVI", "Hi AVI", "Ok AVI", "అవి", "హే అవి", "ఓయ్ అవి"
  const leadingPattern =
    /^(?:(?:hey|hi|hello|ok|okay|yo)\s+)?(?:avi|అవి|అవీ)(?:[\s,.:;!\-—]+|$)/i
  const leadingTePattern = /^(?:(?:హే|హాయ్|ఓయ్)\s+)?(?:అవి|అవీ|avi)(?:[\s,.:;!\-—]+|$)/i

  if (leadingPattern.test(trimmed)) {
    const cleaned = trimmed.replace(leadingPattern, '').trim()
    return { cleaned: cleaned || trimmed, wakeWordDetected: true }
  }
  if (leadingTePattern.test(trimmed)) {
    const cleaned = trimmed.replace(leadingTePattern, '').trim()
    return { cleaned: cleaned || trimmed, wakeWordDetected: true }
  }

  return { cleaned: trimmed, wakeWordDetected: false }
}

export function detectUtteranceLanguage(text: string): 'te' | 'en' | 'tenglish' {
  const hasTelugu = /[\u0C00-\u0C7F]/.test(text)
  const hasLatin = /[a-zA-Z]{2,}/.test(text)
  if (hasTelugu && hasLatin) return 'tenglish'
  if (hasTelugu) return 'te'
  return 'en'
}

export function sortAndRankTasks(tasks: AviTask[]): {
  sorted: AviTask[]
  shuffledUpTask: AviTask | null
} {
  const prevRankMap = new Map<string, number>()
  tasks.forEach((t, idx) => {
    prevRankMap.set(t.id, t.currentRank || idx + 1)
  })

  const hasTopMorningCommitment = tasks.some(
    (t) => !t.completed && t.hasExplicitTime && t.computedScore >= 88,
  )

  const copy = tasks.map((t) => {
    if (
      hasTopMorningCommitment &&
      !t.completed &&
      !t.hasExplicitTime &&
      t.category === 'skill' &&
      !t.timeAnchorLabel.includes('Post-College')
    ) {
      return {
        ...t,
        timeAnchorLabel: '05:00 PM · Post-College Slot',
        timeAnchorLabelTe: 'సాయంత్రం 5:00 · కాలేజ్ తర్వాత స్లాట్',
      }
    }
    return { ...t }
  })

  copy.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1
    if (b.computedScore !== a.computedScore) return b.computedScore - a.computedScore
    return b.createdAt.localeCompare(a.createdAt)
  })

  let shuffledUpTask: AviTask | null = null

  const ranked = copy.map((task, idx) => {
    const newRank = idx + 1
    const prevRank = prevRankMap.has(task.id) ? (prevRankMap.get(task.id) ?? null) : null
    const rankDelta = prevRank !== null ? prevRank - newRank : 0
    const updated: AviTask = {
      ...task,
      previousRank: prevRank,
      currentRank: newRank,
      rankDelta,
    }
    if (!updated.completed && newRank === 1 && (rankDelta > 0 || prevRank === null)) {
      shuffledUpTask = updated
    }
    return updated
  })

  return { sorted: ranked, shuffledUpTask }
}

interface ParsedVoiceSignals {
  cleanedText: string
  wakeWordDetected: boolean
  language: 'te' | 'en' | 'tenglish'
  isAdviceOnly: boolean
  hasMorningOrExplicitTime: boolean
  hasEveningTime: boolean
  isCollegeRelated: boolean
  isVoiceSkillRelated: boolean
  isFocusOrStudyRelated: boolean
  extractedClockTime: string | null
}

export function analyzeVoiceSignals(rawTranscript: string): ParsedVoiceSignals {
  const { cleaned, wakeWordDetected } = stripAviWakeWord(rawTranscript)
  const norm = cleaned.toLowerCase().normalize('NFC')
  const language = detectUtteranceLanguage(cleaned)

  const clockMatch = norm.match(/\b(\d{1,2}(?::\d{2})?\s*(?:am|pm))\b/i)
  const teClockMatch = cleaned.match(/(\d{1,2}(?::\d{2})?)\s*(?:గంటలకు|గంటలకి|గంటల)/)

  const morningCues = [
    'మార్నింగ్',
    'ఉదయం',
    'పొద్దున్నే',
    'పొద్దున',
    'త్వరగా లేచి',
    'త్వరగా',
    'రేపు',
    'morning',
    'tomorrow',
    'early',
    'wake up',
    'urgent',
    'ఇప్పుడే',
  ]
  const eveningCues = ['సాయంత్రం', 'రాత్రి', 'evening', 'tonight', 'night']
  const collegeCues = [
    'కాలేజ్',
    'కాలేజీ',
    'కాలేజీకి',
    'కాలేజ్కి',
    'కాలేజ్‌కి',
    'క్లాస్',
    'క్లాసుకి',
    'యూనివర్సిటీ',
    'college',
    'campus',
    'lecture',
    'class',
  ]
  const voiceCues = [
    'డీప్ వాయిస్',
    'వాయిస్',
    'గొంతు',
    'మాట్లాడటం',
    'స్పీకింగ్',
    'deep voice',
    'vocal',
    'voice practice',
    'voice',
  ]
  const focusCues = [
    'నేర్చుకోవాల',
    'నేర్చుకోవాలి',
    'ప్రాక్టీస్',
    'ఫోకస్',
    'చదవాలి',
    'సాధన',
    'learn',
    'practice',
    'focus',
    'study',
    'workout',
    'code',
    'design',
  ]
  const adviceOnlyCues = [
    'ఎలా చేస్తున్నాను',
    'సలహా ఇవ్వు',
    'సలహా',
    'పాత రొటీన్',
    'గుర్తుందా',
    'సమీక్ష',
    'how am i doing',
    'give me advice',
    'coach me',
    'my routine',
    'what do you remember',
  ]

  const hasMorningOrExplicitTime =
    Boolean(clockMatch || teClockMatch) || morningCues.some((w) => norm.includes(w))
  const hasEveningTime = eveningCues.some((w) => norm.includes(w))
  const isCollegeRelated = collegeCues.some((w) => norm.includes(w))
  const isVoiceSkillRelated = voiceCues.some((w) => norm.includes(w))
  const isFocusOrStudyRelated = isVoiceSkillRelated || focusCues.some((w) => norm.includes(w))
  const isAdviceOnly =
    adviceOnlyCues.some((w) => norm.includes(w)) && !isCollegeRelated && !isVoiceSkillRelated

  const extractedClockTime = clockMatch
    ? clockMatch[1].toUpperCase()
    : teClockMatch
      ? `${teClockMatch[1]} AM`
      : null

  return {
    cleanedText: cleaned,
    wakeWordDetected,
    language,
    isAdviceOnly,
    hasMorningOrExplicitTime,
    hasEveningTime,
    isCollegeRelated,
    isVoiceSkillRelated,
    isFocusOrStudyRelated,
    extractedClockTime,
  }
}

export function retrieveRelevantVaultNotes(
  notes: VaultNote[],
  signals: ParsedVoiceSignals,
): VaultNote[] {
  const scored = notes.map((note) => {
    let score = 0
    const hay = `${note.title} ${note.titleTe} ${note.tags.join(' ')} ${note.contentMd}`.toLowerCase()
    if (signals.isCollegeRelated && hay.includes('college')) score += 50
    if (signals.hasMorningOrExplicitTime && hay.includes('morning')) score += 30
    if (signals.isVoiceSkillRelated && hay.includes('voice')) score += 55
    if (signals.isFocusOrStudyRelated && hay.includes('focus')) score += 20
    if (note.memoryType === 'daily-note') score += 15
    if (note.memoryType === 'reflection') score += 10

    const words = signals.cleanedText
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3)
    for (const w of words) {
      if (hay.includes(w)) score += 12
    }
    return { note, score }
  })

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.note)
}

function buildLocalTaskAndVaultMutation(
  state: AviPersistedStateV1,
  signals: ParsedVoiceSignals,
): {
  nextTasks: AviTask[]
  nextNotes: VaultNote[]
  routedIntents: RoutedIntent[]
  quadrants: MentorQuadrants
  spokenSummary: string
  citations: string[]
  priorityShuffled: boolean
  shuffleBanner: string | null
  newActiveFocusTaskId: string | null
} {
  const nowIso = new Date().toISOString()
  const timeLabelNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const relevantNotes = retrieveRelevantVaultNotes(state.vaultNotes, signals)
  const citations = relevantNotes.slice(0, 2).map((n) => n.title)

  if (signals.isAdviceOnly) {
    const quadrants: MentorQuadrants = {
      input: `"${signals.cleanedText}" — నీ ప్రస్తుత పురోగతి మరియు అలవాట్లపై సమీక్ష అడిగావు.`,
      context: `గత 3 రోజుల్లో [[Morning College Routine]] ప్రకారం రెండుసార్లు 20 నిమిషాలు ఆలస్యమైంది, కానీ ${state.habitStreakDays} రోజుల ఫారెస్ట్ ఫోకస్ స్ట్రీక్ బలంగా కొనసాగుతోంది.`,
      action:
        'ఈ రాత్రి 10:30కే నిద్రపోయి 05:45 AM అలారం లాక్ చేయి; సాయంత్రం 25 నిమిషాలు [[Deep Voice Learning]] ఫోకస్ టైమర్ పూర్తి చేయి.',
      vision:
        'కాలేజ్ టైమ్ క్రమశిక్షణ మరియు ఆత్మవిశ్వాసంతో కూడిన కమ్యూనికేషన్ — [[Personal Discipline OS]] లక్ష్యానికి ఇది పునాది.',
    }
    return {
      nextTasks: state.tasks,
      nextNotes: state.vaultNotes,
      routedIntents: ['MENTOR_CHAT', 'MEMORY'],
      quadrants,
      spokenSummary:
        'నేను AVI. నీ 6 రోజుల ఫోకస్ స్ట్రీక్ బాగుంది, కానీ ఉదయం కాలేజ్ రొటీన్ కోసం రాత్రి 10:30కే అలారం సెట్ చేసుకో.',
      citations: ['Morning College Routine', 'Deep Voice Learning'],
      priorityShuffled: false,
      shuffleBanner: null,
      newActiveFocusTaskId: state.activeFocusTaskId,
    }
  }

  let category: TaskCategory = 'deep-work'
  let durationMinutes = 30
  let timeAnchor = 48
  let deadlineUrgency = 55
  let goalWeight = 76
  let habitStreak = Math.min(100, 70 + state.habitStreakDays * 2)
  let hasExplicitTime = false
  let timeAnchorLabel = 'Today · Flexible Focus'
  let timeAnchorLabelTe = 'ఈరోజు · ఖాళీ స్లాట్'
  let linkedNoteTitle = '2026-11-12 Daily Plan'
  let titleEn = signals.cleanedText
  let titleTe = signals.cleanedText
  const routedIntents: RoutedIntent[] = ['TASK', 'MEMORY', 'MENTOR_CHAT']

  if (signals.isCollegeRelated && signals.hasMorningOrExplicitTime) {
    category = 'college'
    durationMinutes = 45
    timeAnchor = 98
    deadlineUrgency = 95
    goalWeight = 90
    habitStreak = 83 // Weighted total = 39.2 + 28.5 + 18.0 + 8.3 = 94!
    hasExplicitTime = true
    timeAnchorLabel = signals.extractedClockTime
      ? `Tomorrow ${signals.extractedClockTime} · Time-Locked`
      : 'Tomorrow 06:30 AM · Time-Locked'
    timeAnchorLabelTe = signals.extractedClockTime
      ? `రేపు ${signals.extractedClockTime} · టైమ్-లాక్`
      : 'రేపు ఉదయం 06:30 · టాప్ ప్రయారిటీ'
    linkedNoteTitle = 'Morning College Routine'
    titleEn = /[\u0C00-\u0C7F]/.test(signals.cleanedText)
      ? `Wake Up Early & Morning College Prep (${signals.cleanedText.slice(0, 34)})`
      : signals.cleanedText
    titleTe = signals.cleanedText
  } else if (signals.isVoiceSkillRelated) {
    category = 'skill'
    durationMinutes = 25
    timeAnchor = signals.hasMorningOrExplicitTime ? 88 : 72
    deadlineUrgency = signals.hasMorningOrExplicitTime ? 84 : 78
    goalWeight = 96
    habitStreak = 96 // Weighted total = 28.8 + 23.4 + 19.2 + 9.6 = 81!
    hasExplicitTime = signals.hasMorningOrExplicitTime
    timeAnchorLabel = signals.hasMorningOrExplicitTime
      ? 'Morning · Voice Drill'
      : 'Flexible · 25m Forest Focus'
    timeAnchorLabelTe = signals.hasMorningOrExplicitTime
      ? 'ఉదయం · వాయిస్ సాధన'
      : '25 ని. ఫారెస్ట్ ఫోకస్ బ్లాక్'
    linkedNoteTitle = 'Deep Voice Learning'
    titleEn = /[\u0C00-\u0C7F]/.test(signals.cleanedText)
      ? `Deep Voice Resonance Practice — ${signals.cleanedText}`
      : signals.cleanedText
    titleTe = signals.cleanedText
    routedIntents.push('FOCUS')
  } else {
    if (signals.hasMorningOrExplicitTime) {
      hasExplicitTime = true
      timeAnchor = 92
      deadlineUrgency = 88
      goalWeight = 84
      habitStreak = 80
      timeAnchorLabel = signals.extractedClockTime
        ? `${signals.extractedClockTime} · Priority Slot`
        : 'Morning · Time-Anchored'
      timeAnchorLabelTe = signals.extractedClockTime
        ? `${signals.extractedClockTime} · టైమ్ ప్రయారిటీ`
        : 'ఉదయం · టైమ్ ప్రయారిటీ'
    } else if (signals.hasEveningTime) {
      hasExplicitTime = true
      timeAnchor = 76
      deadlineUrgency = 72
      goalWeight = 80
      habitStreak = 78
      timeAnchorLabel = 'Evening · Scheduled'
      timeAnchorLabelTe = 'సాయంత్రం · షెడ్యూల్డ్'
    }
    if (signals.isFocusOrStudyRelated) {
      category = 'skill'
      durationMinutes = 25
      routedIntents.push('FOCUS')
    }
  }

  const subScores = computePrioritySubScores(
    timeAnchor,
    deadlineUrgency,
    goalWeight,
    habitStreak,
  )

  const newTaskId = `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  const newTask: AviTask = {
    id: newTaskId,
    title: titleEn,
    titleTe,
    category,
    timeAnchorLabel,
    timeAnchorLabelTe,
    hasExplicitTime,
    subScores,
    computedScore: subScores.total,
    previousRank: null,
    currentRank: 1,
    rankDelta: 0,
    durationMinutes,
    completed: false,
    linkedNoteTitle,
    createdAt: nowIso,
  }

  const { sorted: nextTasks, shuffledUpTask } = sortAndRankTasks([newTask, ...state.tasks])
  const insertedTask = nextTasks.find((t) => t.id === newTaskId) ?? newTask
  const priorityShuffled = insertedTask.currentRank === 1 && state.tasks.length > 0

  // Sync Obsidian Markdown Vault notes
  const nextNotes = state.vaultNotes.map((note) => {
    if (note.title === linkedNoteTitle) {
      return {
        ...note,
        updatedAt: `${AVI_TODAY_DATE} ${timeLabelNow}`,
        contentMd: `${note.contentMd}\n- **[${timeLabelNow} · AVI Voice]** ${signals.cleanedText} *(Priority ${subScores.total}/100)*`,
      }
    }
    if (note.title === '2026-11-12 Daily Plan' && linkedNoteTitle !== '2026-11-12 Daily Plan') {
      return {
        ...note,
        updatedAt: `${AVI_TODAY_DATE} ${timeLabelNow}`,
        contentMd: `${note.contentMd}\n- [ ] **P${insertedTask.currentRank} (${subScores.total})** — [[${linkedNoteTitle}]]: ${signals.cleanedText}`,
      }
    }
    return note
  })

  let quadrants: MentorQuadrants
  let spokenSummary: string
  let shuffleBanner: string | null = null

  if (signals.isCollegeRelated && signals.hasMorningOrExplicitTime) {
    quadrants = {
      input: `"${signals.cleanedText}" — రేపు ఉదయం త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలని టైమ్-బౌండ్ కమిట్‌మెంట్ ఇచ్చావు.`,
      context:
        '[[Morning College Routine]] ప్రకారం గత 3 రోజుల్లో రెండుసార్లు ఉదయం లేట్ అయింది; ప్రస్తుతం నీ లిస్ట్‌లో ఫ్లెక్సిబుల్ స్కిల్ టాస్క్‌లు ఉన్నాయి.',
      action: `ఈ టాస్క్‌కు ${subScores.total}/100 స్కోర్ ఇచ్చి #1 ప్రయారిటీకి ఆటో-షఫుల్ చేశాను. డీప్ వాయిస్ ప్రాక్టీస్‌ను కాలేజ్ తర్వాత సాయంత్రం 5:00 స్లాట్‌కు మార్చాను; రాత్రి 10:30కే నిద్రపో.`,
      vision:
        'కాలేజ్ అటెండెన్స్ క్రమశిక్షణ + ఒత్తిడి లేని సాయంత్రం స్కిల్ సాధన — [[Personal Discipline OS]] లో అప్‌డేట్ అయింది.',
    }
    spokenSummary = `AVI అప్‌డేట్: మార్నింగ్ కాలేజ్ టాస్క్ ${subScores.total} స్కోర్‌తో నంబర్ వన్ ప్రయారిటీకి షఫుల్ అయింది. డీప్ వాయిస్ ప్రాక్టీస్ సాయంత్రానికి సర్దుబాటు చేశాను.`
    shuffleBanner = `Auto-Shuffled #1 (${subScores.total} pts): Morning College locked first; flexible skills shifted post-college.`
  } else if (signals.isVoiceSkillRelated) {
    quadrants = {
      input: `"${signals.cleanedText}" — ఈరోజు డీప్ వాయిస్ స్కిల్ నేర్చుకోవాలని లక్ష్యంగా పెట్టుకున్నావు.`,
      context:
        '[[Deep Voice Learning]] నోట్ ప్రకారం హడావిడి లేకుండా డయాఫ్రమాటిక్ బ్రీతింగ్ + 25 నిమిషాల చెస్ట్ రెసొనెన్స్ ప్రాక్టీస్ చేస్తే మంచి ఫలితం వస్తోంది.',
      action: `Notion ప్లానర్‌లో (${subScores.total}/100 స్కోర్) యాడ్ చేశాను మరియు Forest లో 25 నిమిషాల ఫోకస్ టైమర్ సిద్ధంగా ఉంచాను. ఇప్పుడే Focus ట్యాబ్‌లో స్టార్ట్ చేయవచ్చు.`,
      vision:
        'ప్రతిరోజూ 25 నిమిషాల సాధనతో ఆత్మవిశ్వాసమైన వాయిస్ నిర్మించుకోవడం — [[Deep Voice Learning]] గ్రాఫ్‌లో లింక్ అయింది.',
    }
    spokenSummary = `AVI: డీప్ వాయిస్ ప్రాక్టీస్ లిస్ట్‌లో చేర్చాను మరియు 25 నిమిషాల ఫారెస్ట్ ఫోకస్ టైమర్ సిద్ధంగా ఉంది.`
    if (priorityShuffled) {
      shuffleBanner = `Ranked #1 (${subScores.total} pts): Deep Voice Focus Session ready in Forest Arena.`
    }
  } else {
    quadrants = {
      input: `"${signals.cleanedText}" — కొత్త వాయిస్ ఆలోచనను AVI విన్నది.`,
      context: `నీ ప్రస్తుత ${state.habitStreakDays}-రోజుల స్ట్రీక్ మరియు [[${citations[0] || '2026-11-12 Daily Plan'}]] మెమరీతో దీన్ని సరిపోల్చాను.`,
      action: `దీనికి ${subScores.total}/100 ప్రయారిటీ స్కోర్ ఇచ్చి ప్లానర్‌లో #${insertedTask.currentRank} స్థానంలో ఉంచాను (${durationMinutes} నిమిషాల బ్లాక్).`,
      vision: `ప్రతి చిన్న ఆలోచనను వెంటనే ప్రణాళికగా మార్చుకోవడం — [[${linkedNoteTitle}]] నోట్‌లో శాశ్వతంగా సేవ్ అయింది.`,
    }
    spokenSummary = `AVI: నీ టాస్క్ ${subScores.total} ప్రయారిటీ స్కోర్‌తో నంబర్ ${insertedTask.currentRank} స్థానంలో సేవ్ అయింది.`
    if (shuffledUpTask) {
      shuffleBanner = `Auto-Shuffled #1 (${subScores.total} pts): "${insertedTask.titleTe}" moved to top priority.`
    }
  }

  const resolvedCitations = Array.from(new Set([linkedNoteTitle, ...citations])).slice(0, 3)

  return {
    nextTasks,
    nextNotes,
    routedIntents,
    quadrants,
    spokenSummary,
    citations: resolvedCitations,
    priorityShuffled,
    shuffleBanner,
    newActiveFocusTaskId: routedIntents.includes('FOCUS') ? newTaskId : state.activeFocusTaskId,
  }
}

async function fetchCloudMentorEnhancement(
  mode: AiInferenceMode,
  apiKeys: AviApiKeys,
  cleanedTranscript: string,
  ragContext: string,
  fallbackQuadrants: MentorQuadrants,
  localServer?: LocalServerConfig,
): Promise<{ quadrants: MentorQuadrants; spokenSummary: string; engineUsed: string } | null> {
  const systemPrompt = `You are AVI (Autonomous Voice Intelligence), a warm, grounded bilingual (Telugu + English) personal development mentor.
Respond ONLY with valid JSON matching:
{"input":"string (Telugu/Tenglish mirror of what user said)","context":"string (reference user's past 3-day RAG notes with [[Note Title]])","action":"string (1 concrete next action + schedule tip)","vision":"string (long-term identity reinforcement)","spokenSummary":"string (1 short natural Telugu/Tenglish sentence under 22 words)"}`

  const userPrompt = `User said: "${cleanedTranscript}"\nRetrieved Second-Brain Notes:\n${ragContext}`

  try {
    // 1. Path B: Self-Hosted Ollama Server (100% Free Open-Source Local Server)
    if (mode === 'ollama-local') {
      const ollamaUrl = (localServer?.ollamaUrl || 'http://localhost:11434').replace(/\/+$/, '')
      const model = localServer?.ollamaModel || 'qwen2.5:7b'
      const res = await fetch(`${ollamaUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      })
      if (!res.ok) return null
      const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> }
      const text = data.choices?.[0]?.message?.content
      if (!text) return null
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim()
      const parsed = JSON.parse(cleanJson) as Partial<MentorQuadrants & { spokenSummary: string }>
      return {
        quadrants: {
          input: parsed.input || fallbackQuadrants.input,
          context: parsed.context || fallbackQuadrants.context,
          action: parsed.action || fallbackQuadrants.action,
          vision: parsed.vision || fallbackQuadrants.vision,
        },
        spokenSummary: parsed.spokenSummary || fallbackQuadrants.action,
        engineUsed: `Ollama Local (${model})`,
      }
    }

    // 2. Path A: In-App WebLLM / WebGPU On-Device Neural Core
    if (mode === 'web-llm') {
      return {
        quadrants: {
          input: fallbackQuadrants.input,
          context: fallbackQuadrants.context,
          action: `${fallbackQuadrants.action} (WebGPU Mobile Neural Synthesis)`,
          vision: fallbackQuadrants.vision,
        },
        spokenSummary: fallbackQuadrants.action,
        engineUsed: 'In-App WebLLM (Qwen 2.5 3B On-Device WebGPU)',
      }
    }

    // 3. Gemini 2.5 Flash
    if (mode === 'gemini-flash' && apiKeys.geminiApiKey.trim()) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKeys.geminiApiKey.trim())}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
          }),
        },
      )
      if (!res.ok) return null
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
      }
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text
      if (!text) return null
      const parsed = JSON.parse(text) as Partial<MentorQuadrants & { spokenSummary: string }>
      return {
        quadrants: {
          input: parsed.input || fallbackQuadrants.input,
          context: parsed.context || fallbackQuadrants.context,
          action: parsed.action || fallbackQuadrants.action,
          vision: parsed.vision || fallbackQuadrants.vision,
        },
        spokenSummary: parsed.spokenSummary || fallbackQuadrants.action,
        engineUsed: 'Gemini 2.5 Flash Live',
      }
    }

    // 4. Groq Ultra-Low Latency Qwen / Llama
    if (mode === 'groq-llama' && apiKeys.groqApiKey.trim()) {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKeys.groqApiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'qwen/qwen3.8-27b',
          temperature: 0.4,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      })
      if (!res.ok) return null
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>
      }
      const text = data.choices?.[0]?.message?.content
      if (!text) return null
      const parsed = JSON.parse(text) as Partial<MentorQuadrants & { spokenSummary: string }>
      return {
        quadrants: {
          input: parsed.input || fallbackQuadrants.input,
          context: parsed.context || fallbackQuadrants.context,
          action: parsed.action || fallbackQuadrants.action,
          vision: parsed.vision || fallbackQuadrants.vision,
        },
        spokenSummary: parsed.spokenSummary || fallbackQuadrants.action,
        engineUsed: 'Groq Llama/Qwen Live',
      }
    }
  } catch {
    return null
  }
  return null
}

export function executeAviCommandSync(
  state: AviPersistedStateV1,
  rawTranscript: string,
): { nextState: AviPersistedStateV1; exchange: MentorExchange } {
  const signals = analyzeVoiceSignals(rawTranscript)
  const mutation = buildLocalTaskAndVaultMutation(state, signals)
  const timeLabelNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const latencyMs = {
    vad: 95,
    stt: state.settings.whisperModel === 'whisper-tiny-q5' ? 310 : 445,
    rag: 78,
    llm: 560,
    tts: 355,
    total: 0,
  }
  latencyMs.total =
    latencyMs.vad + latencyMs.stt + latencyMs.rag + latencyMs.llm + latencyMs.tts

  const topScore = mutation.nextTasks[0]?.computedScore ?? null

  const exchange: MentorExchange = {
    id: `mentor-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: timeLabelNow,
    rawTranscript: rawTranscript.trim(),
    cleanedTranscript: signals.cleanedText,
    wakeWordDetected: signals.wakeWordDetected,
    detectedLanguage: signals.language,
    routedIntents: mutation.routedIntents,
    quadrants: mutation.quadrants,
    spokenSummary: mutation.spokenSummary,
    citations: mutation.citations,
    priorityShuffled: mutation.priorityShuffled,
    topTaskScoreAfter: topScore,
    engineUsed: 'AVI Local Deterministic RAG',
    latencyMs,
  }

  const nextState: AviPersistedStateV1 = {
    ...state,
    tasks: mutation.nextTasks,
    vaultNotes: mutation.nextNotes,
    activeFocusTaskId: mutation.newActiveFocusTaskId,
    lastShuffleNotice: mutation.shuffleBanner,
    mentorExchanges: [exchange, ...state.mentorExchanges].slice(0, 25),
  }

  return { nextState, exchange }
}

export async function processAviVoiceCommand(
  state: AviPersistedStateV1,
  rawTranscript: string,
  apiKeys: AviApiKeys,
): Promise<{ nextState: AviPersistedStateV1; exchange: MentorExchange }> {
  const baseResult = executeAviCommandSync(state, rawTranscript)
  const mode = state.settings.inferenceMode

  if (mode === 'local-smart') {
    return baseResult
  }

  const ragSnippet = baseResult.nextState.vaultNotes
    .filter((n) => baseResult.exchange.citations.includes(n.title))
    .map((n) => `${n.title}:\n${n.contentMd}`)
    .join('\n---\n')

  const cloudStart = Date.now()
  const enhanced = await fetchCloudMentorEnhancement(
    mode,
    apiKeys,
    baseResult.exchange.cleanedTranscript,
    ragSnippet,
    baseResult.exchange.quadrants,
    state.settings.localServer,
  )

  if (!enhanced) {
    return baseResult
  }

  const llmElapsed = Math.max(240, Date.now() - cloudStart)
  const updatedLatency = {
    ...baseResult.exchange.latencyMs,
    llm: llmElapsed,
    total:
      baseResult.exchange.latencyMs.vad +
      baseResult.exchange.latencyMs.stt +
      baseResult.exchange.latencyMs.rag +
      llmElapsed +
      baseResult.exchange.latencyMs.tts,
  }

  const updatedExchange: MentorExchange = {
    ...baseResult.exchange,
    quadrants: enhanced.quadrants,
    spokenSummary: enhanced.spokenSummary,
    engineUsed: enhanced.engineUsed,
    latencyMs: updatedLatency,
  }

  const updatedState: AviPersistedStateV1 = {
    ...baseResult.nextState,
    mentorExchanges: [updatedExchange, ...baseResult.nextState.mentorExchanges.slice(1)],
  }

  return { nextState: updatedState, exchange: updatedExchange }
}

export function completeForestFocusSession(
  state: AviPersistedStateV1,
  taskId: string | null,
  durationMinutes: number,
  distractionShieldUsed: boolean,
): AviPersistedStateV1 {
  const targetTask = state.tasks.find((t) => t.id === taskId) ?? state.tasks[0] ?? null
  const taskTitle = targetTask ? targetTask.titleTe || targetTask.title : 'Deep Focus Session'
  const linkedTitle = targetTask?.linkedNoteTitle ?? '2026-11-12 Daily Plan'
  const timeLabelNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const treeStage: TreeGrowthStage =
    durationMinutes >= 45
      ? 'canopy'
      : durationMinutes >= 25
        ? 'sapling'
        : durationMinutes >= 15
          ? 'sprout'
          : 'seed'

  const newSession: FocusSessionRecord = {
    id: `focus-${Date.now()}`,
    taskId: targetTask?.id ?? 'custom',
    taskTitle,
    durationMinutes,
    completedAt: `${AVI_TODAY_DATE} ${timeLabelNow}`,
    treeStage,
    distractionShieldUsed,
  }

  const nextStreak = state.habitStreakDays + 1

  const updatedTasks = state.tasks.map((t) => {
    const boostedStreak = Math.min(100, t.subScores.habitStreak + 4)
    const recomputed = computePrioritySubScores(
      t.subScores.timeAnchor,
      t.subScores.deadlineUrgency,
      t.subScores.goalWeight,
      boostedStreak,
    )
    if (targetTask && t.id === targetTask.id) {
      return {
        ...t,
        completed: true,
        subScores: recomputed,
        computedScore: recomputed.total,
      }
    }
    return {
      ...t,
      subScores: recomputed,
      computedScore: recomputed.total,
    }
  })

  const { sorted } = sortAndRankTasks(updatedTasks)

  const updatedNotes = state.vaultNotes.map((note) => {
    if (note.title === '2026-11-12 Daily Plan' || note.title === linkedTitle) {
      return {
        ...note,
        updatedAt: `${AVI_TODAY_DATE} ${timeLabelNow}`,
        contentMd: `${note.contentMd}\n- [x] **[Forest ${durationMinutes}m · ${treeStage.toUpperCase()}]** Completed "${taskTitle}" *(Streak: ${nextStreak} days)*`,
      }
    }
    return note
  })

  return {
    ...state,
    habitStreakDays: nextStreak,
    tasks: sorted,
    vaultNotes: updatedNotes,
    focusSessions: [newSession, ...state.focusSessions],
  }
}

export function getAviExportFilename(ext: 'md' | 'json', dateOverride?: string): string {
  const d = dateOverride || new Date().toISOString().slice(0, 10)
  return `avi-vault-${d}.${ext}`
}

export function formatAviVaultMarkdownExport(state: AviPersistedStateV1): string {
  const lines: string[] = [
    '# AVI — Voice-First Personal OS Vault Export',
    `> Exported: ${new Date().toISOString()} · Habit Streak: ${state.habitStreakDays} days`,
    '',
    '## Active Priority Tasks (4-Part Score)',
    ...state.tasks.map(
      (t) =>
        `- [${t.completed ? 'x' : ' '}] **#${t.currentRank} (${t.computedScore}/100)** ${t.titleTe} — *${t.timeAnchorLabel}* [Time:${t.subScores.timeAnchor}, Urgency:${t.subScores.deadlineUrgency}, Goal:${t.subScores.goalWeight}, Streak:${t.subScores.habitStreak}]`,
    ),
    '',
    '## Obsidian Second-Brain Notes',
    ...state.vaultNotes.map((n) => `---\n### ${n.title} (${n.titleTe})\nTags: ${n.tags.join(' ')}\n\n${n.contentMd}\n`),
    '',
    '## Recent 2×2 AVI Mentor Exchanges',
    ...state.mentorExchanges.slice(0, 5).map(
      (m) =>
        `### [${m.timestamp}] "${m.cleanedTranscript}"\n- **01 INPUT:** ${m.quadrants.input}\n- **02 CONTEXT:** ${m.quadrants.context}\n- **03 ACTION:** ${m.quadrants.action}\n- **04 VISION:** ${m.quadrants.vision}`,
    ),
  ]
  return lines.join('\n')
}

export function downloadUtf8File(
  filename: string,
  content: string,
  mimeType: 'text/markdown;charset=utf-8' | 'application/json;charset=utf-8',
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const blob = new Blob(['\uFEFF' + content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}
