import React from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Link2,
  Play,
  Shuffle,
  Sparkles,
} from 'lucide-react'
import type { AviTask, LanguageMode, ThemeMode } from '../../types/personalOs'

interface TodayPriorityTabProps {
  tasks: AviTask[]
  habitStreakDays: number
  lastShuffleNotice: string | null
  onToggleTaskComplete: (taskId: string) => void
  onStartFocusForTask: (taskId: string) => void
  onOpenVaultNote: (noteTitle: string) => void
  onTriggerQuickVoice: (utterance: string) => void
  languageMode: LanguageMode
  theme: ThemeMode
}

export function TodayPriorityTab({
  tasks,
  habitStreakDays,
  lastShuffleNotice,
  onToggleTaskComplete,
  onStartFocusForTask,
  onOpenVaultNote,
  onTriggerQuickVoice,
  languageMode,
  theme,
}: TodayPriorityTabProps) {
  const isDark = theme === 'dark'

  const getPriorityBadge = (rank: number, score: number) => {
    if (rank === 1 && score >= 85) {
      return {
        label: 'P1 · LOCKED',
        cls: 'border-blue-500/40 bg-blue-600 text-white',
      }
    }
    if (rank <= 2 || score >= 75) {
      return {
        label: `P${rank} · HIGH`,
        cls: isDark
          ? 'border-teal-500/40 bg-teal-500/15 text-teal-300'
          : 'border-teal-600/30 bg-teal-50 text-teal-800',
      }
    }
    return {
      label: `P${rank} · FLEX`,
      cls: isDark
        ? 'border-slate-700 bg-slate-800 text-slate-300'
        : 'border-slate-200 bg-slate-100 text-slate-700',
    }
  }

  return (
    <div className="space-y-3.5 pb-6">
      {/* Header Summary Card in Frosted Glass */}
      <div
        className={`rounded-3xl border p-4 shadow-lg shadow-blue-500/5 backdrop-blur-xl ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-white/90 bg-white/85'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-hand text-2xl font-bold tracking-wide text-blue-600">
              daily priorities &amp; time anchors
            </div>
            <div className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase -mt-0.5">
              NOTION-STYLE COMPOSABLE BOARD · 0-100 AUTO-SHUFFLE
            </div>
            <h2 className="telugu-safe mt-1 text-sm font-bold text-slate-800 dark:text-slate-100">
              {languageMode === 'te'
                ? 'ఈరోజు ప్రయారిటీ ప్లాన్'
                : languageMode === 'en'
                  ? 'Today Priority Timeline'
                  : 'Today Priority · ఈరోజు ప్లాన్'}
            </h2>
          </div>
          <div
            className={`inline-flex items-center gap-1 rounded-2xl border px-2.5 py-1 text-xs font-semibold shadow-2xs ${
              isDark
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            <span className="font-bold">{habitStreakDays}d streak</span>
          </div>
        </div>

        {/* Quick Demo Trigger Strip inside Mobile App */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() =>
              onTriggerQuickVoice('AVI, నేను ఈరోజు డీప్ వాయిస్ నేర్చుకోవాలనుకుంటున్నాను')
            }
            className={`telugu-safe inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
              isDark
                ? 'border-teal-500/35 bg-teal-500/10 text-teal-300 hover:bg-teal-500/20'
                : 'border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100'
            }`}
          >
            <Sparkles className="h-3 w-3 shrink-0" />
            <span>+ డీప్ వాయిస్ (81 pts)</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onTriggerQuickVoice('నేను రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలి')
            }
            className={`telugu-safe inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
              isDark
                ? 'border-blue-500/40 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25'
                : 'border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100'
            }`}
          >
            <Shuffle className="h-3 w-3 shrink-0" />
            <span>+ మార్నింగ్ కాలేజ్ (#1 · 94 pts)</span>
          </button>
        </div>
      </div>

      {/* Dynamic Auto-Shuffle Notification Pill */}
      <AnimatePresence mode="popLayout">
        {lastShuffleNotice && (
          <motion.div
            key={lastShuffleNotice}
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs ${
              isDark
                ? 'border-blue-500/40 bg-blue-950/60 text-blue-200'
                : 'border-blue-300 bg-blue-50 text-blue-900'
            }`}
          >
            <Shuffle className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
            <span className="telugu-safe leading-relaxed font-medium">{lastShuffleNotice}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spring-Animated Priority Task Cards */}
      <LayoutGroup>
        <div className="space-y-2.5">
          {tasks.map((task) => {
            const badge = getPriorityBadge(task.currentRank, task.computedScore)
            const displayTitle =
              languageMode === 'en'
                ? task.title
                : languageMode === 'te'
                  ? task.titleTe
                  : task.titleTe || task.title
            const displayTime =
              languageMode === 'te' ? task.timeAnchorLabelTe : task.timeAnchorLabel

            return (
              <motion.div
                layout
                key={task.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  layout: { type: 'spring', stiffness: 360, damping: 28 },
                  opacity: { duration: 0.2 },
                }}
                className={`relative rounded-2xl border p-3 transition-colors ${
                  task.completed
                    ? isDark
                      ? 'border-slate-800/70 bg-slate-900/35 opacity-60'
                      : 'border-slate-200 bg-slate-50/70 opacity-65'
                    : task.currentRank === 1 && task.computedScore >= 85
                      ? isDark
                        ? 'border-blue-500/50 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/50 shadow-lg shadow-blue-950/30'
                        : 'border-blue-400 bg-blue-50/40 shadow-sm'
                      : isDark
                        ? 'border-slate-800 bg-slate-900/80'
                        : 'border-slate-200 bg-white'
                }`}
              >
                {/* Top row: Priority badge + Score + Rank-Up indicator */}
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        isDark ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-800'
                      }`}
                      title="Score = Time*0.4 + Urgency*0.3 + Goal*0.2 + Streak*0.1"
                    >
                      Score {task.computedScore}/100
                    </span>
                    {(task.rankDelta > 0 || (task.currentRank === 1 && task.previousRank === null)) &&
                      !task.completed && (
                        <motion.span
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-400"
                        >
                          <ArrowUpRight className="h-3 w-3" />
                          {task.rankDelta > 0 ? `+${task.rankDelta} SHUFFLED` : 'NEW #1'}
                        </motion.span>
                      )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartFocusForTask(task.id)}
                    aria-label={`Start focus timer for ${displayTitle}`}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                      isDark
                        ? 'bg-teal-500/15 text-teal-300 hover:bg-teal-500/25'
                        : 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                    }`}
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>{task.durationMinutes}m</span>
                  </button>
                </div>

                {/* Task Title + Check Toggle */}
                <div className="mt-2 flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleTaskComplete(task.id)}
                    aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                    className="mt-1 shrink-0 text-blue-500 hover:scale-105"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                    ) : (
                      <Circle className="h-4.5 w-4.5 opacity-70" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`telugu-safe text-sm font-semibold break-words ${
                        task.completed ? 'line-through' : ''
                      }`}
                    >
                      {displayTitle}
                    </div>
                    {languageMode === 'bilingual' && task.title !== task.titleTe && (
                      <div className="mt-0.5 text-[11px] text-slate-400 break-words">
                        {task.title}
                      </div>
                    )}
                  </div>
                </div>

                {/* Time Anchor & Obsidian Backlink Chip + 4-Part Mini Breakdown */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-500/15 pt-2 text-[11px]">
                  <span className="telugu-safe inline-flex items-center gap-1 text-slate-400">
                    <Clock className="h-3 w-3 text-blue-400 shrink-0" />
                    {displayTime}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenVaultNote(task.linkedNoteTitle)}
                    className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] transition ${
                      isDark
                        ? 'bg-slate-800 text-teal-300 hover:bg-slate-700'
                        : 'bg-slate-100 text-teal-700 hover:bg-slate-200'
                    }`}
                  >
                    <Link2 className="h-2.5 w-2.5" />
                    [[{task.linkedNoteTitle}]]
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      </LayoutGroup>
    </div>
  )
}
