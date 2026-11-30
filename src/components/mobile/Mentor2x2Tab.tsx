import React, { useState } from 'react'
import { motion } from 'motion/react'
import {
  Compass,
  History,
  Link2,
  MessageSquareText,
  Send,
  Square,
  Volume2,
  Zap,
} from 'lucide-react'
import type { LanguageMode, MentorExchange, ThemeMode } from '../../types/personalOs'

interface Mentor2x2TabProps {
  exchanges: MentorExchange[]
  isSpeakingTts: boolean
  onSpeakText: (text: string) => void
  onStopTts: () => void
  onSendPrompt: (text: string) => Promise<MentorExchange>
  onOpenVaultCitation: (noteTitle: string) => void
  languageMode: LanguageMode
  theme: ThemeMode
}

export function Mentor2x2Tab({
  exchanges,
  isSpeakingTts,
  onSpeakText,
  onStopTts,
  onSendPrompt,
  onOpenVaultCitation,
  languageMode,
  theme,
}: Mentor2x2TabProps) {
  const isDark = theme === 'dark'
  const [followUpText, setFollowUpText] = useState('')
  const [sending, setSending] = useState(false)

  const latest = exchanges[0] ?? null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!followUpText.trim() || sending) return
    setSending(true)
    try {
      const text = followUpText.trim()
      setFollowUpText('')
      await onSendPrompt(text)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-3.5 pb-6">
      {/* Harmonic Dual Voice Orb (User vs AVI Companion) */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-3.5 ${
          isDark
            ? 'border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950/50'
            : 'border-slate-200 bg-gradient-to-br from-slate-50 via-white to-blue-50/70'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] font-semibold tracking-wider text-blue-500 uppercase">
              2-WAY AVI PERSONAL COMPANION
            </div>
            <div className="telugu-safe text-xs text-slate-400">
              {languageMode === 'en'
                ? 'Continuous RAG Memory · Speaks & Reflects in 2×2 Matrix'
                : 'పాత నోట్స్ గుర్తుపెట్టుకుని మనిషిలా 2×2 సలహా ఇచ్చే AVI'}
            </div>
          </div>

          {latest && (
            <button
              type="button"
              onClick={() =>
                isSpeakingTts ? onStopTts() : onSpeakText(latest.spokenSummary)
              }
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                isSpeakingTts
                  ? 'bg-rose-500/20 text-rose-400'
                  : 'bg-blue-600 text-white shadow-sm hover:bg-blue-500'
              }`}
            >
              {isSpeakingTts ? (
                <>
                  <Square className="h-3 w-3 fill-current" />
                  Stop
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  Speak
                </>
              )}
            </button>
          )}
        </div>

        {/* Dual Orb Motion Visualization */}
        <div className="mt-3 flex items-center justify-center gap-7 py-2">
          {/* User Orb */}
          <div className="flex flex-col items-center gap-1">
            <div className="relative flex h-12 w-12 items-center justify-center">
              <motion.span
                animate={{ scale: [1, 1.16, 1], opacity: [0.35, 0.15, 0.35] }}
                transition={{ duration: 2.6, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-blue-500"
              />
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 font-mono text-[10px] font-bold text-white shadow-md">
                YOU
              </span>
            </div>
            <span className="font-mono text-[10px] text-slate-400">Voice Input</span>
          </div>

          {/* Bidirectional Bridge */}
          <div className="flex items-center gap-1">
            {[0, 1, 2, 3].map((dot) => (
              <motion.span
                key={dot}
                animate={{
                  opacity: isSpeakingTts ? [0.25, 1, 0.25] : 0.45,
                  scale: isSpeakingTts ? [0.85, 1.3, 0.85] : 1,
                }}
                transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.15 }}
                className="h-1.5 w-1.5 rounded-full bg-teal-400"
              />
            ))}
          </div>

          {/* AVI Orb */}
          <div className="flex flex-col items-center gap-1">
            <div className="relative flex h-12 w-12 items-center justify-center">
              <motion.span
                animate={{
                  scale: isSpeakingTts ? [1, 1.45, 1] : [1, 1.18, 1],
                  opacity: isSpeakingTts ? [0.55, 0.1, 0.55] : [0.3, 0.12, 0.3],
                }}
                transition={{ duration: isSpeakingTts ? 1.1 : 2.8, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-teal-400"
              />
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-blue-600 font-mono text-[10px] font-extrabold text-white shadow-md">
                AVI
              </span>
            </div>
            <span className="font-mono text-[10px] text-teal-400">
              {isSpeakingTts ? 'Speaking...' : 'RAG Ready'}
            </span>
          </div>
        </div>
      </div>

      {/* Latest 2×2 Structured AVI Communication Card */}
      {latest && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1 px-0.5 text-[11px]">
            <span className="font-mono font-semibold text-slate-400">
              [{latest.timestamp}] {latest.engineUsed}
            </span>
            <span className="font-mono text-[10px] text-teal-500">
              {latest.latencyMs.total}ms
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {/* 01 INPUT */}
            <div
              className={`rounded-xl border p-3 ${
                isDark ? 'border-slate-800 bg-slate-900/85' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-blue-500">
                <MessageSquareText className="h-3.5 w-3.5" />
                01 · INPUT (నువ్వు చెప్పింది)
              </div>
              <p className="telugu-safe mt-1 text-xs font-medium">{latest.quadrants.input}</p>
            </div>

            {/* 02 CONTEXT */}
            <div
              className={`rounded-xl border p-3 ${
                isDark ? 'border-slate-800 bg-slate-900/85' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-teal-500">
                <History className="h-3.5 w-3.5" />
                02 · CONTEXT (నువ్వు చేస్తున్నది · RAG)
              </div>
              <p className="telugu-safe mt-1 text-xs font-medium">{latest.quadrants.context}</p>
            </div>

            {/* 03 ACTION */}
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? 'border-blue-500/40 bg-blue-950/35'
                  : 'border-blue-200 bg-blue-50/70'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-blue-500">
                <Zap className="h-3.5 w-3.5" />
                03 · ACTION (ఇలా చేస్తే బాగుంటుంది)
              </div>
              <p className="telugu-safe mt-1 text-xs font-semibold">{latest.quadrants.action}</p>
            </div>

            {/* 04 VISION */}
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? 'border-teal-500/35 bg-teal-950/30'
                  : 'border-teal-200 bg-teal-50/70'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-teal-500">
                <Compass className="h-3.5 w-3.5" />
                04 · VISION (నువ్వు చేయాలనుకుంటున్నది)
              </div>
              <p className="telugu-safe mt-1 text-xs font-medium">{latest.quadrants.vision}</p>
            </div>
          </div>

          {/* Clickable Memory Citation Chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="font-mono text-[10px] text-slate-400">MEMORY SOURCES:</span>
            {latest.citations.map((noteTitle) => (
              <button
                key={noteTitle}
                type="button"
                onClick={() => onOpenVaultCitation(noteTitle)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-mono text-[10px] font-semibold transition ${
                  isDark
                    ? 'border-teal-500/35 bg-teal-500/10 text-teal-300 hover:bg-teal-500/20'
                    : 'border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100'
                }`}
              >
                <Link2 className="h-2.5 w-2.5" />
                [[{noteTitle}]]
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Follow-up Chat / Mentor Input */}
      <form onSubmit={(e) => void handleSubmit(e)} className="flex items-center gap-2 pt-1">
        <input
          type="text"
          value={followUpText}
          onChange={(e) => setFollowUpText(e.target.value)}
          placeholder="Ask AVI anything in తెలుగు / English..."
          className={`telugu-safe flex-1 rounded-xl border px-3 py-2 text-xs focus:border-blue-500 focus:outline-none ${
            isDark
              ? 'border-slate-700 bg-slate-900 text-white placeholder:text-slate-500'
              : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
          }`}
        />
        <button
          type="submit"
          disabled={!followUpText.trim() || sending}
          aria-label="Send message to AVI"
          className="inline-flex items-center justify-center rounded-xl bg-blue-600 p-2.5 text-white shadow-sm hover:bg-blue-500 disabled:opacity-45"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  )
}
