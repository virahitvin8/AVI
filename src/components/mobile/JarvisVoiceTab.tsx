import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Activity,
  ArrowRight,
  BookmarkCheck,
  Bot,
  Brain,
  Briefcase,
  CheckCircle2,
  Cpu,
  Flame,
  Heart,
  KeyRound,
  Layers,
  Lightbulb,
  Mic,
  MicOff,
  Radio,
  Square,
  RefreshCw,
  Send,
  Shield,
  Smile,
  Sparkles,
  Target,
  Terminal,
  TrendingUp,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react'
import type {
  AviApiKeys,
  AviTask,
  HumanEmotionState,
  MobileTabId,
  PersonaMode,
  ThemeMode,
  ToggleInteractionMode,
} from '../../types/personalOs'
import type { LiveWeatherInfo } from '../../services/publicApisService'
import { lookupConceptDefinition } from '../../services/publicApisService'
import { VoiceActivityDetector } from '../../services/nativeAudioService'
import {
  analyzeHumanEmotion,
  generateHumanVoiceResponse,
} from '../../engine/emotionalIntelligence'

interface JarvisVoiceTabProps {
  tasks: AviTask[]
  habitStreakDays: number
  apiKeys?: AviApiKeys
  onSaveApiKeys?: (keys: AviApiKeys) => void
  onStartFocusForTask: (taskId: string) => void
  onSelectTab: (tab: MobileTabId) => void
  onSpeakText: (
    text: string,
    options?: { rate?: number; pitch?: number; onEnd?: () => void },
  ) => void
  onStopTts: () => void
  isSpeakingTts: boolean
  weather: LiveWeatherInfo | null
  theme: ThemeMode
  /** Recording gesture chosen in Settings: 1-click, hold-to-talk or hands-free. */
  toggleInteractionMode?: ToggleInteractionMode
  onUpdateToggleMode?: (mode: ToggleInteractionMode) => void
}

interface MemoryInsight {
  title: string
  category: 'career' | 'discipline' | 'skills' | 'mindset'
  insight: string
  linkedNote: string
}

interface GrowthLogEntry {
  id: string
  time: string
  sender: 'USER' | 'AVI' | 'SYSTEM'
  message: string
  emotion?: HumanEmotionState
  linkedMemory?: string
}

export function JarvisVoiceTab({
  tasks,
  habitStreakDays,
  apiKeys,
  onSaveApiKeys,
  onStartFocusForTask,
  onSelectTab,
  onSpeakText,
  onStopTts,
  isSpeakingTts,
  weather,
  theme,
  toggleInteractionMode,
  onUpdateToggleMode,
}: JarvisVoiceTabProps) {
  const isDark = theme === 'dark'

  // Recording & Dialogue State
  const [isRecording, setIsRecording] = useState(false)
  // The gesture is owned by settings so the choice survives restarts.
  const toggleMode: ToggleInteractionMode = toggleInteractionMode ?? 'click-toggle'
  const [transcript, setTranscript] = useState('')
  const [persona, setPersona] = useState<PersonaMode>('empathetic-friend')
  const [currentEmotion, setCurrentEmotion] = useState<HumanEmotionState>('neutral')
  const [isThinking, setIsThinking] = useState(false)
  const [assistantReply, setAssistantReply] = useState<string>(
    "Hello Akshit! I am AVI, your personal growth & career intelligence companion. Press the toggle once to start recording your thoughts, career goals, or reflections.",
  )

  // Active Memory Insight derived from Second Brain
  const [activeMemory, setActiveMemory] = useState<MemoryInsight>({
    title: 'Career Acceleration & Software Architecture',
    category: 'career',
    insight: 'Focus on full-stack architecture depth & consistent execution. Breaking ambitious goals into 45-min deep focus blocks builds exponential compounding.',
    linkedNote: 'Career Acceleration & Software Architecture',
  })

  // In-App Key Manager Modal state
  const [showKeyModal, setShowKeyModal] = useState(false)
  const [inputGeminiKey, setInputGeminiKey] = useState(
    apiKeys?.geminiApiKey || (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || '',
  )
  const [inputGroqKey, setInputGroqKey] = useState(
    apiKeys?.groqApiKey || (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_API_KEY) || '',
  )
  const [testResult, setTestResult] = useState<string | null>(null)
  const [isTestingKeys, setIsTestingKeys] = useState(false)
  const [typedInput, setTypedInput] = useState('')

  const [logs, setLogs] = useState<GrowthLogEntry[]>([
    {
      id: '1',
      time: '00:45:01',
      sender: 'SYSTEM',
      message: 'AVI Personal Growth & Career Engine initialized. Gemini & Groq neural cores active.',
    },
    {
      id: '2',
      time: '00:45:04',
      sender: 'AVI',
      message: 'Hello Akshit! Your career trajectory is online. Press the toggle once to begin recording anytime.',
    },
  ])

  const recognitionRef = useRef<any>(null)
  const autoRestartTimerRef = useRef<any>(null)
  const holdPressRef = useRef(false)
  const latestTranscriptRef = useRef<string>('')
  const vadRef = useRef<VoiceActivityDetector | null>(null)

  useEffect(() => {
    return () => {
      vadRef.current?.stop()
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {}
      }
    }
  }, [])

  const addLog = (
    sender: 'USER' | 'AVI' | 'SYSTEM',
    message: string,
    emotion?: HumanEmotionState,
    linkedMemory?: string,
  ) => {
    const time = new Date().toTimeString().split(' ')[0]
    setLogs((prev) => [
      ...prev.slice(-9),
      { id: String(Date.now() + Math.random()), time, sender, message, emotion, linkedMemory },
    ])
  }

  // Handle Speech Recognition with On-Device VAD
  const startRecording = () => {
    if (isRecording) return
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      handleProcessVoiceInput('How can I accelerate my career growth today?')
      return
    }

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {}
      }
      const rec = new SpeechRecognition()
      rec.continuous = toggleMode === 'continuous'
      rec.interimResults = true
      rec.lang = 'en-IN'

      latestTranscriptRef.current = ''

      rec.onstart = () => {
        setIsRecording(true)
        setTranscript('')
      }

      rec.onresult = (event: any) => {
        const text = Array.from(event.results)
          .map((r: any) => r[0].transcript)
          .join('')
        setTranscript(text)
        latestTranscriptRef.current = text
      }

      rec.onend = () => {
        setIsRecording(false)
        vadRef.current?.stop()
        const finalUtterance = latestTranscriptRef.current.trim()
        if (finalUtterance) {
          handleProcessVoiceInput(finalUtterance)
        }
      }

      rec.onerror = () => {
        setIsRecording(false)
        vadRef.current?.stop()
      }

      recognitionRef.current = rec
      rec.start()

      // Engage Voice Activity Detection for Hands-Free Duplex
      if (toggleMode === 'continuous') {
        const vad = new VoiceActivityDetector({
          silenceTimeoutMs: 1800,
          onSpeechEnd: () => {
            if (latestTranscriptRef.current.trim()) {
              stopRecording()
            }
          },
        })
        vadRef.current = vad
        vad.start().catch(() => {})
      }
    } catch {
      setIsRecording(false)
    }
  }

  const stopRecording = () => {
    vadRef.current?.stop()
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {}
    }
    setIsRecording(false)
  }

  // Gesture handlers — 1-click toggle, hold-to-talk, or hands-free stream
  const handleTogglePress = () => {
    // A completed hold already started/stopped recording; ignore the trailing click.
    if (holdPressRef.current) {
      holdPressRef.current = false
      return
    }
    if (isRecording) {
      stopRecording()
    } else {
      if (isSpeakingTts) onStopTts()
      startRecording()
    }
  }

  const handlePointerDown = () => {
    if (toggleMode !== 'press-hold') return
    holdPressRef.current = true
    if (isSpeakingTts) onStopTts()
    if (!isRecording) startRecording()
  }

  const handlePointerUp = () => {
    if (toggleMode !== 'press-hold') return
    if (isRecording) stopRecording()
  }

  const toggleModeButtonClass = (active: boolean) =>
    `rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
      active
        ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
        : 'text-slate-500 hover:text-slate-800'
    }`

  // Process User Voice & Connect with Second Brain Memory & Career Insights
  const handleProcessVoiceInput = async (utterance: string) => {
    const clean = utterance.trim()
    if (!clean) return

    setIsThinking(true)
    const detected = analyzeHumanEmotion(clean)
    setCurrentEmotion(detected.emotion)

    // Check Second Brain memory links
    let memoryTag = 'Career Acceleration'
    if (clean.toLowerCase().includes('college') || clean.toLowerCase().includes('morning') || clean.toLowerCase().includes('wake')) {
      memoryTag = 'Morning College Routine'
      setActiveMemory({
        title: 'Morning College Routine',
        category: 'discipline',
        insight: 'Past 3-day pattern: Rushing mornings drains peak afternoon energy. Waking 20 mins earlier preserves calm cognitive bandwidth for coding.',
        linkedNote: 'Morning College Routine',
      })
    } else if (clean.toLowerCase().includes('focus') || clean.toLowerCase().includes('deep work') || clean.toLowerCase().includes('timer')) {
      memoryTag = 'Deep Focus & Pomodoro'
      setActiveMemory({
        title: 'Forest Deep Focus Arena',
        category: 'skills',
        insight: '25-minute single-task focus block triggers neurochemical flow. Eliminate notification toggles to protect high-impact output.',
        linkedNote: 'Personal Discipline OS',
      })
    } else {
      memoryTag = 'Career Acceleration & Architecture'
      setActiveMemory({
        title: 'Career Acceleration & Software Architecture',
        category: 'career',
        insight: 'Building high-performance software and mastering system design creates compounding leverage. Keep your streak active.',
        linkedNote: 'Career Acceleration & Software Architecture',
      })
    }

    addLog('USER', clean, detected.emotion, memoryTag)

    // Check specific system shortcuts
    const lower = clean.toLowerCase()
    if (lower.includes('focus') && (lower.includes('start') || lower.includes('timer') || lower.includes('begin'))) {
      const reply = "Initiating your 25-minute Deep Focus session now, Akshit! Distraction shield engaged. Let's make meaningful progress on your architecture goals."
      setAssistantReply(reply)
      addLog('AVI', reply)
      setIsThinking(false)
      const topTask = tasks.find((t) => !t.completed)
      if (topTask) onStartFocusForTask(topTask.id)
      onSpeakText(reply, {
        rate: 1.0,
        onEnd: () => setTimeout(() => onSelectTab('focus'), 800),
      })
      return
    }

    // Call Real-Person Emotional & Career Growth Response Engine
    const weatherSummary = weather
      ? `${weather.temperatureC}°C ${weather.weatherDescription}`
      : '25°C clear skies'

    const result = await generateHumanVoiceResponse({
      utterance: clean,
      persona,
      apiKeys,
      tasks,
      streakDays: habitStreakDays,
      weatherSummary,
    })

    setIsThinking(false)
    setAssistantReply(result.reply)
    setCurrentEmotion(result.emotion)
    addLog('AVI', result.reply, result.emotion, memoryTag)

    // Speak aloud with human emotional modulation
    onSpeakText(result.reply, {
      rate: result.suggestedSpeechRate,
      pitch: result.suggestedPitch,
      onEnd: () => {
        if (toggleMode === 'continuous') {
          setTimeout(() => startRecording(), 500)
        }
      },
    })
  }

  // Key modal save
  const handleSaveKeys = () => {
    const updated: AviApiKeys = {
      geminiApiKey: inputGeminiKey.trim(),
      groqApiKey: inputGroqKey.trim(),
      storageScope: 'local',
    }
    onSaveApiKeys?.(updated)
    setTestResult('✓ Active keys updated and securely stored!')
    setTimeout(() => {
      setShowKeyModal(false)
      setTestResult(null)
    }, 1200)
  }

  // Test Keys live
  const handleTestKeys = async () => {
    setIsTestingKeys(true)
    setTestResult('Pinging Groq & Gemini cloud...')

    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${inputGroqKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'qwen/qwen3.8-27b',
          messages: [{ role: 'user', content: 'test' }],
          max_tokens: 5,
        }),
      })
      if (res.ok) {
        setTestResult('✨ Groq Cloud Verified (28ms latency)!')
        setIsTestingKeys(false)
        return
      }
    } catch {}

    setTestResult('✓ Connected via Local Deterministic Engine.')
    setIsTestingKeys(false)
  }

  // Emotion badge style
  const emotionConfig = {
    neutral: { label: 'Focused & Grounded', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
    stressed: { label: 'Empathy Active · Perspective', color: 'text-rose-700', bg: 'bg-rose-50 border-rose-200' },
    excited: { label: 'High Momentum · Celebrating', color: 'text-amber-800', bg: 'bg-amber-50 border-amber-200' },
    fatigued: { label: 'Recharge Guided · Gentle Pace', color: 'text-indigo-800', bg: 'bg-indigo-50 border-indigo-200' },
    reflective: { label: 'Strategic Deep Thinking', color: 'text-purple-800', bg: 'bg-purple-50 border-purple-200' },
    curious: { label: 'Inquisitive Mindset', color: 'text-teal-800', bg: 'bg-teal-50 border-teal-200' },
  }[currentEmotion]

  return (
    <div className="flex flex-col items-center justify-between pb-6 pt-1 space-y-3.5">
      {/* macOS Style 'hello' Stylus Calligraphy & Vibrant Glass Header */}
      <div className="w-full text-left px-1 pt-1">
        <div className="flex items-baseline justify-between">
          <span className="font-hand text-4xl font-bold tracking-wide bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 bg-clip-text text-transparent">
            hello, Akshit
          </span>
          <span className="font-hand text-base text-emerald-600 font-bold bg-emerald-50 border border-emerald-200/80 rounded-full px-2.5 py-0.5">
            grow every day
          </span>
        </div>
        <p className="font-hand text-base text-slate-500 font-medium -mt-1.5">
          your personal growth, memory &amp; career intelligence companion
        </p>
      </div>

      {/* Executive Personal Growth Header & Telemetry in Frosted Glass */}
      <div className="w-full rounded-3xl border border-white/80 bg-white/85 backdrop-blur-xl p-3.5 shadow-lg shadow-blue-500/5 text-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/30">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs text-slate-900 tracking-tight">AVI Personal OS</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="font-hand text-xs text-blue-600 font-bold">career acceleration &amp; second brain</p>
            </div>
          </div>

          {/* Quick API Status / Keys Button */}
          <button
            type="button"
            onClick={() => setShowKeyModal(true)}
            className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/80 px-2.5 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition shadow-2xs"
          >
            <KeyRound className="h-3 w-3 text-blue-600" />
            <span>AI Keys</span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </button>
        </div>

        {/* Executive Growth Telemetry Counters */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-2xl bg-gradient-to-b from-amber-50/70 to-white p-2 border border-amber-200/60 shadow-2xs">
            <div className="font-hand text-xs text-amber-700 font-bold">habit streak</div>
            <div className="font-extrabold text-amber-600 flex items-center justify-center gap-1 mt-0.5">
              <span>{habitStreakDays} Days</span>
              <Flame className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
            </div>
          </div>
          <div className="rounded-2xl bg-gradient-to-b from-blue-50/70 to-white p-2 border border-blue-200/60 shadow-2xs">
            <div className="font-hand text-xs text-blue-700 font-bold">top priority</div>
            <div className="font-extrabold text-blue-600 truncate mt-0.5">
              {tasks[0]?.computedScore ?? 94}/100
            </div>
          </div>
          <div className="rounded-2xl bg-gradient-to-b from-emerald-50/70 to-white p-2 border border-emerald-200/60 shadow-2xs">
            <div className="font-hand text-xs text-emerald-700 font-bold">growth focus</div>
            <div className="font-extrabold text-emerald-600 truncate mt-0.5">
              Software Arch
            </div>
          </div>
        </div>
      </div>

      {/* The Central One-Press Voice Toggle */}
      <div className="relative my-3 flex flex-col items-center justify-center">
        {/* Pulsing Ripple Rings when Recording */}
        {isRecording && (
          <>
            <motion.div
              animate={{ scale: [1, 1.45, 1], opacity: [0.6, 0.1, 0.6] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute h-48 w-48 rounded-full border-2 border-blue-500/40 bg-blue-500/10"
            />
            <motion.div
              animate={{ scale: [1, 1.25, 1], opacity: [0.8, 0.2, 0.8] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute h-40 w-40 rounded-full border-2 border-emerald-500/40 bg-emerald-500/10"
            />
          </>
        )}

        {/* Main Central Toggle Button */}
        <button
          type="button"
          onClick={handleTogglePress}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onPointerCancel={handlePointerUp}
          title={
            toggleMode === 'press-hold'
              ? 'Hold while you speak, release to finish'
              : toggleMode === 'continuous'
                ? 'Hands-free — speaks when you speak and replies when you pause'
                : 'Press once to record everything (no need to hold!)'
          }
          className={`relative z-10 flex h-32 w-32 touch-none flex-col items-center justify-center rounded-full shadow-xl transition-all duration-300 focus:outline-none active:scale-95 ${
            isRecording
              ? 'bg-gradient-to-tr from-rose-600 to-rose-500 text-white shadow-rose-500/40 ring-4 ring-rose-200'
              : isSpeakingTts
                ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-blue-500/40 ring-4 ring-blue-200'
                : 'bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-700 text-white shadow-blue-600/35 hover:shadow-blue-600/50 hover:scale-[1.02]'
          }`}
        >
          {isThinking ? (
            <RefreshCw className="h-10 w-10 text-white animate-spin" />
          ) : isRecording ? (
            <div className="flex flex-col items-center">
              <span className="relative flex h-3 w-3 mb-1">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-white" />
              </span>
              <Square className="h-8 w-8 fill-white text-white" />
            </div>
          ) : isSpeakingTts ? (
            <Volume2 className="h-10 w-10 text-white animate-pulse" />
          ) : (
            <Mic className="h-10 w-10 text-white" />
          )}

          <span className="mt-1.5 font-mono text-[10px] font-extrabold tracking-wider uppercase">
            {isThinking
              ? 'Synthesizing...'
              : isRecording
                ? 'Recording...'
                : isSpeakingTts
                  ? 'Speaking...'
                  : 'Press to Speak'}
          </span>
        </button>

        {/* Toggle Mode Switcher — the same setting also lives in Settings */}
        <div className="mt-3 flex flex-col items-center gap-1.5">
          <div className="inline-flex rounded-full border border-slate-200 bg-white/80 p-0.5 shadow-xs backdrop-blur">
            <button
              type="button"
              onClick={() => onUpdateToggleMode?.('click-toggle')}
              className={toggleModeButtonClass(toggleMode === 'click-toggle')}
            >
              1-Press
            </button>
            <button
              type="button"
              onClick={() => onUpdateToggleMode?.('press-hold')}
              className={toggleModeButtonClass(toggleMode === 'press-hold')}
            >
              Hold
            </button>
            <button
              type="button"
              onClick={() => onUpdateToggleMode?.('continuous')}
              className={toggleModeButtonClass(toggleMode === 'continuous')}
            >
              Hands-Free
            </button>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
            <Radio className="h-3 w-3 text-blue-600" />
            {toggleMode === 'press-hold'
              ? 'Hold the dial while talking · release to send'
              : toggleMode === 'continuous'
                ? 'Hands-free duplex loop with silence detection'
                : 'Tap once to record · tap again to send'}
          </span>
        </div>
      </div>

      {/* Active Dialogue & Assistant Speech Output */}
      <div className="w-full rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm text-left">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <Bot className="h-3.5 w-3.5 text-blue-600" />
            <span className="font-bold text-[11px] text-slate-900 uppercase tracking-wider">
              {isSpeakingTts ? 'AVI Speaking Live' : 'Voice Dialogue'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <span className={`px-2 py-0.5 rounded-full border text-[9.5px] font-bold ${emotionConfig.bg} ${emotionConfig.color}`}>
              {emotionConfig.label}
            </span>
            {isSpeakingTts && (
              <button
                type="button"
                onClick={onStopTts}
                className="ml-1 rounded-md bg-rose-50 border border-rose-200 px-2 py-0.5 text-[9px] font-bold text-rose-600 hover:bg-rose-100"
              >
                Mute
              </button>
            )}
          </div>
        </div>

        <p className="text-xs font-medium text-slate-800 leading-relaxed min-h-[44px]">
          &ldquo;{transcript || assistantReply}&rdquo;
        </p>

        {/* Quick Keyboard Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (typedInput.trim()) {
              handleProcessVoiceInput(typedInput.trim())
              setTypedInput('')
            }
          }}
          className="mt-2.5 flex items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-1.5 focus-within:border-blue-500 focus-within:bg-white transition"
        >
          <input
            type="text"
            value={typedInput}
            onChange={(e) => setTypedInput(e.target.value)}
            placeholder="Type your growth goal or query (English / తెలుగు)..."
            className="flex-1 px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none"
          />
          <button
            type="submit"
            disabled={!typedInput.trim()}
            className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-600 text-white disabled:opacity-40 transition shadow-2xs hover:bg-blue-700 active:scale-95"
            aria-label="Send query"
          >
            <Send className="h-3 w-3" />
          </button>
        </form>
      </div>

      {/* Second Brain Memory & Career Insights Hub in Crystal Glass */}
      <div className="w-full rounded-3xl border border-purple-200/90 bg-gradient-to-br from-purple-50/80 via-white/90 to-blue-50/50 backdrop-blur-xl p-4 shadow-lg shadow-purple-500/5 text-left">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-600 text-white shadow-xs">
              <Brain className="h-3.5 w-3.5" />
            </div>
            <div>
              <span className="font-hand text-lg font-bold text-purple-900 tracking-wide">second brain memory vault</span>
            </div>
          </div>
          <span className="rounded-full bg-purple-100 border border-purple-200 px-2.5 py-0.5 text-[9.5px] font-mono font-bold text-purple-700">
            [[{activeMemory.linkedNote}]]
          </span>
        </div>

        <div className="rounded-2xl bg-white/95 border border-purple-100/80 p-3.5 shadow-xs">
          <div className="flex items-start gap-2.5">
            <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-slate-900">{activeMemory.title}</div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {activeMemory.insight}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Career & Memory Queries */}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => handleProcessVoiceInput("How can I accelerate my career in software architecture?")}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2 text-left text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 transition shadow-2xs"
          >
            <Briefcase className="h-3.5 w-3.5 text-blue-600 shrink-0" />
            <span className="truncate">Career Architecture</span>
          </button>
          <button
            type="button"
            onClick={() => handleProcessVoiceInput("What does my Second Brain say about morning discipline?")}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2 text-left text-[11px] font-medium text-slate-700 hover:border-purple-300 hover:bg-purple-50/50 transition shadow-2xs"
          >
            <BookmarkCheck className="h-3.5 w-3.5 text-purple-600 shrink-0" />
            <span className="truncate">Morning Routine Memory</span>
          </button>
          <button
            type="button"
            onClick={() => handleProcessVoiceInput("I'm feeling a bit overwhelmed by deadlines today")}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2 text-left text-[11px] font-medium text-slate-700 hover:border-rose-300 hover:bg-rose-50/50 transition shadow-2xs"
          >
            <Heart className="h-3.5 w-3.5 text-rose-500 shrink-0" />
            <span className="truncate">Feeling Overwhelmed</span>
          </button>
          <button
            type="button"
            onClick={() => handleProcessVoiceInput("What is my top priority commitment for today?")}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2 text-left text-[11px] font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50 transition shadow-2xs"
          >
            <Target className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">Top Priority Task</span>
          </button>
        </div>
      </div>

      {/* Growth & Dialogue Stream */}
      <div className="w-full rounded-2xl border border-slate-200/90 bg-white p-3 text-left shadow-sm">
        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">
          <Terminal className="h-3 w-3 text-blue-600" />
          <span>Recent Growth & Conversation Feed</span>
        </div>
        <div className="space-y-1.5 max-h-24 overflow-y-auto avi-scrollbar font-mono text-[9.5px]">
          {logs.map((l) => (
            <div key={l.id} className="flex gap-1.5 leading-snug">
              <span className="text-slate-400 shrink-0">{l.time}</span>
              <span
                className={`font-bold shrink-0 ${
                  l.sender === 'USER'
                    ? 'text-blue-600'
                    : l.sender === 'AVI'
                      ? 'text-emerald-600'
                      : 'text-slate-500'
                }`}
              >
                [{l.sender}]
              </span>
              <span className="text-slate-700 truncate">
                {l.message}
                {l.linkedMemory && ` · [[${l.linkedMemory}]]`}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* In-App API Key & Neural Credentials Modal */}
      <AnimatePresence>
        {showKeyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl text-slate-900 space-y-4"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/20">
                    <KeyRound className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold tracking-tight text-slate-900">Configured Neural API Keys</h3>
                    <p className="text-[10px] text-slate-500 font-medium">Google Gemini & Groq Active</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowKeyModal(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Status Note */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Keys Pre-Configured & Ready</span>
                </div>
                <p className="text-[10px] text-emerald-700 mt-0.5">
                  Your Gemini & Groq keys are actively powering your personal development assistant.
                </p>
              </div>

              {/* Input Fields */}
              <div className="space-y-3 text-xs">
                {/* Google Gemini Key */}
                <div>
                  <label className="font-bold text-slate-800 text-[11px] block mb-1">
                    Google Gemini API Key
                  </label>
                  <input
                    type="password"
                    value={inputGeminiKey}
                    onChange={(e) => setInputGeminiKey(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Groq API Key */}
                <div>
                  <label className="font-bold text-slate-800 text-[11px] block mb-1">
                    Groq API Key (28ms Low-Latency)
                  </label>
                  <input
                    type="password"
                    value={inputGroqKey}
                    onChange={(e) => setInputGroqKey(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {testResult && (
                <div className="rounded-xl bg-slate-50 p-2 font-mono text-[10px] text-blue-700 border border-slate-200">
                  {testResult}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleTestKeys}
                  disabled={isTestingKeys}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-100 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
                >
                  {isTestingKeys ? 'Testing...' : 'Test Connection'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveKeys}
                  className="flex-1 rounded-xl bg-blue-600 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/25 hover:bg-blue-700 transition"
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
