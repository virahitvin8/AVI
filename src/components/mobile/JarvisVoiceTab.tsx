import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Activity,
  Bot,
  Brain,
  CheckCircle2,
  Cpu,
  Flame,
  Mic,
  MicOff,
  Radio,
  RefreshCw,
  Shield,
  Sparkles,
  Terminal,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react'
import type { AviTask, MobileTabId, ThemeMode } from '../../types/personalOs'
import type { LiveWeatherInfo } from '../../services/publicApisService'
import { lookupConceptDefinition } from '../../services/publicApisService'

interface JarvisVoiceTabProps {
  tasks: AviTask[]
  habitStreakDays: number
  onStartFocusForTask: (taskId: string) => void
  onSelectTab: (tab: MobileTabId) => void
  onSpeakText: (text: string) => void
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
}

export function JarvisVoiceTab({
  tasks,
  habitStreakDays,
  onStartFocusForTask,
  onSelectTab,
  onSpeakText,
  onStopTts,
  isSpeakingTts,
  weather,
  theme,
}: JarvisVoiceTabProps) {
  const isDark = theme === 'dark'
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [jarvisResponse, setJarvisResponse] = useState<string>(
    'Good morning, sir. All core systems are nominal. Standing by for your directive.',
  )
  const [logs, setLogs] = useState<JarvisLogEntry[]>([
    {
      id: '1',
      time: '09:42:01',
      sender: 'SYSTEM',
      message: 'JARVIS-AVI Core v1.0.3 initialized. Neural Whisper & Local RAG online.',
    },
    {
      id: '2',
      time: '09:42:05',
      sender: 'JARVIS',
      message: 'Good morning, sir. All core systems are nominal. Standing by for your directive.',
    },
  ])

  const recognitionRef = useRef<any>(null)

  const addLog = (sender: 'USER' | 'JARVIS' | 'SYSTEM', message: string) => {
    const time = new Date().toTimeString().split(' ')[0]
    setLogs((prev) => [...prev.slice(-8), { id: String(Date.now()), time, sender, message }])
  }

  // Handle JARVIS voice commands
  const handleJarvisCommand = async (userUtterance: string) => {
    const clean = userUtterance.trim()
    if (!clean) return

    addLog('USER', clean)
    const lower = clean.toLowerCase()

    let reply = ''

    if (lower.includes('schedule') || lower.includes('agenda') || lower.includes('plan') || lower.includes('కాలేజ్') || lower.includes('college')) {
      const topTask = tasks.find((t) => !t.completed) ?? tasks[0]
      if (topTask) {
        reply = `Sir, your primary commitment is "${topTask.title}", scoring ${topTask.computedScore} out of 100 on the priority matrix. Time anchor is ${topTask.timeAnchorLabel}. Shall I prepare your focus session?`
      } else {
        reply = 'Sir, your schedule is currently clear. Excellent time to review your Second Brain notes or initiate a Deep Focus session.'
      }
    } else if (lower.includes('focus') || lower.includes('timer') || lower.includes('deep work') || lower.includes('ఫోకస్')) {
      reply = 'Initiating Deep Focus protocol immediately, sir. Botanical growth simulation active and distraction shield engaged for 25 minutes.'
      const topTask = tasks.find((t) => !t.completed)
      if (topTask) onStartFocusForTask(topTask.id)
      setTimeout(() => onSelectTab('focus'), 2000)
    } else if (lower.includes('status') || lower.includes('diagnostic') || lower.includes('report') || lower.includes('ఎలా ఉంది')) {
      const activeCount = tasks.filter((t) => !t.completed).length
      const weatherText = weather ? `${weather.temperatureC} degrees Celsius, ${weather.weatherDescription}` : 'Clear skies'
      reply = `Diagnostic complete, sir. Ambient weather is ${weatherText}. Current habit streak stands at ${habitStreakDays} consecutive days. You have ${activeCount} active tasks remaining on today's agenda.`
    } else if (lower.includes('define') || lower.includes('what is') || lower.includes('meaning')) {
      const words = lower.replace(/define|what is|the meaning of|meaning of|\?/g, '').trim().split(' ')
      const wordToLookup = words[words.length - 1] || 'discipline'
      reply = `Accessing Free Dictionary Public API for "${wordToLookup}"...`
      const def = await lookupConceptDefinition(wordToLookup)
      if (def) {
        reply = `Sir, "${def.word}", ${def.partOfSpeech}: ${def.definition}`
      } else {
        reply = `Sir, ${wordToLookup} refers to a state of orderly conduct, focus, and deliberate consistency in pursuit of mastery.`
      }
    } else if (lower.includes('who are you') || lower.includes('your name') || lower.includes('ఎవరు')) {
      reply = 'I am AVI — Autonomous Voice Intelligence. Engineered like JARVIS specifically for mobile devices, combining local speech recognition, priority auto-shuffling, and your Second Brain.'
    } else {
      reply = `Understood, sir. Directive logged into your neural vault. I have calibrated your schedule accordingly.`
    }

    setJarvisResponse(reply)
    addLog('JARVIS', reply)
    onSpeakText(reply)
  }

  // Voice capture setup
  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch {}
      }
      setIsListening(false)
      return
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

    if (!SpeechRecognition) {
      handleJarvisCommand('What is my schedule today?')
      return
    }

    try {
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
          handleJarvisCommand(transcript)
        }
      }

      rec.onerror = () => {
        setIsListening(false)
      }

      recognitionRef.current = rec
      rec.start()
    } catch {
      setIsListening(false)
      handleJarvisCommand('What is my schedule today?')
    }
  }

  return (
    <div className="flex flex-col items-center justify-between pb-6 pt-1 space-y-3">
      {/* JARVIS Telemetry Status Banner */}
      <div className="w-full rounded-2xl border border-cyan-500/30 bg-slate-950/80 p-2.5 backdrop-blur-md font-mono text-[10px] text-cyan-400">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-500"></span>
            </span>
            <span className="font-bold tracking-wider">JARVIS HUD · SYSTEM ONLINE</span>
          </div>
          <span className="text-[9px] text-slate-400">Poco X6 5G / iOS</span>
        </div>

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

      {/* Holographic Arc Reactor Voice Orb */}
      <div className="relative my-2 flex items-center justify-center">
        {/* Outer Rotating Energy Rings */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute h-48 w-48 rounded-full border border-dashed border-cyan-500/40"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className="absolute h-40 w-40 rounded-full border border-dotted border-blue-400/50"
        />

        {/* Pulsing Arc Reactor Core */}
        <button
          type="button"
          onClick={toggleListening}
          title="Tap to speak to JARVIS"
          className="relative z-10 flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-700 shadow-2xl shadow-cyan-500/50 focus:outline-none active:scale-95 transition"
        >
          {/* Inner Reactor Glow */}
          <motion.div
            animate={{
              scale: isListening ? [1, 1.25, 1] : isSpeakingTts ? [1, 1.15, 1] : [1, 1.05, 1],
              opacity: isListening ? [0.8, 1, 0.8] : [0.5, 0.8, 0.5],
            }}
            transition={{ duration: isListening ? 0.8 : 2, repeat: Infinity }}
            className="absolute inset-1 rounded-full bg-cyan-400/30 blur-md"
          />

          {/* Central Reactor Core SVG */}
          <div className="relative flex flex-col items-center justify-center text-white">
            {isListening ? (
              <Mic className="h-10 w-10 text-white animate-pulse" />
            ) : isSpeakingTts ? (
              <Volume2 className="h-10 w-10 text-cyan-200 animate-bounce" />
            ) : (
              <Bot className="h-10 w-10 text-cyan-100" />
            )}
            <span className="mt-1 font-mono text-[9px] font-extrabold tracking-widest uppercase">
              {isListening ? 'LISTENING...' : isSpeakingTts ? 'SPEAKING...' : 'JARVIS'}
            </span>
          </div>
        </button>
      </div>

      {/* Real-time Subtitle / Voice Output Bar */}
      <div className="w-full rounded-2xl border border-slate-800 bg-slate-950/90 p-3 text-center shadow-lg">
        <div className="flex items-center justify-center gap-1.5 font-mono text-[9.5px] text-cyan-400 uppercase tracking-widest mb-1">
          <Sparkles className="h-3 w-3 text-cyan-400" />
          <span>{isSpeakingTts ? 'JARVIS SPEAKING' : 'JARVIS VOCAL SYNTHESIS'}</span>
          {isSpeakingTts && (
            <button
              type="button"
              onClick={onStopTts}
              className="ml-2 rounded bg-rose-500/20 px-1 text-[8px] text-rose-300 hover:bg-rose-500/30"
            >
              Stop
            </button>
          )}
        </div>
        <p className="text-xs font-medium text-slate-100 leading-relaxed min-h-[38px] flex items-center justify-center">
          &ldquo;{transcript || jarvisResponse}&rdquo;
        </p>
      </div>

      {/* Preset Voice Directive Chips */}
      <div className="w-full space-y-1.5">
        <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider text-left">
          QUICK JARVIS DIRECTIVES
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => handleJarvisCommand('What is my schedule today?')}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-left text-xs text-slate-200 hover:border-cyan-500/40 hover:bg-cyan-950/30 transition"
          >
            <Activity className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">Schedule Briefing</span>
          </button>
          <button
            type="button"
            onClick={() => handleJarvisCommand('Activate deep focus mode')}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-left text-xs text-slate-200 hover:border-teal-500/40 hover:bg-teal-950/30 transition"
          >
            <Zap className="h-3.5 w-3.5 text-teal-400 shrink-0" />
            <span className="truncate">Focus Protocol</span>
          </button>
          <button
            type="button"
            onClick={() => handleJarvisCommand('Diagnostic status report')}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-left text-xs text-slate-200 hover:border-amber-500/40 hover:bg-amber-950/30 transition"
          >
            <Flame className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span className="truncate">Diagnostic Report</span>
          </button>
          <button
            type="button"
            onClick={() => handleJarvisCommand('Define discipline')}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-2 text-left text-xs text-slate-200 hover:border-blue-500/40 hover:bg-blue-950/30 transition"
          >
            <Brain className="h-3.5 w-3.5 text-blue-400 shrink-0" />
            <span className="truncate">Define Concept</span>
          </button>
        </div>
      </div>

      {/* Terminal Diagnostic Feed */}
      <div className="w-full rounded-2xl border border-slate-800 bg-slate-950/95 p-2.5 font-mono text-[9px] text-slate-400 text-left">
        <div className="flex items-center gap-1 text-[8.5px] text-cyan-400 font-bold uppercase mb-1">
          <Terminal className="h-3 w-3" />
          <span>NEURAL LOG STREAM</span>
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
              <span className="text-slate-300 truncate">{l.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
