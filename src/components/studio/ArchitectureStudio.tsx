import React, { useState } from 'react'
import { motion } from 'motion/react'
import {
  Activity,
  Calculator,
  Check,
  Code2,
  Component,
  Copy,
  Download,
  ExternalLink,
  GitMerge,
  Layers,
  Link2,
  Mic,
  Play,
  Sparkles,
  Volume2,
} from 'lucide-react'
import {
  AVI_ARCHITECTURE_LAYERS,
  AVI_MASTER_BUILDER_PROMPT,
  AVI_ROADMAP_PHASES,
  OPEN_SOURCE_REPO_STACK,
} from '../../data/seedData'
import { downloadUtf8File } from '../../engine/personalOsEngine'
import type {
  AviPersistedStateV1,
  EdgePillState,
  LanguageMode,
  StudioTabId,
  ThemeMode,
} from '../../types/personalOs'

interface ArchitectureStudioProps {
  state: AviPersistedStateV1
  studioTab: StudioTabId
  onSelectStudioTab: (tab: StudioTabId) => void
  activePipelineStage: number | null
  onRunSampleVoice: (utterance: string) => void
  languageMode: LanguageMode
  theme: ThemeMode
}

export function ArchitectureStudio({
  state,
  studioTab,
  onSelectStudioTab,
  activePipelineStage,
  onRunSampleVoice,
  languageMode,
  theme,
}: ArchitectureStudioProps) {
  const isDark = theme === 'dark'
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [demoFigmaPillState, setDemoFigmaPillState] = useState<EdgePillState>('holding')
  const [repoFilter, setRepoFilter] = useState<'all' | 'voice-ai-rag' | 'design-motion-ui'>('all')

  const latestExchange = state.mentorExchanges[0] ?? null

  const studioTabs: Array<{
    id: StudioTabId
    labelEn: string
    labelTe: string
    Icon: React.ComponentType<{ className?: string }>
  }> = [
    { id: 'pipeline', labelEn: '5-Layer & OSS Stack', labelTe: '5-లేయర్ & ఓపెన్-సోర్స్', Icon: Layers },
    { id: 'inspector', labelEn: '4-Part Score & JSON', labelTe: '4-స్కోర్ & JSON', Icon: Calculator },
    { id: 'figma', labelEn: 'AVI Figma Kit & Prompt', labelTe: 'ఫిగ్మా బ్లూప్రింట్', Icon: Component },
    { id: 'roadmap', labelEn: '6-Week Roadmap', labelTe: '6-వారాల రోడ్‌మ్యాప్', Icon: GitMerge },
  ]

  const filteredRepos = OPEN_SOURCE_REPO_STACK.filter((r) =>
    repoFilter === 'all' ? true : r.domain === repoFilter,
  )

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(AVI_MASTER_BUILDER_PROMPT)
      setCopiedPrompt(true)
      window.setTimeout(() => setCopiedPrompt(false), 2200)
    } catch {
      // Fallback download if clipboard blocked
      downloadUtf8File(
        'avi-master-builder-prompt.md',
        AVI_MASTER_BUILDER_PROMPT,
        'text/markdown;charset=utf-8',
      )
    }
  }

  const handleDownloadBlueprint = () => {
    const doc = `# AVI — Voice-First Personal OS Architecture & Figma Blueprint\n\n${AVI_MASTER_BUILDER_PROMPT}\n`
    downloadUtf8File('avi-architecture-blueprint.md', doc, 'text/markdown;charset=utf-8')
  }

  const latencyItems = latestExchange
    ? [
        { label: '1. Audio Capture & VAD', ms: latestExchange.latencyMs.vad, offline: true },
        { label: '2. whisper.cpp / sherpa STT', ms: latestExchange.latencyMs.stt, offline: true },
        { label: '3. sqlite-vec Memory RAG', ms: latestExchange.latencyMs.rag, offline: true },
        { label: '4. AVI 2×2 Intent Router', ms: latestExchange.latencyMs.llm, offline: false },
        { label: '5. Auto-Shuffle & TTS Voice', ms: latestExchange.latencyMs.tts, offline: true },
      ]
    : []

  return (
    <div
      className={`min-w-0 rounded-3xl border p-4 sm:p-5 transition-colors ${
        isDark
          ? 'border-slate-800 bg-slate-900/65 text-slate-100'
          : 'border-slate-200 bg-white text-slate-900 shadow-sm'
      }`}
    >
      {/* Studio Header + Sub-Navigation */}
      <div className="flex flex-col gap-3 border-b border-slate-500/15 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-blue-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                AVI ARCHITECTURE STUDIO
              </span>
              <span className="font-mono text-xs text-teal-500">
                ~{(latestExchange?.latencyMs.total ?? 1540) / 1000}s Voice-to-Action
              </span>
            </div>
            <h2 className="telugu-safe mt-1 text-lg font-extrabold tracking-tight sm:text-xl">
              {languageMode === 'te'
                ? 'వాయిస్-ఫస్ట్ పర్సనల్ OS ఆర్కిటెక్చర్ & ఫిగ్మా డిజైన్ స్పెక్'
                : 'AVI 5-Layer System Architecture, Priority Math & Figma Blueprint'}
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() =>
                onRunSampleVoice('AVI, నేను ఈరోజు డీప్ వాయిస్ నేర్చుకోవాలనుకుంటున్నాను')
              }
              className={`telugu-safe inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                isDark
                  ? 'border-teal-500/40 bg-teal-500/10 text-teal-300 hover:bg-teal-500/20'
                  : 'border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Test Deep Voice</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onRunSampleVoice('నేను రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలి')
              }
              className="telugu-safe inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-500"
            >
              <Activity className="h-3.5 w-3.5 shrink-0" />
              <span>Test College #1 Shuffle</span>
            </button>
          </div>
        </div>

        {/* Studio 4-Tab Bar */}
        <div className="flex flex-wrap gap-1.5">
          {studioTabs.map(({ id, labelEn, labelTe, Icon }) => {
            const active = studioTab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectStudioTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDark
                      ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="telugu-safe">{languageMode === 'te' ? labelTe : labelEn}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* TAB 1: 5-LAYER ARCHITECTURE, LATENCY CHART & OPEN-SOURCE STACK */}
      {studioTab === 'pipeline' && (
        <div className="mt-4 space-y-5">
          {/* 5-Layer Live Pipeline */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-bold tracking-wider text-slate-400 uppercase">
                5-LAYER MODULAR PERSONAL OS PIPELINE
              </h3>
              <span className="font-mono text-[11px] text-teal-500">
                Zero Server Cost · Local-First
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {AVI_ARCHITECTURE_LAYERS.map((layer) => {
                const isPulsing = activePipelineStage === layer.id
                return (
                  <motion.div
                    key={layer.id}
                    animate={{
                      scale: isPulsing ? 1.012 : 1,
                    }}
                    className={`rounded-2xl border p-3.5 transition-colors ${
                      isPulsing
                        ? 'border-teal-400 bg-teal-500/10 shadow-lg shadow-teal-500/10'
                        : isDark
                          ? 'border-slate-800 bg-slate-950/65'
                          : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-blue-600/15 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-500">
                          {layer.code}
                        </span>
                        <span className="telugu-safe text-sm font-bold">
                          {languageMode === 'te' ? layer.titleTe : layer.titleEn}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            layer.offline
                              ? 'bg-teal-500/15 text-teal-400'
                              : 'bg-blue-500/15 text-blue-400'
                          }`}
                        >
                          {layer.offline ? '100% OFFLINE' : 'FREE API / LOCAL'}
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-400">
                          ~{layer.latencyMs}ms
                        </span>
                      </div>
                    </div>

                    <p className="telugu-safe mt-1.5 text-xs text-slate-400">
                      {languageMode === 'te' ? layer.summaryTe : layer.summaryEn}
                    </p>

                    <div className="mt-2 font-mono text-[11px] text-teal-500">
                      Stack: {layer.techBadge}
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* End-to-End ~1.6s Latency Breakdown Bar Chart */}
          <div
            className={`rounded-2xl border p-4 ${
              isDark ? 'border-slate-800 bg-slate-950/70' : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-mono text-xs font-bold tracking-wider uppercase">
                VOICE-TO-ACTION LATENCY BREAKDOWN ({latestExchange?.latencyMs.total ?? 1540} ms)
              </h3>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1 text-teal-500">
                  <span className="h-2 w-2 rounded-full bg-teal-500" /> On-Device Offline
                </span>
                <span className="inline-flex items-center gap-1 text-blue-500">
                  <span className="h-2 w-2 rounded-full bg-blue-600" /> LLM Router
                </span>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {latencyItems.map((item) => {
                const widthPct = Math.min(100, Math.max(8, Math.round((item.ms / 700) * 100)))
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">{item.label}</span>
                      <span className="font-mono text-[11px] text-slate-400">{item.ms} ms</span>
                    </div>
                    <div
                      className={`h-2.5 w-full overflow-hidden rounded-full ${
                        isDark ? 'bg-slate-800' : 'bg-slate-200'
                      }`}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${widthPct}%` }}
                        transition={{ duration: 0.45 }}
                        className={`h-full rounded-full ${
                          item.offline ? 'bg-teal-500' : 'bg-blue-600'
                        }`}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Open-Source GitHub Repositories (Voice/AI/RAG + Motion/UI Design) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-mono text-xs font-bold tracking-wider text-slate-400 uppercase">
                OPEN-SOURCE GITHUB REPOSITORIES (AI + MOTION & DESIGN)
              </h3>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'all', label: 'All Repos (8)' },
                    { id: 'voice-ai-rag', label: 'Voice · AI · RAG' },
                    { id: 'design-motion-ui', label: 'Motion · UI · Design' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setRepoFilter(f.id)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold ${
                      repoFilter === f.id
                        ? 'bg-teal-600 text-white'
                        : isDark
                          ? 'bg-slate-800 text-slate-300'
                          : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-500/20">
              <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                <thead>
                  <tr
                    className={
                      isDark ? 'border-b border-slate-800 bg-slate-950/80' : 'border-b border-slate-200 bg-slate-100'
                    }
                  >
                    <th className="px-3 py-2.5 font-mono text-[11px] font-semibold">Layer</th>
                    <th className="px-3 py-2.5 font-mono text-[11px] font-semibold">GitHub Repo</th>
                    <th className="px-3 py-2.5 font-mono text-[11px] font-semibold">Role in AVI</th>
                    <th className="px-3 py-2.5 font-mono text-[11px] font-semibold">License</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRepos.map((repo) => (
                    <tr
                      key={repo.repoName}
                      className={
                        isDark ? 'border-b border-slate-800/70' : 'border-b border-slate-200/70'
                      }
                    >
                      <td className="telugu-safe px-3 py-2.5 font-semibold">
                        {languageMode === 'te' ? repo.layerTe : repo.layer}
                      </td>
                      <td className="px-3 py-2.5">
                        <a
                          href={repo.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-blue-500 hover:underline"
                        >
                          {repo.repoName}
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      </td>
                      <td className="telugu-safe px-3 py-2.5 text-slate-400">
                        {languageMode === 'te' ? repo.roleTe : repo.roleEn}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[10px] text-teal-500">
                        {repo.license}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TRANSPARENT 4-PART PRIORITY SUB-SCORE BREAKDOWN & LIVE JSON INSPECTOR */}
      {studioTab === 'inspector' && (
        <div className="mt-4 space-y-5">
          {/* Formula Explanation Banner */}
          <div
            className={`rounded-2xl border p-4 ${
              isDark ? 'border-blue-500/35 bg-blue-950/25' : 'border-blue-200 bg-blue-50/70'
            }`}
          >
            <div className="font-mono text-[11px] font-bold text-blue-500 uppercase">
              TRANSPARENT 4-PART DYNAMIC PRIORITY FORMULA
            </div>
            <div className="mt-1 overflow-x-auto font-mono text-xs font-semibold sm:text-sm">
              Score = round(TimeAnchor×0.40 + DeadlineUrgency×0.30 + GoalWeight×0.20 + HabitStreak×0.10)
            </div>
            <p className="telugu-safe mt-1.5 text-xs text-slate-400">
              టైమ్ మెన్షన్ చేయగానే (&ldquo;రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలి&rdquo;) TimeAnchor 98 మరియు DeadlineUrgency 95 అవ్వడంతో మొత్తం స్కోర్ <strong>94/100</strong>కి చేరి #1 ప్రయారిటీకి ఆటో-షఫుల్ అవుతుంది.
            </p>
          </div>

          {/* Live 4-Part Breakdown Cards for Every Active Task */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold tracking-wider text-slate-400 uppercase">
              LIVE TASK SUB-SCORE INSPECTOR ({state.tasks.length} TASKS)
            </h3>

            {state.tasks.map((task) => {
              const s = task.subScores
              const parts = [
                {
                  name: 'TimeAnchor (×0.40)',
                  raw: s.timeAnchor,
                  weighted: s.weightedTime,
                  color: 'bg-blue-600',
                },
                {
                  name: 'DeadlineUrgency (×0.30)',
                  raw: s.deadlineUrgency,
                  weighted: s.weightedUrgency,
                  color: 'bg-teal-500',
                },
                {
                  name: 'GoalWeight (×0.20)',
                  raw: s.goalWeight,
                  weighted: s.weightedGoal,
                  color: 'bg-indigo-500',
                },
                {
                  name: 'HabitStreak (×0.10)',
                  raw: s.habitStreak,
                  weighted: s.weightedStreak,
                  color: 'bg-amber-500',
                },
              ]

              return (
                <div
                  key={task.id}
                  className={`rounded-2xl border p-3.5 ${
                    isDark ? 'border-slate-800 bg-slate-950/70' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-bold text-blue-500">
                        #{task.currentRank} ·{' '}
                      </span>
                      <span className="telugu-safe text-sm font-bold break-words">
                        {task.titleTe || task.title}
                      </span>
                    </div>
                    <span className="rounded-lg bg-blue-600 px-2.5 py-1 font-mono text-xs font-extrabold text-white">
                      Total = {task.computedScore} / 100
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {parts.map((p) => (
                      <div
                        key={p.name}
                        className={`rounded-xl border p-2.5 ${
                          isDark ? 'border-slate-800 bg-slate-900/90' : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono text-[11px]">
                          <span className="text-slate-400">{p.name}</span>
                          <span className="font-bold">
                            {p.raw} → +{p.weighted}
                          </span>
                        </div>
                        <div
                          className={`mt-1.5 h-1.5 w-full overflow-hidden rounded-full ${
                            isDark ? 'bg-slate-800' : 'bg-slate-200'
                          }`}
                        >
                          <div
                            className={`h-full rounded-full ${p.color}`}
                            style={{ width: `${p.raw}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Live Structured 2×2 Mentor JSON Output */}
          {latestExchange && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-slate-400 uppercase">
                  <Code2 className="h-3.5 w-3.5 text-teal-500" />
                  LATEST AVI ROUTER & 2×2 MENTOR JSON PAYLOAD
                </h3>
                <span className="font-mono text-[10px] text-teal-500">
                  {latestExchange.engineUsed}
                </span>
              </div>
              <pre
                className={`avi-scrollbar max-h-80 w-full overflow-x-auto overflow-y-auto rounded-2xl border p-3.5 font-mono text-[11px] leading-relaxed ${
                  isDark
                    ? 'border-slate-800 bg-slate-950 text-teal-300'
                    : 'border-slate-200 bg-slate-900 text-teal-200'
                }`}
              >
                {JSON.stringify(
                  {
                    assistant: 'AVI',
                    rawTranscript: latestExchange.rawTranscript,
                    cleanedTranscript: latestExchange.cleanedTranscript,
                    wakeWordStripped: latestExchange.wakeWordDetected,
                    routedIntents: latestExchange.routedIntents,
                    priorityShuffled: latestExchange.priorityShuffled,
                    topTaskScoreAfter: latestExchange.topTaskScoreAfter,
                    quadrants_2x2: latestExchange.quadrants,
                    ragCitations: latestExchange.citations,
                    latencyMs: latestExchange.latencyMs,
                  },
                  null,
                  2,
                )}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: AVI FIGMA 4-COMPONENT SET SHOWCASE & MASTER PROMPT */}
      {studioTab === 'figma' && (
        <div className="mt-4 space-y-5">
          {/* Frame & Grid Rules */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { k: 'BASE FRAME', v: '390 × 844 px' },
              { k: 'LAYOUT GRID', v: '8pt · 4-Col 16px' },
              { k: 'TELUGU TYPE', v: 'Noto Sans · 1.72lh' },
              { k: 'MOTION SPRING', v: 'Stiff 360 / Damp 28' },
            ].map((spec) => (
              <div
                key={spec.k}
                className={`rounded-2xl border p-3 ${
                  isDark ? 'border-slate-800 bg-slate-950/70' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="font-mono text-[10px] text-slate-400">{spec.k}</div>
                <div className="mt-0.5 font-mono text-xs font-bold text-blue-500">{spec.v}</div>
              </div>
            ))}
          </div>

          {/* Interactive 4 Reusable AVI Figma Component Sets */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold tracking-wider text-slate-400 uppercase">
              4 REUSABLE AVI FIGMA COMPONENT VARIANTS
            </h3>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {/* Variant Set 1: AVI Edge Pill (4 States) */}
              <div
                className={`rounded-2xl border p-3.5 ${
                  isDark ? 'border-slate-800 bg-slate-950/70' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold">01 · AVI Edge Pill (4 States)</span>
                  <span className="font-mono text-[10px] text-teal-500">36×96px Overlay</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {(['idle', 'holding', 'listening', 'speaking'] as EdgePillState[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setDemoFigmaPillState(st)}
                      className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        demoFigmaPillState === st
                          ? 'bg-blue-600 text-white'
                          : isDark
                            ? 'bg-slate-800 text-slate-400'
                            : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl border border-dashed border-slate-500/30 p-3">
                  <div className="text-xs text-slate-400">
                    {demoFigmaPillState === 'idle' && '30% subtle edge handle; zero distraction.'}
                    {demoFigmaPillState === 'holding' && '2.5s radial progress ring + haptic lock.'}
                    {demoFigmaPillState === 'listening' && '3-bar live Whisper audio wave.'}
                    {demoFigmaPillState === 'speaking' && '2-way AVI TTS voice pulse.'}
                  </div>
                  <div
                    className={`flex h-16 w-9 shrink-0 flex-col items-center justify-center gap-1 rounded-l-xl text-white ${
                      demoFigmaPillState === 'listening'
                        ? 'bg-teal-600'
                        : demoFigmaPillState === 'holding'
                          ? 'bg-gradient-to-b from-blue-600 to-teal-500'
                          : demoFigmaPillState === 'speaking'
                            ? 'bg-blue-600'
                            : 'bg-slate-800 opacity-65'
                    }`}
                  >
                    <span className="font-mono text-[8px] font-bold">AVI</span>
                    {demoFigmaPillState === 'speaking' ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <Mic className="h-3.5 w-3.5" />
                    )}
                  </div>
                </div>
              </div>

              {/* Variant Set 2: Live Transcript Bar */}
              <div
                className={`rounded-2xl border p-3.5 ${
                  isDark ? 'border-slate-800 bg-slate-950/70' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold">02 · Live Transcript Bar</span>
                  <span className="font-mono text-[10px] text-teal-500">Editable Sheet</span>
                </div>
                <div
                  className={`mt-3 rounded-xl border p-2.5 text-xs ${
                    isDark ? 'border-teal-500/35 bg-slate-900' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="font-mono text-[10px] text-teal-500">● WHISPER STREAM (te-IN)</div>
                  <div className="telugu-safe mt-1 font-medium">
                    &ldquo;నేను ఈరోజు డీప్ వాయిస్ నేర్చుకోవాలి...&rdquo;
                  </div>
                  <div className="mt-1.5 flex justify-end gap-1.5 font-mono text-[10px]">
                    <span className="rounded bg-slate-500/20 px-1.5 py-0.5">Edit</span>
                    <span className="rounded bg-blue-600 px-1.5 py-0.5 text-white">Confirm</span>
                  </div>
                </div>
              </div>

              {/* Variant Set 3: Priority Task Row */}
              <div
                className={`rounded-2xl border p-3.5 ${
                  isDark ? 'border-slate-800 bg-slate-950/70' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold">03 · Priority Task Row</span>
                  <span className="font-mono text-[10px] text-blue-500">Auto-Layout Card</span>
                </div>
                <div
                  className={`mt-3 flex items-center justify-between rounded-xl border-l-4 border-l-blue-600 p-2.5 text-xs ${
                    isDark ? 'bg-slate-900' : 'bg-white border border-slate-200'
                  }`}
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold text-blue-500">
                      P1 · 94/100 · 06:30 AM
                    </span>
                    <div className="telugu-safe font-semibold">ఉదయం కాలేజ్ ప్రయాణం</div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-teal-500/15 px-2 py-1 font-mono text-[10px] font-bold text-teal-500">
                    <Play className="h-2.5 w-2.5 fill-current" /> 45m
                  </span>
                </div>
              </div>

              {/* Variant Set 4: Memory Citation Chip */}
              <div
                className={`rounded-2xl border p-3.5 ${
                  isDark ? 'border-slate-800 bg-slate-950/70' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold">04 · Memory Citation Chip</span>
                  <span className="font-mono text-[10px] text-teal-500">Obsidian Link</span>
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  Attached under every 2×2 AVI mentor response so you know which past note informed the advice:
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-teal-500/40 bg-teal-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-teal-400">
                    <Link2 className="h-3 w-3" /> [[Deep Voice Learning]]
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg border border-blue-500/40 bg-blue-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-blue-400">
                    <Link2 className="h-3 w-3" /> [[Morning College Routine]]
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Copyable AVI Master Builder Prompt */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-mono text-xs font-bold tracking-wider text-slate-400 uppercase">
                READY-TO-PASTE AVI MASTER APP BUILDER PROMPT
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyPrompt()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  {copiedPrompt ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedPrompt ? 'Copied AVI Prompt!' : 'Copy AVI Master Prompt'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadBlueprint}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    isDark
                      ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                      : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  <Download className="h-3.5 w-3.5" />
                  Blueprint .md
                </button>
              </div>
            </div>

            <pre
              className={`avi-scrollbar max-h-64 overflow-x-auto overflow-y-auto whitespace-pre-wrap rounded-2xl border p-3.5 font-mono text-[11px] leading-relaxed ${
                isDark
                  ? 'border-slate-800 bg-slate-950 text-slate-300'
                  : 'border-slate-200 bg-slate-900 text-slate-100'
              }`}
            >
              {AVI_MASTER_BUILDER_PROMPT}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 4: 6-WEEK ANDROID BUILD ROADMAP & PLATFORM RULE */}
      {studioTab === 'roadmap' && (
        <div className="mt-4 space-y-4">
          <div
            className={`rounded-2xl border p-4 ${
              isDark ? 'border-amber-500/35 bg-amber-500/10' : 'border-amber-300 bg-amber-50'
            }`}
          >
            <div className="font-mono text-xs font-bold text-amber-500 uppercase">
              CRITICAL MOBILE OS RULE · ANDROID FIRST
            </div>
            <p className="telugu-safe mt-1 text-xs text-slate-300 dark:text-slate-300">
              <span className={isDark ? 'text-slate-200' : 'text-slate-800'}>
                ఏ యాప్ పైనైనా కనిపించే <strong>Persistent Floating Side Toggle</strong> కేవలం{' '}
                <strong>Android (`SYSTEM_ALERT_WINDOW` + Foreground Service)</strong> లో మాత్రమే సాధ్యమవుతుంది. iOS లో Apple నియమాల వల్ల దానికి బదులుగా Action Button లేదా Lock Screen Widget వాడాలి.
              </span>
            </p>
          </div>

          <div className="space-y-3">
            {AVI_ROADMAP_PHASES.map((phase) => (
              <div
                key={phase.weeks}
                className={`rounded-2xl border p-4 ${
                  isDark ? 'border-slate-800 bg-slate-950/70' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg bg-teal-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-teal-500">
                    {phase.weeks}
                  </span>
                  <h4 className="telugu-safe text-sm font-bold">
                    {languageMode === 'te' ? phase.phaseTitleTe : phase.phaseTitleEn}
                  </h4>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {phase.skills.map((sk) => (
                    <span
                      key={sk}
                      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${
                        isDark
                          ? 'border-slate-700 bg-slate-900 text-slate-300'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {sk}
                    </span>
                  ))}
                </div>

                <p className="telugu-safe mt-2.5 text-xs text-slate-400">
                  <strong className={isDark ? 'text-slate-200' : 'text-slate-800'}>Output: </strong>
                  {languageMode === 'te' ? phase.deliverableTe : phase.deliverableEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
