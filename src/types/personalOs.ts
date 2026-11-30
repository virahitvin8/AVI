export type LanguageMode = 'bilingual' | 'te' | 'en'
export type ThemeMode = 'dark' | 'light'
export type WorkspaceView = 'split' | 'mobile' | 'studio'
export type MobileTabId = 'jarvis' | 'today' | 'focus' | 'brain' | 'mentor' | 'models'
export type StudioTabId = 'pipeline' | 'inspector' | 'figma' | 'roadmap'

export type EdgePillState = 'idle' | 'holding' | 'listening' | 'speaking'
export type WhisperModelSize = 'whisper-tiny-q5' | 'whisper-base-q8' | 'sherpa-onnx-bilingual'
export type AiInferenceMode =
  | 'local-smart'
  | 'gemini-flash'
  | 'groq-llama'
  | 'ollama-local'
  | 'web-llm'
export type ApiKeyStorageScope = 'session' | 'local'

export interface PrioritySubScores {
  timeAnchor: number // 0 - 100 (weight 0.40)
  deadlineUrgency: number // 0 - 100 (weight 0.30)
  goalWeight: number // 0 - 100 (weight 0.20)
  habitStreak: number // 0 - 100 (weight 0.10)
  weightedTime: number
  weightedUrgency: number
  weightedGoal: number
  weightedStreak: number
  total: number // 0 - 100 rounded
}

export type TaskCategory = 'college' | 'skill' | 'habit' | 'deep-work'

export interface AviTask {
  id: string
  title: string
  titleTe: string
  category: TaskCategory
  timeAnchorLabel: string
  timeAnchorLabelTe: string
  hasExplicitTime: boolean
  subScores: PrioritySubScores
  computedScore: number
  previousRank: number | null
  currentRank: number
  rankDelta: number // positive means moved UP in priority
  durationMinutes: number
  completed: boolean
  linkedNoteTitle: string
  createdAt: string
}

export type TreeGrowthStage = 'seed' | 'sprout' | 'sapling' | 'canopy'

export interface FocusSessionRecord {
  id: string
  taskId: string
  taskTitle: string
  durationMinutes: number
  completedAt: string
  treeStage: TreeGrowthStage
  distractionShieldUsed: boolean
}

export type VaultMemoryType = 'goal' | 'habit-log' | 'daily-note' | 'reflection'

export interface VaultNote {
  id: string
  title: string
  titleTe: string
  slug: string
  tags: string[]
  contentMd: string
  backlinks: string[]
  updatedAt: string
  memoryType: VaultMemoryType
  graphX: number
  graphY: number
}

export type RoutedIntent = 'TASK' | 'FOCUS' | 'MEMORY' | 'MENTOR_CHAT'

export interface MentorQuadrants {
  input: string // 01 · నువ్వు చెప్పింది (What You Said)
  context: string // 02 · నువ్వు చేస్తున్నది (Past Pattern & RAG Context)
  action: string // 03 · ఇలా చేస్తే బాగుంటుంది (Concrete Next Step & Schedule Shuffle)
  vision: string // 04 · నువ్వు చేయాలనుకుంటున్నది (Long-Term Identity & Vault Update)
}

export interface PipelineLatencyMs {
  vad: number
  stt: number
  rag: number
  llm: number
  tts: number
  total: number
}

export interface MentorExchange {
  id: string
  timestamp: string
  rawTranscript: string
  cleanedTranscript: string
  wakeWordDetected: boolean
  detectedLanguage: 'te' | 'en' | 'tenglish'
  routedIntents: RoutedIntent[]
  quadrants: MentorQuadrants
  spokenSummary: string
  citations: string[]
  priorityShuffled: boolean
  topTaskScoreAfter: number | null
  engineUsed: string
  latencyMs: PipelineLatencyMs
}

export type ToggleInteractionMode = 'click-toggle' | 'press-hold' | 'continuous'

export interface LocalServerConfig {
  ollamaUrl: string
  ollamaModel: string
  speachesUrl: string
  useSpeachesAudio: boolean
  vadEnabled: boolean
  activeStackPath: 'path-a-ondevice' | 'path-b-homeserver'
}

export interface AviSettings {
  whisperModel: WhisperModelSize
  inferenceMode: AiInferenceMode
  ttsEnabled: boolean
  speechLocale: 'te-IN' | 'en-IN'
  distractionShieldDefault: boolean
  toggleInteractionMode: ToggleInteractionMode
  /** Poll GitHub for a newer build on launch, every minute and on app resume. */
  autoUpdateEnabled: boolean
  localServer?: LocalServerConfig
}

export interface AviPersistedStateV1 {
  schemaVersion: 1
  tasks: AviTask[]
  vaultNotes: VaultNote[]
  focusSessions: FocusSessionRecord[]
  mentorExchanges: MentorExchange[]
  habitStreakDays: number
  activeFocusTaskId: string | null
  settings: AviSettings
  lastShuffleNotice: string | null
}

export type HumanEmotionState =
  | 'neutral'
  | 'curious'
  | 'stressed'
  | 'excited'
  | 'fatigued'
  | 'reflective'

export type PersonaMode =
  | 'jarvis'
  | 'empathetic-friend'
  | 'stoic-mentor'
  | 'zen-guide'

/**
 * Only free-tier reasoning keys remain. Speech (STT/TTS) runs entirely on-device
 * through @capgo/capacitor-speech-synthesis, the Web Speech API and optional
 * self-hosted Speaches / Ollama servers — no paid voice vendors. 
 */
export interface AviApiKeys {
  geminiApiKey: string
  groqApiKey: string
  storageScope: ApiKeyStorageScope
}

export interface OpenSourceRepoSpec {
  layer: string
  layerTe: string
  repoName: string
  repoUrl: string
  domain: 'voice-ai-rag' | 'design-motion-ui'
  license: string
  offlineCapable: boolean
  roleEn: string
  roleTe: string
}

export interface ArchitectureLayerSpec {
  id: number
  code: string
  titleEn: string
  titleTe: string
  techBadge: string
  latencyMs: number
  offline: boolean
  summaryEn: string
  summaryTe: string
}

export interface RoadmapPhaseSpec {
  weeks: string
  phaseTitleEn: string
  phaseTitleTe: string
  skills: string[]
  deliverableEn: string
  deliverableTe: string
}
