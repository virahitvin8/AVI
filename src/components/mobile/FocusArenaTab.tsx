import React, { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import {
  CheckCircle2,
  FastForward,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sprout,
} from 'lucide-react'
import { fetchDailyWisdom, type DailyWisdomQuote } from '../../services/publicApisService'
import type {
  AviTask,
  FocusSessionRecord,
  LanguageMode,
  ThemeMode,
  TreeGrowthStage,
} from '../../types/personalOs'

interface FocusArenaTabProps {
  tasks: AviTask[]
  activeFocusTaskId: string | null
  onSelectFocusTask: (taskId: string) => void
  focusSessions: FocusSessionRecord[]
  distractionShieldDefault: boolean
  onCompleteFocusSession: (
    taskId: string | null,
    durationMinutes: number,
    shieldUsed: boolean,
  ) => void
  languageMode: LanguageMode
  theme: ThemeMode
}

const PRESET_MINUTES = [15, 25, 45]

export function FocusArenaTab({
  tasks,
  activeFocusTaskId,
  onSelectFocusTask,
  focusSessions,
  distractionShieldDefault,
  onCompleteFocusSession,
  languageMode,
  theme,
}: FocusArenaTabProps) {
  const isDark = theme === 'dark'
  const activeTask =
    tasks.find((t) => t.id === activeFocusTaskId) ??
    tasks.find((t) => !t.completed) ??
    tasks[0] ??
    null

  const [selectedMinutes, setSelectedMinutes] = useState<number>(
    activeTask?.durationMinutes && PRESET_MINUTES.includes(activeTask.durationMinutes)
      ? activeTask.durationMinutes
      : 25,
  )
  const [secondsLeft, setSecondsLeft] = useState<number>(selectedMinutes * 60)
  const [running, setRunning] = useState(false)
  const [shieldOn, setShieldOn] = useState(distractionShieldDefault)
  const [justLoggedBanner, setJustLoggedBanner] = useState<string | null>(null)
  const [wisdom, setWisdom] = useState<DailyWisdomQuote | null>(null)
  const [loadingWisdom, setLoadingWisdom] = useState(false)

  const refreshWisdom = () => {
    setLoadingWisdom(true)
    fetchDailyWisdom()
      .then(setWisdom)
      .finally(() => setLoadingWisdom(false))
  }

  useEffect(() => {
    refreshWisdom()
  }, [])

  useEffect(() => {
    setSecondsLeft(selectedMinutes * 60)
    setRunning(false)
  }, [selectedMinutes, activeFocusTaskId])

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id)
          setRunning(false)
          onCompleteFocusSession(activeTask?.id ?? null, selectedMinutes, shieldOn)
          setJustLoggedBanner(
            `Logged ${selectedMinutes}m Focus to [[2026-11-12 Daily Plan]] & +1 Streak!`,
          )
          return selectedMinutes * 60
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [activeTask?.id, onCompleteFocusSession, running, selectedMinutes, shieldOn])

  const totalSeconds = selectedMinutes * 60
  const progress = Math.max(0, Math.min(1, 1 - secondsLeft / totalSeconds))

  const stage: TreeGrowthStage =
    progress >= 0.85
      ? 'canopy'
      : progress >= 0.45
        ? 'sapling'
        : progress >= 0.15
          ? 'sprout'
          : 'seed'

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const radius = 84
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - progress)

  const handleFastComplete = () => {
    setRunning(false)
    onCompleteFocusSession(activeTask?.id ?? null, selectedMinutes, shieldOn)
    setSecondsLeft(selectedMinutes * 60)
    setJustLoggedBanner(
      `Synced ${selectedMinutes}m Forest session -> Obsidian .md Vault & Streak +1!`,
    )
  }

  return (
    <div className="space-y-3.5 pb-6">
      {/* Header & Task Selector in Frosted Glass */}
      <div
        className={`rounded-3xl border p-4 shadow-lg shadow-emerald-500/5 backdrop-blur-xl ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-white/90 bg-white/85'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="font-hand text-2xl font-bold tracking-wide text-emerald-600">
              botanical deep focus arena
            </div>
            <span className="font-mono text-[10px] font-semibold tracking-wider text-teal-600 uppercase -mt-0.5 block">
              FOREST-STYLE BOTANICAL SPRINT
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShieldOn((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[10px] font-bold shadow-2xs ${
              shieldOn
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 text-slate-500 bg-slate-50'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            {shieldOn ? 'DND Shield ON' : 'DND Off'}
          </button>
        </div>

        <label className="mt-2 block text-[11px] text-slate-400">
          {languageMode === 'te' ? 'ఫోకస్ చేసే టాస్క్:' : 'Linked Priority Task:'}
        </label>
        <select
          value={activeTask?.id ?? ''}
          onChange={(e) => onSelectFocusTask(e.target.value)}
          className={`telugu-safe mt-1 w-full rounded-xl border px-2.5 py-1.5 text-xs font-semibold focus:border-teal-500 focus:outline-none ${
            isDark
              ? 'border-slate-700 bg-slate-950 text-slate-100'
              : 'border-slate-300 bg-white text-slate-900'
          }`}
        >
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>
              #{t.currentRank} ({t.computedScore}) — {t.titleTe || t.title}
            </option>
          ))}
        </select>
      </div>

      {/* Botanical Circular Timer Ring (Open-Source Motion SVG) */}
      <div
        className={`flex flex-col items-center rounded-2xl border p-4 ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-white'
        }`}
      >
        {/* Duration pills */}
        <div className="flex items-center gap-1.5">
          {PRESET_MINUTES.map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => setSelectedMinutes(mins)}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition ${
                selectedMinutes === mins
                  ? 'bg-teal-600 text-white shadow-sm'
                  : isDark
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {mins}m
            </button>
          ))}
        </div>

        {/* Circular SVG Ring + Growing Botanical Tree */}
        <div className="relative my-3 flex h-52 w-52 items-center justify-center">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke={isDark ? 'rgba(30,41,59,0.9)' : 'rgba(226,232,240,1)'}
              strokeWidth="10"
            />
            <motion.circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#0D9488"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.4 }}
            />
          </svg>

          {/* Center Botanical Growth Stage + Countdown */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <svg className="h-16 w-16" viewBox="0 0 80 80" aria-hidden="true">
              {/* Soil */}
              <ellipse cx="40" cy="68" rx="20" ry="4" fill="#0F766E" opacity="0.35" />
              {/* Stem */}
              <motion.path
                d="M40 67 L40 36"
                stroke="#14B8A6"
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={{ pathLength: 0.3 }}
                animate={{
                  pathLength:
                    stage === 'seed' ? 0.25 : stage === 'sprout' ? 0.55 : stage === 'sapling' ? 0.85 : 1,
                }}
              />
              {/* Left & Right Leaves */}
              <motion.circle
                cx="31"
                cy="44"
                r={stage === 'seed' ? 3 : 8}
                fill="#10B981"
                opacity={stage === 'seed' ? 0.45 : 0.9}
              />
              <motion.circle
                cx="49"
                cy="42"
                r={stage === 'seed' ? 3 : 8}
                fill="#0D9488"
                opacity={stage === 'seed' ? 0.45 : 0.9}
              />
              {(stage === 'sapling' || stage === 'canopy' || running) && (
                <motion.circle
                  initial={{ scale: 0.5 }}
                  animate={{ scale: running ? [0.95, 1.08, 0.95] : 1 }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                  cx="40"
                  cy="28"
                  r={stage === 'canopy' ? 14 : 11}
                  fill="#2DD4BF"
                  opacity="0.85"
                />
              )}
            </svg>

            <div className="font-mono text-2xl font-bold tracking-tight">
              {mm}:{ss}
            </div>
            <div className="font-mono text-[10px] tracking-wider text-teal-500 uppercase">
              STAGE · {stage}
            </div>
          </div>
        </div>

        {/* Primary Timer Controls + Fast-Forward Demo Button */}
        <div className="flex w-full items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-teal-600/20 hover:bg-teal-500"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Start Focus'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              setSecondsLeft(selectedMinutes * 60)
            }}
            aria-label="Reset focus timer"
            className={`rounded-xl border p-2 ${
              isDark
                ? 'border-slate-700 bg-slate-800 text-slate-300'
                : 'border-slate-200 bg-slate-100 text-slate-700'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleFastComplete}
            title="Simulate completing focus session to verify Markdown Vault sync & streak"
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-[11px] font-semibold ${
              isDark
                ? 'border-blue-500/40 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25'
                : 'border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100'
            }`}
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>Complete & Log</span>
          </button>
        </div>

        {justLoggedBanner && (
          <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] font-medium text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{justLoggedBanner}</span>
          </div>
        )}
      </div>

      {/* Live Daily Wisdom from public-apis/public-apis */}
      {wisdom && (
        <div
          className={`rounded-2xl border p-3 text-left transition-colors ${
            isDark
              ? 'border-cyan-500/25 bg-gradient-to-r from-cyan-950/40 via-slate-900/60 to-slate-900/80 text-slate-200'
              : 'border-cyan-200 bg-cyan-50/70 text-slate-800'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400 mb-1">
            <span className="flex items-center gap-1 font-bold">
              <Sparkles className="h-3 w-3 text-cyan-400" />
              FOCUS WISDOM · PUBLIC API
            </span>
            <button
              type="button"
              onClick={refreshWisdom}
              disabled={loadingWisdom}
              title="Fetch new wisdom quote from Advice Slip API"
              className="text-slate-400 hover:text-cyan-300 transition"
            >
              <RefreshCw className={`h-3 w-3 ${loadingWisdom ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <p className="text-xs italic leading-relaxed text-slate-200">&ldquo;{wisdom.quote}&rdquo;</p>
          <div className="mt-1 flex items-center justify-between text-[9.5px] text-slate-400 font-mono">
            <span>— {wisdom.author}</span>
            <span className="text-cyan-500/70">{wisdom.source}</span>
          </div>
        </div>
      )}

      {/* Recent Forest Sessions */}
      <div
        className={`rounded-2xl border p-3 ${
          isDark ? 'border-slate-800 bg-slate-900/70' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-slate-400 uppercase">
          <Sprout className="h-3.5 w-3.5 text-teal-500" />
          RECENT FOREST LOGS ({focusSessions.length})
        </div>
        <div className="mt-2 space-y-1.5">
          {focusSessions.slice(0, 3).map((s) => (
            <div
              key={s.id}
              className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs ${
                isDark ? 'bg-slate-950/70 text-slate-200' : 'bg-white text-slate-800'
              }`}
            >
              <span className="telugu-safe truncate pr-2 font-medium">{s.taskTitle}</span>
              <span className="shrink-0 font-mono text-[10px] text-teal-500">
                {s.durationMinutes}m · {s.treeStage}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
