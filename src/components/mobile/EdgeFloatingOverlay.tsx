import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  AudioLines,
  Check,
  CornerDownLeft,
  Edit3,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react'
import { QUICK_VOICE_SCENARIOS } from '../../data/seedData'
import type {
  EdgePillState,
  LanguageMode,
  MentorExchange,
  MobileTabId,
  ThemeMode,
} from '../../types/personalOs'

interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: { error?: string }) => void) | null
  onend: (() => void) | null
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<{
    isFinal: boolean
    0: { transcript: string }
  }>
}

interface EdgeFloatingOverlayProps {
  pillState: EdgePillState
  setPillState: React.Dispatch<React.SetStateAction<EdgePillState>>
  speechLocale: 'te-IN' | 'en-IN'
  onToggleSpeechLocale: () => void
  onSubmitTranscript: (transcript: string) => Promise<MentorExchange>
  latestExchange: MentorExchange | null
  isSpeakingTts: boolean
  onStopTts: () => void
  onNavigateTab: (tab: MobileTabId) => void
  languageMode: LanguageMode
  theme: ThemeMode
  toggleInteractionMode?: 'click-toggle' | 'press-hold' | 'continuous'
  onPipelineStagePulse?: (stage: number | null) => void
}

const HOLD_DURATION_MS = 2500

function playSubtleActivationCue() {
  try {
    if (typeof window === 'undefined') return
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(520, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + 0.12)
    gain.gain.setValueAtTime(0.04, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.17)
  } catch {
    // Audio feedback optional
  }
}

export function EdgeFloatingOverlay({
  pillState,
  setPillState,
  speechLocale,
  onToggleSpeechLocale,
  onSubmitTranscript,
  latestExchange,
  isSpeakingTts,
  onStopTts,
  onNavigateTab,
  languageMode,
  theme,
  toggleInteractionMode = 'click-toggle',
  onPipelineStagePulse,
}: EdgeFloatingOverlayProps) {
  const [holdProgress, setHoldProgress] = useState(0)
  const [earlyReleaseHint, setEarlyReleaseHint] = useState(false)
  const [draftTranscript, setDraftTranscript] = useState('')
  const [micSupported, setMicSupported] = useState(false)
  const [micActive, setMicActive] = useState(false)
  const [micStatusNote, setMicStatusNote] = useState<string>('')
  const [isRouting, setIsRouting] = useState(false)
  const [showSpeakingCard, setShowSpeakingCard] = useState(false)

  const holdStartRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const hintTimeoutRef = useRef<number | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  const isDark = theme === 'dark'

  useEffect(() => {
    if (typeof window === 'undefined') return
    const SpeechCtor =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    setMicSupported(Boolean(SpeechCtor))
  }, [])

  const stopBrowserMic = useCallback(() => {
    try {
      recognitionRef.current?.stop()
    } catch {
      // Ignore stop race
    }
    setMicActive(false)
  }, [])

  const startBrowserMic = useCallback(() => {
    if (typeof window === 'undefined') return
    const SpeechCtor = (
      window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike
        webkitSpeechRecognition?: new () => SpeechRecognitionLike
      }
    ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionLike
        }
      ).webkitSpeechRecognition

    if (!SpeechCtor) {
      setMicStatusNote('Browser Web Speech unavailable — type or tap a preset below.')
      return
    }

    try {
      recognitionRef.current?.abort()
      const rec = new SpeechCtor()
      rec.lang = speechLocale
      rec.continuous = true
      rec.interimResults = true
      rec.onresult = (event: SpeechRecognitionEventLike) => {
        let combined = ''
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i][0].transcript
        }
        if (combined.trim()) {
          setDraftTranscript(combined.trim())
        }
      }
      rec.onerror = (ev) => {
        setMicActive(false)
        if (ev.error === 'not-allowed') {
          setMicStatusNote('Mic permission blocked — edit text or choose a preset below.')
        } else {
          setMicStatusNote('Live mic paused — verify or edit transcript below.')
        }
      }
      rec.onend = () => {
        setMicActive(false)
      }
      recognitionRef.current = rec
      rec.start()
      setMicActive(true)
      setMicStatusNote(
        speechLocale === 'te-IN'
          ? 'Listening live (తెలుగు / Tenglish)...'
          : 'Listening live (English / India)...',
      )
    } catch {
      setMicActive(false)
      setMicStatusNote('Edit transcript directly or tap a voice scenario chip.')
    }
  }, [speechLocale])

  const activateListeningSheet = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    holdStartRef.current = null
    setHoldProgress(1)
    setEarlyReleaseHint(false)
    try {
      navigator.vibrate?.(45)
    } catch {
      // Ignore unsupported vibrate
    }
    playSubtleActivationCue()
    setShowSpeakingCard(false)
    setPillState('listening')
    onPipelineStagePulse?.(2)
    startBrowserMic()
    window.setTimeout(() => {
      textareaRef.current?.focus()
    }, 120)
  }, [onPipelineStagePulse, setPillState, startBrowserMic])

  const beginHold = useCallback(() => {
    if (pillState === 'listening') return
    if (hintTimeoutRef.current) {
      window.clearTimeout(hintTimeoutRef.current)
    }
    setEarlyReleaseHint(false)
    setShowSpeakingCard(false)
    holdStartRef.current = performance.now()
    setPillState('holding')
    onPipelineStagePulse?.(1)

    const step = (now: number) => {
      if (holdStartRef.current === null) return
      const elapsed = now - holdStartRef.current
      const ratio = Math.min(1, elapsed / HOLD_DURATION_MS)
      setHoldProgress(ratio)
      if (ratio >= 1) {
        activateListeningSheet()
        return
      }
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
  }, [activateListeningSheet, onPipelineStagePulse, pillState, setPillState])

  const cancelOrFinishHold = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (holdStartRef.current !== null) {
      const elapsed = performance.now() - holdStartRef.current
      holdStartRef.current = null
      if (elapsed < HOLD_DURATION_MS) {
        setHoldProgress(0)
        setPillState(isSpeakingTts ? 'speaking' : 'idle')
        onPipelineStagePulse?.(null)
        setEarlyReleaseHint(true)
        hintTimeoutRef.current = window.setTimeout(() => {
          setEarlyReleaseHint(false)
        }, 2600)
      }
    }
  }, [isSpeakingTts, onPipelineStagePulse, setPillState])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (hintTimeoutRef.current) window.clearTimeout(hintTimeoutRef.current)
      recognitionRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    if (isSpeakingTts && pillState !== 'listening' && pillState !== 'holding') {
      setPillState('speaking')
    } else if (!isSpeakingTts && pillState === 'speaking' && !showSpeakingCard) {
      setPillState('idle')
    }
  }, [isSpeakingTts, pillState, setPillState, showSpeakingCard])

  const handleConfirmTranscript = async () => {
    const trimmed = draftTranscript.trim()
    if (!trimmed || isRouting) return
    stopBrowserMic()
    setIsRouting(true)
    onPipelineStagePulse?.(3)
    try {
      const ex = await onSubmitTranscript(trimmed)
      onPipelineStagePulse?.(5)
      setDraftTranscript('')
      setPillState('speaking')
      setShowSpeakingCard(true)
      if (ex.priorityShuffled) {
        // Keep speaking summary visible over current screen
      }
      window.setTimeout(() => {
        onPipelineStagePulse?.(null)
      }, 2200)
    } finally {
      setIsRouting(false)
    }
  }

  const handleCloseListening = () => {
    stopBrowserMic()
    setHoldProgress(0)
    setPillState('idle')
    onPipelineStagePulse?.(null)
  }

  const circumference = 2 * Math.PI * 18
  const strokeDashoffset = circumference * (1 - holdProgress)
  const secondsHeld = (holdProgress * 2.5).toFixed(1)

  return (
    <>
      {/* Persistent Right-Edge AVI Floating Pill (SYSTEM_ALERT_WINDOW Simulation) */}
      <div className="pointer-events-none absolute inset-y-0 right-0 z-40 flex items-center">
        <div className="pointer-events-auto relative flex items-center">
          {/* Early-release mistouch guard toast */}
          <AnimatePresence>
            {earlyReleaseHint && pillState !== 'listening' && (
              <motion.div
                initial={{ opacity: 0, x: 14, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 10, scale: 0.95 }}
                className={`mr-2 max-w-[215px] rounded-xl border px-3 py-2 text-xs shadow-lg backdrop-blur-md ${
                  isDark
                    ? 'border-blue-500/40 bg-slate-900/95 text-slate-100'
                    : 'border-blue-300 bg-white/95 text-slate-800'
                }`}
              >
                <div className="font-semibold text-blue-500">AVI Mistouch Guard</div>
                <div className="telugu-safe mt-0.5 text-[11px] opacity-90">
                  {languageMode === 'en'
                    ? 'Hold continuously for 2.5s (or hold Space) to activate AVI.'
                    : 'AVIని ఆన్ చేయడానికి 2.5 సెకన్లు నొక్కి పట్టండి.'}
                </div>
                <button
                  type="button"
                  onClick={activateListeningSheet}
                  className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-blue-500"
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  Instant Open (A11y)
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Hold Timer Callout */}
          <AnimatePresence>
            {pillState === 'holding' && (
              <motion.div
                initial={{ opacity: 0, x: 12, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="mr-2.5 flex items-center gap-2.5 rounded-2xl border border-teal-400/50 bg-slate-950/95 px-3 py-2 text-white shadow-xl backdrop-blur-md"
              >
                <svg className="h-10 w-10 -rotate-90" viewBox="0 0 44 44">
                  <circle
                    cx="22"
                    cy="22"
                    r="18"
                    fill="none"
                    stroke="rgba(148,163,184,0.25)"
                    strokeWidth="3.5"
                  />
                  <circle
                    cx="22"
                    cy="22"
                    r="18"
                    fill="none"
                    stroke="#14B8A6"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div>
                  <div className="font-mono text-xs font-semibold text-teal-300">
                    {secondsHeld}s / 2.5s
                  </div>
                  <div className="telugu-safe text-[11px] text-slate-300">
                    {languageMode === 'en' ? 'Keep holding AVI...' : 'అలాగే నొక్కి పట్టండి...'}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* The 4-State AVI Floating Edge Pill */}
          <motion.button
            type="button"
            aria-label={
              toggleInteractionMode === 'click-toggle'
                ? 'Click to start or stop recording'
                : 'Hold 2.5 seconds or press Space to activate AVI'
            }
            title={
              toggleInteractionMode === 'click-toggle'
                ? 'AVI Voice Edge Toggle — Click to Record / Stop'
                : 'AVI Voice Edge Toggle — Hold 2.5s or hold Space'
            }
            onContextMenu={(e) => e.preventDefault()}
            onClick={() => {
              if (toggleInteractionMode === 'click-toggle') {
                if (pillState === 'listening') {
                  if (draftTranscript.trim()) {
                    void handleConfirmTranscript()
                  } else {
                    stopBrowserMic()
                    setPillState(isSpeakingTts ? 'speaking' : 'idle')
                  }
                } else {
                  activateListeningSheet()
                }
              }
            }}
            onPointerDown={(e) => {
              if (toggleInteractionMode === 'press-hold') {
                e.preventDefault()
                beginHold()
              }
            }}
            onPointerUp={() => {
              if (toggleInteractionMode === 'press-hold') cancelOrFinishHold()
            }}
            onPointerLeave={() => {
              if (toggleInteractionMode === 'press-hold') cancelOrFinishHold()
            }}
            onPointerCancel={() => {
              if (toggleInteractionMode === 'press-hold') cancelOrFinishHold()
            }}
            onKeyDown={(e) => {
              if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                e.preventDefault()
                if (toggleInteractionMode === 'click-toggle') {
                  if (pillState === 'listening') {
                    void handleConfirmTranscript()
                  } else {
                    activateListeningSheet()
                  }
                } else {
                  beginHold()
                }
              }
            }}
            onKeyUp={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault()
                if (toggleInteractionMode === 'press-hold') cancelOrFinishHold()
              }
            }}
            onBlur={() => {
              if (toggleInteractionMode === 'press-hold') cancelOrFinishHold()
            }}
            animate={{
              scale: pillState === 'holding' ? 1.08 : pillState === 'listening' ? 1.05 : 1,
              x: pillState === 'idle' ? 2 : 0,
            }}
            transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            className={`no-touch-callout group relative flex h-24 w-9 flex-col items-center justify-center gap-1.5 rounded-l-2xl border-y border-l shadow-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              pillState === 'listening'
                ? 'border-emerald-400 bg-emerald-600 text-white shadow-emerald-500/30'
                : pillState === 'holding'
                  ? 'border-blue-400 bg-gradient-to-b from-blue-600 to-indigo-600 text-white shadow-blue-500/40'
                  : pillState === 'speaking'
                    ? 'border-blue-500 bg-blue-600 text-white shadow-blue-500/30'
                    : isDark
                      ? 'border-slate-700/90 bg-slate-900/80 text-slate-200 hover:bg-slate-800/95'
                      : 'border-blue-400 bg-gradient-to-b from-blue-600 to-indigo-700 text-white shadow-md shadow-blue-500/25 hover:from-blue-500 hover:to-indigo-600'
            }`}
          >
            <span className="font-mono text-[9px] font-bold tracking-wider uppercase opacity-90">
              AVI
            </span>
            {pillState === 'listening' ? (
              <div className="flex items-end gap-0.5 h-4">
                {[0, 1, 2].map((bar) => (
                  <motion.span
                    key={bar}
                    animate={{ height: ['5px', '15px', '7px'] }}
                    transition={{
                      duration: 0.55,
                      repeat: Infinity,
                      delay: bar * 0.14,
                    }}
                    className="w-1 rounded-full bg-white"
                  />
                ))}
              </div>
            ) : pillState === 'speaking' ? (
              <Volume2 className="h-4 w-4 animate-pulse" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
            <span className="h-5 w-1 rounded-full bg-current opacity-40" />
          </motion.button>
        </div>
      </div>

      {/* Editable Bottom Live Transcript Verification Sheet (Handy / Whisper.cpp UX) */}
      <AnimatePresence>
        {pillState === 'listening' && (
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            className={`absolute inset-x-2.5 bottom-16 z-50 rounded-2xl border p-3.5 shadow-2xl backdrop-blur-xl ${
              isDark
                ? 'border-teal-500/40 bg-slate-950/95 text-slate-100'
                : 'border-slate-300 bg-white/98 text-slate-900'
            }`}
          >
            {/* Header row: Live Waveform + Locale Switch + Close */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-teal-500" />
                </span>
                <span className="font-mono text-[11px] font-semibold text-teal-500">
                  AVI LIVE TRANSCRIPT
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onToggleSpeechLocale()
                    if (micActive) {
                      window.setTimeout(startBrowserMic, 80)
                    }
                  }}
                  className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                    isDark
                      ? 'border-slate-700 bg-slate-900 text-slate-300'
                      : 'border-slate-200 bg-slate-100 text-slate-700'
                  }`}
                >
                  {speechLocale === 'te-IN' ? 'తెలుగు te-IN' : 'English en-IN'}
                </button>
              </div>

              <div className="flex items-center gap-1">
                {micSupported && (
                  <button
                    type="button"
                    onClick={micActive ? stopBrowserMic : startBrowserMic}
                    className={`rounded-lg p-1.5 text-xs ${
                      micActive
                        ? 'bg-teal-500/20 text-teal-400'
                        : isDark
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                    title={micActive ? 'Pause Mic' : 'Resume Mic'}
                  >
                    {micActive ? <AudioLines className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCloseListening}
                  aria-label="Cancel voice capture"
                  className={`rounded-lg p-1.5 ${
                    isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
                  }`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Status micro-caption */}
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Edit3 className="h-3 w-3 text-blue-400" />
                {micStatusNote || 'Verify or edit words below before confirming:'}
              </span>
            </div>

            {/* Editable Transcript Textarea (prevents STT error lock-in) */}
            <textarea
              ref={textareaRef}
              rows={2}
              value={draftTranscript}
              onChange={(e) => setDraftTranscript(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault()
                  void handleConfirmTranscript()
                }
              }}
              placeholder="మాట్లాడండి లేదా ఇక్కడ ఎడిట్ చేయండి... (ఉదా: నేను ఈరోజు డీప్ వాయిస్ నేర్చుకోవాలనుకుంటున్నాను)"
              className={`telugu-safe mt-2 w-full resize-none rounded-xl border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none ${
                isDark
                  ? 'border-slate-700 bg-slate-900/90 text-white placeholder:text-slate-500'
                  : 'border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400'
              }`}
            />

            {/* Quick One-Tap Scenario Chips for Instant Testing */}
            <div className="mt-2">
              <div className="text-[10px] font-medium tracking-wide text-slate-400 uppercase">
                Tap to load sample Telugu command (editable):
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {QUICK_VOICE_SCENARIOS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDraftTranscript(item.utterance)}
                    className={`telugu-safe rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                      isDark
                        ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-blue-500/60 hover:bg-slate-800'
                        : 'border-slate-200 bg-slate-100 text-slate-800 hover:border-blue-400 hover:bg-blue-50'
                    }`}
                  >
                    {languageMode === 'en' ? item.labelEn : item.labelTe}
                  </button>
                ))}
              </div>
            </div>

            {/* Confirm & Route CTA */}
            <div className="mt-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCloseListening}
                className={`rounded-xl px-3 py-2 text-xs font-medium ${
                  isDark
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!draftTranscript.trim() || isRouting}
                onClick={() => void handleConfirmTranscript()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Check className="h-3.5 w-3.5" />
                {isRouting ? 'AVI Routing (~1.5s)...' : 'Confirm & Route to AVI'}
                <CornerDownLeft className="h-3 w-3 opacity-75" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Post-Command 2-Way AVI Feedback Toast */}
      <AnimatePresence>
        {showSpeakingCard && latestExchange && pillState !== 'listening' && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            className={`absolute inset-x-2.5 bottom-16 z-40 rounded-2xl border p-3 shadow-2xl backdrop-blur-xl ${
              isDark
                ? 'border-blue-500/40 bg-slate-950/95 text-slate-100'
                : 'border-blue-200 bg-white/98 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white">
                  <Volume2 className="h-3.5 w-3.5" />
                </span>
                <span className="font-mono text-[11px] font-bold text-blue-500">
                  AVI 2×2 RESPONSE · {latestExchange.latencyMs.total}ms
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onStopTts()
                  setShowSpeakingCard(false)
                  setPillState('idle')
                }}
                className="rounded-md p-1 text-slate-400 hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="telugu-safe mt-1.5 text-xs font-medium">{latestExchange.quadrants.action}</p>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowSpeakingCard(false)
                    onNavigateTab('today')
                  }}
                  className="rounded-lg bg-blue-600/15 px-2.5 py-1 text-[11px] font-semibold text-blue-500 hover:bg-blue-600/25"
                >
                  View Priority List
                </button>
                {latestExchange.routedIntents.includes('FOCUS') && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowSpeakingCard(false)
                      onNavigateTab('focus')
                    }}
                    className="rounded-lg bg-teal-600/15 px-2.5 py-1 text-[11px] font-semibold text-teal-500 hover:bg-teal-600/25"
                  >
                    Open 25m Focus
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowSpeakingCard(false)
                    onNavigateTab('mentor')
                  }}
                  className="rounded-lg bg-slate-500/15 px-2.5 py-1 text-[11px] font-semibold text-slate-400 hover:bg-slate-500/25"
                >
                  Full 2×2 Matrix
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
