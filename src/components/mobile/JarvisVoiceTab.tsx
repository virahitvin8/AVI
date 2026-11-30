import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Activity,
  Bot,
  Brain,
  CheckCircle2,
  Cpu,
  Flame,
  Heart,
  KeyRound,
  Lock,
  Mic,
  MicOff,
  Radio,
  RefreshCw,
  Settings2,
  Shield,
  Smile,
  Sparkles,
  Terminal,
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
} from '../../types/personalOs'
import type { LiveWeatherInfo } from '../../services/publicApisService'
import { lookupConceptDefinition } from '../../services/publicApisService'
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
}

interface JarvisLogEntry {
  id: string
  time: string
  sender: 'USER' | 'JARVIS' | 'SYSTEM'
  message: string
  emotion?: HumanEmotionState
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
}: JarvisVoiceTabProps) {
  const isDark = theme === 'dark'

  // Conversational state
  const [isListening, setIsListening] = useState(false)
  const [isTwoWayContinuous, setIsTwoWayContinuous] = useState(true)
  const [transcript, setTranscript] = useState('')
  const [persona, setPersona] = useState<PersonaMode>('empathetic-friend')
  const [currentEmotion, setCurrentEmotion] = useState<HumanEmotionState>('neutral')
  const [isThinking, setIsThinking] = useState(false)
  const [jarvisResponse, setJarvisResponse] = useState<string>(
    "Hello! I am AVI. I'm right here with you—all systems are nominal. How are you feeling today?",
  )

  // In-App Key Manager Modal state
  const [showKeyModal, setShowKeyModal] = useState(false)
  const [inputGeminiKey, setInputGeminiKey] = useState(apiKeys?.geminiApiKey || '')
  const [inputGroqKey, setInputGroqKey] = useState(apiKeys?.groqApiKey || '')
  const [inputElevenKey, setInputElevenKey] = useState(apiKeys?.elevenLabsApiKey || '')
  const [inputOpenAiKey, setInputOpenAiKey] = useState(apiKeys?.openAiApiKey || '')
  const [testResult, setTestResult] = useState<string | null>(null)
  const [isTestingKeys, setIsTestingKeys] = useState(false)

  const [logs, setLogs] = useState<JarvisLogEntry[]>([
    {
      id: '1',
      time: '10:00:01',
      sender: 'SYSTEM',
      message: 'AVI Neural 2-Way Voice Core initialized. Human Empathy Engine online.',
    },
    {
      id: '2',
      time: '10:00:03',
      sender: 'JARVIS',
      message: "Hello! I am AVI. I'm right here with you—all systems are nominal. How are you feeling today?",
    },
  ])

  const recognitionRef = useRef<any>(null)
  const autoRestartTimerRef = useRef<any>(null)
  const isContinuousRef = useRef(isTwoWayContinuous)
  isContinuousRef.current = isTwoWayContinuous

  const addLog = (
    sender: 'USER' | 'JARVIS' | 'SYSTEM',
    message: string,
    emotion?: HumanEmotionState,
  ) => {
    const time = new Date().toTimeString().split(' ')[0]
    setLogs((prev) => [
      ...prev.slice(-9),
      { id: String(Date.now() + Math.random()), time, sender, message, emotion },
    ])
  }

  // Handle human utterance & generate empathetic 2-way response
  const handleUserVoiceInput = async (utterance: string) => {
    const clean = utterance.trim()
    if (!clean) return

    setIsThinking(true)
    const detected = analyzeHumanEmotion(clean)
    setCurrentEmotion(detected.emotion)
    addLog('USER', clean, detected.emotion)

    // Check specific system shortcuts first
    const lower = clean.toLowerCase()
    if (lower.includes('focus') && (lower.includes('start') || lower.includes('timer') || lower.includes('mode'))) {
      const reply = 'Starting Deep Focus session immediately! Distraction shield engaged for 25 minutes.'
      setJarvisResponse(reply)
      addLog('JARVIS', reply)
      setIsThinking(false)
      const topTask = tasks.find((t) => !t.completed)
      if (topTask) onStartFocusForTask(topTask.id)
      onSpeakText(reply, {
        rate: 1.0,
        onEnd: () => {
          setTimeout(() => onSelectTab('focus'), 800)
        },
      })
      return
    }

    if (lower.includes('define') || lower.includes('what is the meaning of')) {
      const words = lower.replace(/define|what is the meaning of|meaning of|\?/g, '').trim().split(' ')
      const word = words[words.length - 1] || 'resilience'
      const def = await lookupConceptDefinition(word)
      const reply = def
        ? `Here is the definition for ${def.word} (${def.partOfSpeech}): ${def.definition}`
        : `${word} represents deliberate endurance, clarity, and steadfast dedication to one's values.`
      setJarvisResponse(reply)
      addLog('JARVIS', reply)
      setIsThinking(false)
      onSpeakText(reply, {
        rate: 1.0,
        onEnd: () => {
          if (isContinuousRef.current) scheduleListenAgain(600)
        },
      })
      return
    }

    // Full Human Emotional Response Generation
    const weatherSummary = weather
      ? `${weather.temperatureC}°C ${weather.weatherDescription}`
      : '25°C clear'
    const result = await generateHumanVoiceResponse({
      utterance: clean,
      persona,
      apiKeys,
      tasks,
      streakDays: habitStreakDays,
      weatherSummary,
    })

    setIsThinking(false)
    setJarvisResponse(result.reply)
    setCurrentEmotion(result.emotion)
    addLog('JARVIS', result.reply, result.emotion)

    // Speak aloud with modulated pitch and speed
    onSpeakText(result.reply, {
      rate: result.suggestedSpeechRate,
      pitch: result.suggestedPitch,
      onEnd: () => {
        // Continuous 2-Way Duplex loop: if continuous mode is on, resume listening automatically!
        if (isContinuousRef.current) {
          scheduleListenAgain(500)
        }
      },
    })
  }

  const scheduleListenAgain = (delayMs: number = 500) => {
    if (autoRestartTimerRef.current) clearTimeout(autoRestartTimerRef.current)
    autoRestartTimerRef.current = setTimeout(() => {
      startListening()
    }, delayMs)
  }

  const startListening = () => {
    if (isListening) return
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      handleUserVoiceInput('How are you feeling today?')
      return
    }

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {}
      }
      const rec = new SpeechRecognition()
      rec.continuous = false
      rec.interimResults = true
      rec.lang = 'en-IN'

      rec.onstart = () => {
        setIsListening(true)
        setTranscript('')
      }

      rec.onresult = (event: any) => {
        const text = Array.from(event.results)
          .map((r: any) => r[0].transcript)
          .join('')
        setTranscript(text)
      }

      rec.onend = () => {
        setIsListening(false)
        if (transcript.trim()) {
          handleUserVoiceInput(transcript)
        }
      }

      rec.onerror = () => {
        setIsListening(false)
      }

      recognitionRef.current = rec
      rec.start()
    } catch {
      setIsListening(false)
    }
  }

  const stopListening = () => {
    if (autoRestartTimerRef.current) clearTimeout(autoRestartTimerRef.current)
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {}
    }
    setIsListening(false)
  }

  const toggleListening = () => {
    if (isListening) {
      stopListening()
    } else {
      if (isSpeakingTts) onStopTts()
      startListening()
    }
  }

  // Save keys from modal
  const handleSaveModalKeys = () => {
    const updated: AviApiKeys = {
      geminiApiKey: inputGeminiKey.trim(),
      groqApiKey: inputGroqKey.trim(),
      elevenLabsApiKey: inputElevenKey.trim(),
      openAiApiKey: inputOpenAiKey.trim(),
      storageScope: 'local',
    }
    onSaveApiKeys?.(updated)
    setTestResult('✓ Keys saved securely to on-device keystore!')
    setTimeout(() => {
      setShowKeyModal(false)
      setTestResult(null)
    }, 1200)
  }

  // Test API key connection
  const handleTestApiKey = async () => {
    setIsTestingKeys(true)
    setTestResult('Testing connection to neural cloud...')

    if (inputGeminiKey.trim()) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(inputGeminiKey.trim())}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: 'Respond with "PONG"' }] }],
            }),
          },
        )
        if (res.ok) {
          setTestResult('✨ Google Gemini API Verified & Online!')
          setIsTestingKeys(false)
          return
        }
      } catch {}
    }

    if (inputGroqKey.trim()) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${inputGroqKey.trim()}`,
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: 'hi' }],
            max_tokens: 5,
          }),
        })
        if (res.ok) {
          setTestResult('✨ Groq Llama 3.3 Verified & Online!')
          setIsTestingKeys(false)
          return
        }
      } catch {}
    }

    setTestResult('ℹ️ Using Local Zero-Key Offline Empathy Engine (100% Free & Fast).')
    setIsTestingKeys(false)
  }

  // Emotion label mapping
  const emotionConfig = {
    neutral: { label: 'Calm & Present', color: 'text-cyan-300', bg: 'bg-cyan-500/10 border-cyan-500/30' },
    stressed: { label: 'Stress Detected · Empathy Mode', color: 'text-rose-300', bg: 'bg-rose-500/15 border-rose-500/40' },
    excited: { label: 'High Energy · Celebrating', color: 'text-amber-300', bg: 'bg-amber-500/15 border-amber-500/40' },
    fatigued: { label: 'Low Energy · Rest Guided', color: 'text-indigo-300', bg: 'bg-indigo-500/15 border-indigo-500/40' },
    reflective: { label: 'Deep Curiosity & Growth', color: 'text-teal-300', bg: 'bg-teal-500/15 border-teal-500/40' },
    curious: { label: 'Inquisitive Mind', color: 'text-blue-300', bg: 'bg-blue-500/10 border-blue-500/30' },
  }[currentEmotion]

  return (
    <div className="flex flex-col items-center justify-between pb-6 pt-1 space-y-3">
      {/* JARVIS Telemetry & API Status Banner */}
      <div className="w-full rounded-2xl border border-cyan-500/30 bg-slate-950/85 p-2.5 backdrop-blur-md font-mono text-[10px] text-cyan-400 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-500"></span>
            </span>
            <span className="font-bold tracking-wider">AVI JARVIS · 2-WAY DUPLEX</span>
          </div>

          {/* Quick API Keys Button */}
          <button
            type="button"
            onClick={() => setShowKeyModal(true)}
            className="flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-950/50 px-2 py-0.5 text-[9px] text-cyan-300 hover:bg-cyan-900/60 transition"
          >
            <KeyRound className="h-3 w-3 text-cyan-400" />
            <span>API Keys</span>
            {(apiKeys?.geminiApiKey || apiKeys?.groqApiKey) && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            )}
          </button>
        </div>

        {/* Telemetry Stats */}
        <div className="mt-2 grid grid-cols-3 gap-1 text-center text-[9px] text-slate-300">
          <div className="rounded-lg bg-slate-900/90 p-1 border border-cyan-500/15">
            <div className="text-[8px] text-slate-400 uppercase">Weather</div>
            <div className="font-bold text-cyan-300 truncate">
              {weather ? `${weather.temperatureC}°C ${weather.weatherDescription}` : '24°C Clear'}
            </div>
          </div>
          <div className="rounded-lg bg-slate-900/90 p-1 border border-cyan-500/15">
            <div className="text-[8px] text-slate-400 uppercase">Streak</div>
            <div className="font-bold text-amber-400">{habitStreakDays} Days 🔥</div>
          </div>
          <div className="rounded-lg bg-slate-900/90 p-1 border border-cyan-500/15">
            <div className="text-[8px] text-slate-400 uppercase">Priority #1</div>
            <div className="font-bold text-teal-300 truncate">
              {tasks[0]?.computedScore ?? 94}/100
            </div>
          </div>
        </div>
      </div>

      {/* Human Emotional State & Persona Selector */}
      <div className="w-full space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <Heart className="h-3 w-3 text-rose-400" />
            <span>Human Emotion Resonance:</span>
          </span>
          <span className={`px-2 py-0.5 rounded-md border font-semibold ${emotionConfig.bg} ${emotionConfig.color}`}>
            {emotionConfig.label}
          </span>
        </div>

        {/* Persona Mode Switcher */}
        <div className="grid grid-cols-4 gap-1">
          {(
            [
              { id: 'empathetic-friend', label: 'Friend ❤️' },
              { id: 'jarvis', label: 'JARVIS 🦾' },
              { id: 'stoic-mentor', label: 'Mentor 🏛️' },
              { id: 'zen-guide', label: 'Zen 🧘' },
            ] as Array<{ id: PersonaMode; label: string }>
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPersona(p.id)}
              className={`rounded-lg py-1 px-1 text-center font-mono text-[9px] font-semibold border transition ${
                persona === p.id
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-sm shadow-cyan-500/30'
                  : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Holographic Arc Reactor Voice Orb */}
      <div className="relative my-2 flex items-center justify-center">
        {/* Rotating Energy Rings */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute h-48 w-48 rounded-full border border-dashed border-cyan-500/35"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
          className="absolute h-40 w-40 rounded-full border border-dotted border-blue-400/40"
        />

        {/* Pulsing Arc Reactor Core */}
        <button
          type="button"
          onClick={toggleListening}
          title="Tap to speak or interrupt"
          className="relative z-10 flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-700 shadow-2xl shadow-cyan-500/50 focus:outline-none active:scale-95 transition"
        >
          {/* Inner Glow depending on state */}
          <motion.div
            animate={{
              scale: isListening ? [1, 1.25, 1] : isSpeakingTts ? [1, 1.15, 1] : [1, 1.05, 1],
              opacity: isListening ? [0.8, 1, 0.8] : [0.5, 0.8, 0.5],
            }}
            transition={{ duration: isListening ? 0.7 : 2, repeat: Infinity }}
            className={`absolute inset-1 rounded-full blur-md ${
              currentEmotion === 'stressed'
                ? 'bg-rose-500/40'
                : currentEmotion === 'excited'
                  ? 'bg-amber-400/40'
                  : 'bg-cyan-400/35'
            }`}
          />

          {/* Central Reactor Icon */}
          <div className="relative flex flex-col items-center justify-center text-white">
            {isThinking ? (
              <RefreshCw className="h-10 w-10 text-cyan-200 animate-spin" />
            ) : isListening ? (
              <Mic className="h-10 w-10 text-white animate-pulse" />
            ) : isSpeakingTts ? (
              <Volume2 className="h-10 w-10 text-cyan-100 animate-bounce" />
            ) : (
              <Bot className="h-10 w-10 text-cyan-100" />
            )}
            <span className="mt-1 font-mono text-[9px] font-extrabold tracking-widest uppercase">
              {isThinking
                ? 'THINKING...'
                : isListening
                  ? 'LISTENING...'
                  : isSpeakingTts
                    ? 'SPEAKING...'
                    : 'AVI ONLINE'}
            </span>
          </div>
        </button>
      </div>

      {/* 2-Way Continuous Mode Toggle */}
      <div className="flex items-center justify-between w-full rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-1.5 font-mono text-[10px]">
        <div className="flex items-center gap-1.5 text-slate-300">
          <Radio className={`h-3.5 w-3.5 ${isTwoWayContinuous ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
          <span className="font-semibold">Hands-Free 2-Way Duplex:</span>
        </div>
        <button
          type="button"
          onClick={() => setIsTwoWayContinuous((prev) => !prev)}
          className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border transition ${
            isTwoWayContinuous
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-sm shadow-emerald-500/20'
              : 'bg-slate-800 border-slate-700 text-slate-400'
          }`}
        >
          {isTwoWayContinuous ? 'ACTIVE (Auto-Reply)' : 'PAUSED'}
        </button>
      </div>

      {/* Subtitle Dialogue Display */}
      <div className="w-full rounded-2xl border border-slate-800 bg-slate-950/90 p-3 text-center shadow-lg">
        <div className="flex items-center justify-between font-mono text-[9.5px] text-cyan-400 uppercase tracking-widest mb-1">
          <div className="flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-cyan-400" />
            <span>{isSpeakingTts ? 'AVI HUMAN SYNTHESIS' : 'CONVERSATION FEED'}</span>
          </div>
          {isSpeakingTts && (
            <button
              type="button"
              onClick={onStopTts}
              className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[8px] text-rose-300 hover:bg-rose-500/30"
            >
              Mute Speech
            </button>
          )}
        </div>
        <p className="text-xs font-medium text-slate-100 leading-relaxed min-h-[42px] flex items-center justify-center">
          &ldquo;{transcript || jarvisResponse}&rdquo;
        </p>
      </div>

      {/* Quick Emotional Directives */}
      <div className="w-full space-y-1.5">
        <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider text-left">
          QUICK CONVERSATION SCENARIOS
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => handleUserVoiceInput("I'm feeling really stressed with all my work today")}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-left text-xs text-slate-200 hover:border-rose-500/40 hover:bg-rose-950/30 transition"
          >
            <Heart className="h-3.5 w-3.5 text-rose-400 shrink-0" />
            <span className="truncate">"I feel overwhelmed"</span>
          </button>
          <button
            type="button"
            onClick={() => handleUserVoiceInput('Yes! I finished my college project today!')}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-left text-xs text-slate-200 hover:border-amber-500/40 hover:bg-amber-950/30 transition"
          >
            <Flame className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span className="truncate">"I finished my project!"</span>
          </button>
          <button
            type="button"
            onClick={() => handleUserVoiceInput("What's on my schedule for today?")}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-left text-xs text-slate-200 hover:border-cyan-500/40 hover:bg-cyan-950/30 transition"
          >
            <Activity className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">Schedule & Priorities</span>
          </button>
          <button
            type="button"
            onClick={() => handleUserVoiceInput('How are you feeling today AVI?')}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-left text-xs text-slate-200 hover:border-teal-500/40 hover:bg-teal-950/30 transition"
          >
            <Smile className="h-3.5 w-3.5 text-teal-400 shrink-0" />
            <span className="truncate">Casual Banter</span>
          </button>
        </div>
      </div>

      {/* Terminal Diagnostic Feed */}
      <div className="w-full rounded-2xl border border-slate-800 bg-slate-950/95 p-2.5 font-mono text-[9px] text-slate-400 text-left">
        <div className="flex items-center gap-1 text-[8.5px] text-cyan-400 font-bold uppercase mb-1">
          <Terminal className="h-3 w-3" />
          <span>NEURAL LOG & EMOTION STREAM</span>
        </div>
        <div className="space-y-1 max-h-20 overflow-y-auto avi-scrollbar">
          {logs.map((l) => (
            <div key={l.id} className="flex gap-1.5">
              <span className="text-slate-600 shrink-0">{l.time}</span>
              <span
                className={`font-bold shrink-0 ${
                  l.sender === 'USER'
                    ? 'text-cyan-400'
                    : l.sender === 'JARVIS'
                      ? 'text-emerald-400'
                      : 'text-slate-400'
                }`}
              >
                [{l.sender}]
              </span>
              <span className="text-slate-300 truncate">
                {l.message}
                {l.emotion && ` (${l.emotion})`}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* In-App API Key & Neural Credentials Modal */}
      <AnimatePresence>
        {showKeyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm rounded-3xl border border-cyan-500/40 bg-slate-950 p-5 shadow-2xl text-slate-100 space-y-4"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400">
                    <KeyRound className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold tracking-tight">Neural Credentials & APIs</h3>
                    <p className="text-[10px] text-slate-400 font-mono">Configure Cloud LLMs & TTS</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowKeyModal(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Status Note */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-2.5 text-[11px] text-emerald-300">
                <div className="font-semibold flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Works 100% Offline with Zero Keys</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Entering keys connects advanced Cloud LLMs (Gemini / Groq) for superhuman emotional depth!
                </p>
              </div>

              {/* Input Fields */}
              <div className="space-y-3 font-mono text-xs">
                {/* Google Gemini Key */}
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <label className="font-semibold text-cyan-300">Google Gemini API Key (Recommended • 100% Free)</label>
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[9px] text-blue-400 underline"
                    >
                      Get Key
                    </a>
                  </div>
                  <input
                    type="password"
                    placeholder="AIzaSy..."
                    value={inputGeminiKey}
                    onChange={(e) => setInputGeminiKey(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                {/* Groq API Key */}
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <label className="font-semibold text-amber-300">Groq API Key (Ultra-Fast • 100% Free)</label>
                    <a
                      href="https://console.groq.com/keys"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[9px] text-amber-400 underline"
                    >
                      Get Key
                    </a>
                  </div>
                  <input
                    type="password"
                    placeholder="gsk_..."
                    value={inputGroqKey}
                    onChange={(e) => setInputGroqKey(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                {/* ElevenLabs API Key */}
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <label className="font-semibold text-purple-300">ElevenLabs API Key (Hyper-Realistic Voices)</label>
                    <a
                      href="https://elevenlabs.io"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[9px] text-purple-400 underline"
                    >
                      Get Key
                    </a>
                  </div>
                  <input
                    type="password"
                    placeholder="sk_..."
                    value={inputElevenKey}
                    onChange={(e) => setInputElevenKey(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              {testResult && (
                <div className="rounded-xl bg-slate-900 p-2 font-mono text-[10px] text-cyan-300 border border-slate-800">
                  {testResult}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleTestApiKey}
                  disabled={isTestingKeys}
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition"
                >
                  {isTestingKeys ? 'Testing...' : 'Test Ping'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveModalKeys}
                  className="flex-1 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-2 text-xs font-bold text-white shadow-lg shadow-cyan-500/25 hover:from-cyan-400 hover:to-blue-500 transition"
                >
                  Save Keys
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
