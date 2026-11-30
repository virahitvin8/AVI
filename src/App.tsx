import React, { useCallback, useEffect, useState } from 'react'
import {
  Columns2,
  FileCode2,
  Languages,
  Moon,
  Smartphone,
  Sun,
} from 'lucide-react'
import { OtaUpdateBanner } from './components/mobile/OtaUpdateBanner'
import { PhoneSimulator } from './components/mobile/PhoneSimulator'
import { ArchitectureStudio } from './components/studio/ArchitectureStudio'
import { BASE_LOCAL_VERSION } from './engine/otaUpdater'
import { speakNativeText, stopNativeText } from './services/nativeAudioService'
import {
  clearAviApiKeys,
  completeForestFocusSession,
  loadAviApiKeys,
  loadAviState,
  processAviVoiceCommand,
  resetAviDemoState,
  saveAviApiKeys,
  saveAviState,
  sortAndRankTasks,
} from './engine/personalOsEngine'
import type {
  AviApiKeys,
  AviPersistedStateV1,
  AviSettings,
  EdgePillState,
  LanguageMode,
  MentorExchange,
  MobileTabId,
  StudioTabId,
  ThemeMode,
  WorkspaceView,
} from './types/personalOs'

export default function App() {
  const [aviState, setAviState] = useState<AviPersistedStateV1>(() => loadAviState())
  const [apiKeys, setApiKeys] = useState<AviApiKeys>(() => loadAviApiKeys())
  const [theme, setTheme] = useState<ThemeMode>('light')
  const [languageMode, setLanguageMode] = useState<LanguageMode>('bilingual')
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>('mobile')
  const [mobileTab, setMobileTab] = useState<MobileTabId>('jarvis')
  const [studioTab, setStudioTab] = useState<StudioTabId>('pipeline')
  const [pillState, setPillState] = useState<EdgePillState>('idle')
  const [selectedNoteTitle, setSelectedNoteTitle] = useState<string>('Morning College Routine')
  const [isSpeakingTts, setIsSpeakingTts] = useState(false)
  const [activePipelineStage, setActivePipelineStage] = useState<number | null>(null)

  useEffect(() => {
    document.title = 'AVI — Voice-First Personal OS'
    const themeColor = theme === 'dark' ? '#070B14' : '#F4F7FF'
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((node) => node.setAttribute('content', themeColor))
  }, [theme])

  useEffect(() => {
    saveAviState(aviState)
  }, [aviState])

  const stopTts = useCallback(() => {
    stopNativeText()
    setIsSpeakingTts(false)
  }, [])

  const speakText = useCallback(
    (text: string, options?: { rate?: number; pitch?: number; onEnd?: () => void }) => {
      if (!aviState.settings.ttsEnabled) {
        options?.onEnd?.()
        return
      }
      speakNativeText(text, {
        rate: options?.rate ?? 1.02,
        pitch: options?.pitch ?? 1.0,
        speachesUrl: aviState.settings.localServer?.speachesUrl,
        useSpeaches: aviState.settings.localServer?.useSpeachesAudio,
        onStart: () => setIsSpeakingTts(true),
        onEnd: () => {
          setIsSpeakingTts(false)
          options?.onEnd?.()
        },
        onError: () => {
          setIsSpeakingTts(false)
          options?.onEnd?.()
        },
      })
    },
    [aviState.settings.ttsEnabled, aviState.settings.localServer],
  )

  const handleSubmitVoiceTranscript = useCallback(
    async (transcript: string): Promise<MentorExchange> => {
      setActivePipelineStage(3)
      const { nextState, exchange } = await processAviVoiceCommand(
        aviState,
        transcript,
        apiKeys,
      )
      setAviState(nextState)
      setActivePipelineStage(5)
      if (nextState.settings.ttsEnabled) {
        speakText(exchange.spokenSummary)
      }
      window.setTimeout(() => setActivePipelineStage(null), 1800)
      return exchange
    },
    [apiKeys, aviState, speakText],
  )

  const handleToggleTaskComplete = useCallback((taskId: string) => {
    setAviState((prev) => {
      const toggled = prev.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t,
      )
      const { sorted } = sortAndRankTasks(toggled)
      return {
        ...prev,
        tasks: sorted,
      }
    })
  }, [])

  const handleStartFocusForTask = useCallback((taskId: string) => {
    setAviState((prev) => ({
      ...prev,
      activeFocusTaskId: taskId,
    }))
  }, [])

  const handleCompleteFocusSession = useCallback(
    (taskId: string | null, durationMinutes: number, shieldUsed: boolean) => {
      setAviState((prev) =>
        completeForestFocusSession(prev, taskId, durationMinutes, shieldUsed),
      )
    },
    [],
  )

  const handleUpdateNoteContent = useCallback((noteId: string, nextMd: string) => {
    setAviState((prev) => ({
      ...prev,
      vaultNotes: prev.vaultNotes.map((n) =>
        n.id === noteId ? { ...n, contentMd: nextMd } : n,
      ),
    }))
  }, [])

  const handleUpdateSettings = useCallback((partial: Partial<AviSettings>) => {
    setAviState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }))
  }, [])

  const handleSaveApiKeys = useCallback((nextKeys: AviApiKeys) => {
    setApiKeys(nextKeys)
    saveAviApiKeys(nextKeys)
  }, [])

  const handleClearApiKeys = useCallback(() => {
    const cleared = clearAviApiKeys()
    setApiKeys(cleared)
  }, [])

  const handleResetDemoState = useCallback(() => {
    stopTts()
    const fresh = resetAviDemoState()
    setAviState(fresh)
    setSelectedNoteTitle('Morning College Routine')
  }, [stopTts])

  const cycleLanguageMode = () => {
    setLanguageMode((prev) =>
      prev === 'bilingual' ? 'te' : prev === 'te' ? 'en' : 'bilingual',
    )
  }

  const isDark = theme === 'dark'

  return (
    <div
      className={`min-h-screen w-full overflow-x-hidden transition-colors ${
        isDark
          ? 'avi-app-dark bg-[#070B14] text-slate-100'
          : 'avi-app-light bg-[#F4F7FF] text-slate-900'
      }`}
    >
      {/* Always-on GitHub auto-updater */}
      <OtaUpdateBanner theme={theme} enabled={aviState.settings.autoUpdateEnabled !== false} />

      {/* Top AVI Studio Toolbar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-2xl ${
          isDark
            ? 'border-slate-800/90 bg-[#070B14]/85'
            : 'border-white/70 bg-white/70 shadow-[0_10px_40px_-24px_rgba(37,99,235,0.45)]'
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-3 py-2.5 sm:px-6">
          {/* Brand Identity */}
          <div className="flex items-center gap-2.5">
            <img
              src="/avi-logo.svg"
              alt="AVI Official Logo"
              className="h-9 w-9 shrink-0 rounded-xl object-contain shadow-md shadow-blue-600/20 ring-1 ring-blue-500/30"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold tracking-tight sm:text-base">
                  AVI — Voice-First Personal OS
                </h1>
                <span className="hidden rounded-md border border-blue-500/35 bg-blue-500/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-blue-600 sm:inline-block">
                  v{BASE_LOCAL_VERSION}
                </span>
                <span className="hidden rounded-md border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-600 sm:inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  AUTO-UPDATE ON
                </span>
              </div>
              <p className="telugu-safe hidden text-[11px] text-slate-500 md:block">
                On-device voice · Second-brain memory · Auto-shuffling priorities · Live GitHub updates
              </p>
            </div>
          </div>

          {/* View Mode, Language & Theme Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Workspace View Switcher */}
            <div
              className={`inline-flex rounded-xl border p-0.5 ${
                isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-slate-100'
              }`}
            >
              {(
                [
                  { id: 'split', label: 'Split Studio', Icon: Columns2 },
                  { id: 'mobile', label: 'Mobile Only', Icon: Smartphone },
                  { id: 'studio', label: 'Architecture & Figma', Icon: FileCode2 },
                ] as Array<{
                  id: WorkspaceView
                  label: string
                  Icon: React.ComponentType<{ className?: string }>
                }>
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setWorkspaceView(id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    workspaceView === id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : isDark
                        ? 'text-slate-400 hover:text-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>

            {/* Bilingual Switcher */}
            <button
              type="button"
              onClick={cycleLanguageMode}
              title="Switch UI Language Mode (EN + తెలుగు / తెలుగు / English)"
              className={`telugu-safe inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                isDark
                  ? 'border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Languages className="h-3.5 w-3.5 text-teal-500" />
              <span>
                {languageMode === 'bilingual'
                  ? 'EN + తెలుగు'
                  : languageMode === 'te'
                    ? 'తెలుగు'
                    : 'English'}
              </span>
            </button>

            {/* Dark / Light Blueprint Theme Switcher */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle Dark or Light Blueprint Theme"
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                isDark
                  ? 'border-slate-800 bg-slate-900 text-amber-300 hover:bg-slate-800'
                  : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{isDark ? 'Light Spec' : 'Dark OS'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace Grid */}
      <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6">
        <div
          className={
            workspaceView === 'split'
              ? 'grid grid-cols-1 items-start gap-6 lg:grid-cols-[400px_minmax(0,1fr)]'
              : 'mx-auto max-w-4xl'
          }
        >
          {(workspaceView === 'split' || workspaceView === 'mobile') && (
            <div className="min-w-0 flex justify-center lg:sticky lg:top-20">
              <PhoneSimulator
                state={aviState}
                apiKeys={apiKeys}
                activeTab={mobileTab}
                onSelectTab={setMobileTab}
                pillState={pillState}
                setPillState={setPillState}
                selectedNoteTitle={selectedNoteTitle}
                onSelectNoteTitle={setSelectedNoteTitle}
                onToggleTaskComplete={handleToggleTaskComplete}
                onStartFocusForTask={handleStartFocusForTask}
                onCompleteFocusSession={handleCompleteFocusSession}
                onUpdateNoteContent={handleUpdateNoteContent}
                onSubmitVoiceTranscript={handleSubmitVoiceTranscript}
                onUpdateSettings={handleUpdateSettings}
                onSaveApiKeys={handleSaveApiKeys}
                onClearApiKeys={handleClearApiKeys}
                onResetDemoState={handleResetDemoState}
                isSpeakingTts={isSpeakingTts}
                onSpeakText={speakText}
                onStopTts={stopTts}
                languageMode={languageMode}
                theme={theme}
                onPipelineStagePulse={setActivePipelineStage}
              />
            </div>
          )}

          {(workspaceView === 'split' || workspaceView === 'studio') && (
            <ArchitectureStudio
              state={aviState}
              studioTab={studioTab}
              onSelectStudioTab={setStudioTab}
              activePipelineStage={activePipelineStage}
              onRunSampleVoice={(utterance) => {
                void handleSubmitVoiceTranscript(utterance).then(() => {
                  setStudioTab('inspector')
                })
              }}
              languageMode={languageMode}
              theme={theme}
            />
          )}
        </div>
      </main>
    </div>
  )
}
