import React, { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  ArrowDownToLine,
  BatteryCharging,
  Bot,
  BrainCircuit,
  CalendarCheck2,
  CheckCircle2,
  CloudSun,
  Footprints,
  MessageSquareCode,
  RefreshCw,
  Settings2,
  Signal,
  Smartphone,
  Timer,
  Wifi,
  Zap,
} from 'lucide-react'
import { fetchLiveWeather, type LiveWeatherInfo } from '../../services/publicApisService'
import {
  applyPendingOtaUpdate,
  BASE_LOCAL_COMMIT,
  BASE_LOCAL_VERSION,
  checkRemoteOtaUpdate,
  type OtaCheckResult,
} from '../../engine/otaUpdater'
import type {
  AviApiKeys,
  AviPersistedStateV1,
  AviSettings,
  EdgePillState,
  LanguageMode,
  MentorExchange,
  MobileTabId,
  ThemeMode,
} from '../../types/personalOs'
import { EdgeFloatingOverlay } from './EdgeFloatingOverlay'
import { FocusArenaTab } from './FocusArenaTab'
import { JarvisVoiceTab } from './JarvisVoiceTab'
import { Mentor2x2Tab } from './Mentor2x2Tab'
import { MindVaultTab } from './MindVaultTab'
import { ModelsPrivacyTab } from './ModelsPrivacyTab'
import { TodayPriorityTab } from './TodayPriorityTab'

interface PhoneSimulatorProps {
  state: AviPersistedStateV1
  apiKeys: AviApiKeys
  activeTab: MobileTabId
  onSelectTab: (tab: MobileTabId) => void
  pillState: EdgePillState
  setPillState: React.Dispatch<React.SetStateAction<EdgePillState>>
  selectedNoteTitle: string
  onSelectNoteTitle: (title: string) => void
  onToggleTaskComplete: (taskId: string) => void
  onStartFocusForTask: (taskId: string) => void
  onCompleteFocusSession: (
    taskId: string | null,
    durationMinutes: number,
    shieldUsed: boolean,
  ) => void
  onUpdateNoteContent: (noteId: string, nextMd: string) => void
  onSubmitVoiceTranscript: (transcript: string) => Promise<MentorExchange>
  onUpdateSettings: (partial: Partial<AviSettings>) => void
  onSaveApiKeys: (keys: AviApiKeys) => void
  onClearApiKeys: () => void
  onResetDemoState: () => void
  isSpeakingTts: boolean
  onSpeakText: (
    text: string,
    options?: { rate?: number; pitch?: number; onEnd?: () => void },
  ) => void
  onStopTts: () => void
  languageMode: LanguageMode
  theme: ThemeMode
  onPipelineStagePulse?: (stage: number | null) => void
}

export function PhoneSimulator({
  state,
  apiKeys,
  activeTab,
  onSelectTab,
  pillState,
  setPillState,
  selectedNoteTitle,
  onSelectNoteTitle,
  onToggleTaskComplete,
  onStartFocusForTask,
  onCompleteFocusSession,
  onUpdateNoteContent,
  onSubmitVoiceTranscript,
  onUpdateSettings,
  onSaveApiKeys,
  onClearApiKeys,
  onResetDemoState,
  isSpeakingTts,
  onSpeakText,
  onStopTts,
  languageMode,
  theme,
  onPipelineStagePulse,
}: PhoneSimulatorProps) {
  const isDark = theme === 'dark'
  const [walkingOverlayMode, setWalkingOverlayMode] = useState(false)
  const [otaResult, setOtaResult] = useState<OtaCheckResult | null>(null)
  const [otaUpdating, setOtaUpdating] = useState(false)
  const [otaProgress, setOtaProgress] = useState(0)
  const [otaBannerToast, setOtaBannerToast] = useState<string | null>(null)
  const [installedVersion, setInstalledVersion] = useState(`v${BASE_LOCAL_VERSION}`)
  const [installedCommit, setInstalledCommit] = useState(BASE_LOCAL_COMMIT)
  const [weather, setWeather] = useState<LiveWeatherInfo | null>(null)

  useEffect(() => {
    let mounted = true
    fetchLiveWeather().then((w) => {
      if (mounted) setWeather(w)
    })
    return () => {
      mounted = false
    }
  }, [])

  const refreshOta = useCallback(async () => {
    const res = await checkRemoteOtaUpdate()
    setOtaResult(res)
    setInstalledVersion(`v${res.installedVersion}`)
    setInstalledCommit(res.installedCommit)
    return res
  }, [])

  useEffect(() => {
    const handleResume = () => void refreshOta()
    void refreshOta()
    window.addEventListener('avi:native-resume', handleResume)
    return () => window.removeEventListener('avi:native-resume', handleResume)
  }, [refreshOta])

  const handleTriggerOtaUpdate = async () => {
    if (otaUpdating) return
    setOtaUpdating(true)
    setOtaProgress(25)
    const steps = [60, 90]
    const timers = steps.map((value, index) =>
      window.setTimeout(() => setOtaProgress(value), 220 * (index + 1)),
    )
    // Clears cached assets, records the applied build and reloads into it.
    await applyPendingOtaUpdate(otaResult?.manifest ?? null)
    timers.forEach((timer) => window.clearTimeout(timer))
  }

  /** Re-runs the real GitHub manifest check (used by the in-app refresh button). */
  const handleSimulateGitPush = async () => {
    const res = await refreshOta()
    setOtaBannerToast(
      res.updateAvailable
        ? `Update found: v${res.manifest?.version} · ${res.manifest?.commit}`
        : res.error
          ? `Update check failed — ${res.error}`
          : 'You are on the newest AVI build.',
    )
    window.setTimeout(() => setOtaBannerToast(null), 3200)
  }

  const navItems: Array<{
    id: MobileTabId
    labelEn: string
    labelTe: string
    Icon: React.ComponentType<{ className?: string }>
  }> = [
    { id: 'jarvis', labelEn: 'Growth', labelTe: 'గ్రోత్', Icon: Bot },
    { id: 'today', labelEn: 'Today', labelTe: 'ప్లాన్', Icon: CalendarCheck2 },
    { id: 'focus', labelEn: 'Focus', labelTe: 'ఫోకస్', Icon: Timer },
    { id: 'brain', labelEn: 'Brain', labelTe: 'బ్రెయిన్', Icon: BrainCircuit },
    { id: 'mentor', labelEn: 'AVI 2×2', labelTe: 'AVI', Icon: MessageSquareCode },
    { id: 'models', labelEn: 'Settings', labelTe: 'సెట్టింగ్స్', Icon: Settings2 },
  ]

  const openVaultNoteInTab = (title: string) => {
    onSelectNoteTitle(title)
    setWalkingOverlayMode(false)
    onSelectTab('brain')
  }

  return (
    <div className="flex w-full flex-col items-center">
      {/* Context Bar Above Device: Simulate Walking Outside App */}
      <div className="mb-2.5 flex w-full max-w-[392px] items-center justify-between gap-1.5 px-1">
        <span className="font-mono text-[11px] font-semibold text-slate-400">
          ANDROID 390×844
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleSimulateGitPush()}
            title="Check GitHub for a newer build right now"
            className="inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-400 hover:bg-cyan-500/20 transition"
          >
            <Zap className="h-2.5 w-2.5" />
            Check GitHub
          </button>
          <button
            type="button"
            onClick={() => setWalkingOverlayMode((w) => !w)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition ${
              walkingOverlayMode
                ? 'border-teal-500 bg-teal-600 text-white shadow-sm'
                : isDark
                  ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {walkingOverlayMode ? (
              <>
                <Smartphone className="h-3 w-3" />
                Return Inside AVI
              </>
            ) : (
              <>
                <Footprints className="h-3 w-3 text-teal-500" />
                Walking Mode
              </>
            )}
          </button>
        </div>
      </div>

      {/* 390x844 Mobile Hardware Frame */}
      <div
        className={`relative flex h-[780px] w-full max-w-[390px] flex-col overflow-hidden rounded-[36px] border-[6px] shadow-2xl transition-colors ${
          isDark
            ? 'border-slate-800 bg-[#090D16] text-slate-100 shadow-black/60'
            : 'border-slate-900 bg-white text-slate-900 shadow-slate-400/35'
        }`}
      >
        {/* Android Status Bar + Punch-hole Camera */}
        <div
          className={`flex h-8 shrink-0 items-center justify-between px-5 text-[11px] font-semibold ${
            isDark ? 'bg-slate-950/90 text-slate-300' : 'bg-slate-100 text-slate-700'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span className="font-mono">09:42</span>
            {weather && (
              <span className="inline-flex items-center gap-1 font-mono text-[9px] text-teal-400 bg-teal-500/10 px-1 rounded border border-teal-500/20">
                <CloudSun className="h-2.5 w-2.5" />
                {weather.temperatureC}°C
              </span>
            )}
          </div>
          <span className="h-2.5 w-2.5 rounded-full bg-slate-700 ring-2 ring-slate-800" />
          <div className="flex items-center gap-1.5">
            <Signal className="h-3 w-3" />
            <Wifi className="h-3 w-3" />
            <BatteryCharging className="h-3.5 w-3.5 text-teal-500" />
          </div>
        </div>

        {/* Over-The-Air (OTA) Live In-App Update Notification Banner */}
        <AnimatePresence>
          {otaResult?.updateAvailable && !walkingOverlayMode && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="relative overflow-hidden border-b border-cyan-500/35 bg-gradient-to-r from-cyan-950/95 via-blue-950/95 to-slate-950/95 px-3 py-1.5 text-white shadow-lg backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75"></span>
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-500"></span>
                  </span>
                  <div className="truncate">
                    <div className="flex items-center gap-1 font-mono text-[10px] font-bold text-cyan-300">
                      <span>OTA LIVE UPDATE</span>
                      <span className="rounded bg-cyan-500/20 px-1 py-0.2 text-[8px] text-cyan-200">
                        0-REINSTALL
                      </span>
                    </div>
                    <div className="truncate text-[9.5px] text-slate-300">
                      {installedVersion}
                      {installedCommit !== installedVersion ? ` (${installedCommit})` : ''} → v
                      {otaResult?.manifest?.version}
                      {otaResult?.manifest?.commit
                        ? ` (${otaResult.manifest.commit})`
                        : ''}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleTriggerOtaUpdate()}
                  disabled={otaUpdating}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow-sm hover:from-cyan-400 hover:to-blue-500 active:scale-95 disabled:opacity-50 transition"
                >
                  {otaUpdating ? (
                    <>
                      <RefreshCw className="h-3 w-3 animate-spin" />
                      <span>{otaProgress}%</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownToLine className="h-3 w-3" />
                      <span>1-Tap Update</span>
                    </>
                  )}
                </button>
              </div>

              {otaUpdating && (
                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                    style={{ width: `${otaProgress}%` }}
                  />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Transient OTA Banner Toast */}
        <AnimatePresence>
          {otaBannerToast && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-10 left-3 right-3 z-50 rounded-xl border border-emerald-500/40 bg-emerald-950/95 px-3 py-2 text-[10.5px] font-medium text-emerald-200 shadow-xl backdrop-blur-md flex items-center gap-2"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>{otaBannerToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Either Simulated Outside Android Walking Screen OR AVI Main App Shell */}
        {walkingOverlayMode ? (
          <div className="relative flex flex-1 flex-col justify-between bg-gradient-to-b from-slate-950 via-blue-950/70 to-slate-950 p-5 text-white">
            <div className="mt-6 text-center">
              <div className="font-mono text-xs tracking-widest text-teal-400 uppercase">
                WALKING ON ROAD · ANDROID HOME OVERLAY
              </div>
              <div className="mt-2 font-mono text-5xl font-light tracking-tight">09:42</div>
              <div className="mt-1 text-xs text-slate-300">Thu, Nov 12 · Poco X6 5G</div>
            </div>

            <div className="my-auto rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-md">
              <div className="font-mono text-[11px] font-bold text-teal-300 uppercase">
                SYSTEM_ALERT_WINDOW ACTIVE
              </div>
              <p className="telugu-safe mt-1.5 text-xs text-slate-200">
                మీరు రోడ్డుపై నడుస్తున్నప్పుడు యాప్ ఓపెన్ చేయాల్సిన అవసరం లేదు. కుడి అంచున ఉన్న{' '}
                <strong>AVI టోగల్</strong>ను <strong>2.5 సెకన్లు నొక్కి పట్టి</strong>{' '}
                <em>&ldquo;నేను రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలి&rdquo;</em> అని చెప్పండి!
              </p>
              {state.tasks[0] && (
                <div className="mt-3 rounded-xl bg-slate-950/75 p-2.5 text-xs">
                  <div className="font-mono text-[10px] text-blue-400">
                    LIVE WIDGET · CURRENT #1 PRIORITY ({state.tasks[0].computedScore}/100)
                  </div>
                  <div className="telugu-safe mt-0.5 font-semibold">
                    {state.tasks[0].titleTe}
                  </div>
                </div>
              )}
            </div>

            <div className="mb-4 text-center text-[11px] text-slate-400">
              Hold the right-edge AVI pill for 2.5s to capture voice from anywhere
            </div>
          </div>
        ) : (
          <>
            {/* AVI App Shell Top Bar */}
            <div
              className={`flex shrink-0 items-center justify-between border-b px-4 py-2.5 ${
                isDark ? 'border-slate-800/90 bg-slate-950/60' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <img
                  src="/avi-logo.svg"
                  alt="AVI Official Logo"
                  className="h-7 w-7 rounded-lg object-contain shadow-sm ring-1 ring-blue-500/30"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold tracking-tight">AVI OS</span>
                    <span className="rounded bg-blue-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-blue-600">
                      {installedVersion}
                    </span>
                    {installedCommit !== installedVersion && (
                      <span className="rounded bg-cyan-500/10 px-1 py-0.5 font-mono text-[8px] font-semibold text-cyan-500">
                        {installedCommit}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    {state.settings.toggleInteractionMode === 'press-hold'
                      ? 'Hold right-edge pill 2.5s for voice'
                      : '1-Press Toggle Active · Tap to record'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectTab('models')}
                  title="Settings & Toggle Configuration"
                  className={`rounded-lg p-1 transition ${
                    activeTab === 'models'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : isDark
                        ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Settings2 className="h-4 w-4" />
                </button>
                <span
                  className={`rounded-lg border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    pillState === 'idle'
                      ? isDark
                        ? 'border-slate-800 bg-slate-900 text-slate-400'
                        : 'border-slate-200 bg-slate-100 text-slate-600'
                      : 'border-blue-500/40 bg-blue-500/15 text-blue-600'
                  }`}
                >
                  {pillState.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Scrollable Active Mobile Screen Content */}
            <div className={`avi-scrollbar flex-1 overflow-y-auto px-3.5 pt-3 pr-10 transition-colors ${
              isDark ? 'bg-transparent' : 'bg-slate-50/70'
            }`}>
              {activeTab === 'jarvis' && (
                <JarvisVoiceTab
                  tasks={state.tasks}
                  habitStreakDays={state.habitStreakDays}
                  apiKeys={apiKeys}
                  onSaveApiKeys={onSaveApiKeys}
                  onStartFocusForTask={(taskId) => {
                    onStartFocusForTask(taskId)
                    onSelectTab('focus')
                  }}
                  onSelectTab={onSelectTab}
                  onSpeakText={onSpeakText}
                  onStopTts={onStopTts}
                  isSpeakingTts={isSpeakingTts}
                  weather={weather}
                  theme={theme}
                  toggleInteractionMode={state.settings.toggleInteractionMode ?? 'click-toggle'}
                  onUpdateToggleMode={(mode) => onUpdateSettings({ toggleInteractionMode: mode })}
                />
              )}

              {activeTab === 'today' && (
                <TodayPriorityTab
                  tasks={state.tasks}
                  habitStreakDays={state.habitStreakDays}
                  lastShuffleNotice={state.lastShuffleNotice}
                  onToggleTaskComplete={onToggleTaskComplete}
                  onStartFocusForTask={(taskId) => {
                    onStartFocusForTask(taskId)
                    onSelectTab('focus')
                  }}
                  onOpenVaultNote={openVaultNoteInTab}
                  onTriggerQuickVoice={(u) => {
                    void onSubmitVoiceTranscript(u)
                  }}
                  languageMode={languageMode}
                  theme={theme}
                />
              )}

              {activeTab === 'focus' && (
                <FocusArenaTab
                  tasks={state.tasks}
                  activeFocusTaskId={state.activeFocusTaskId}
                  onSelectFocusTask={onStartFocusForTask}
                  focusSessions={state.focusSessions}
                  distractionShieldDefault={state.settings.distractionShieldDefault}
                  onCompleteFocusSession={onCompleteFocusSession}
                  languageMode={languageMode}
                  theme={theme}
                />
              )}

              {activeTab === 'brain' && (
                <MindVaultTab
                  notes={state.vaultNotes}
                  selectedNoteTitle={selectedNoteTitle}
                  onSelectNoteTitle={onSelectNoteTitle}
                  onUpdateNoteContent={onUpdateNoteContent}
                  languageMode={languageMode}
                  theme={theme}
                />
              )}

              {activeTab === 'mentor' && (
                <Mentor2x2Tab
                  exchanges={state.mentorExchanges}
                  isSpeakingTts={isSpeakingTts}
                  onSpeakText={onSpeakText}
                  onStopTts={onStopTts}
                  onSendPrompt={onSubmitVoiceTranscript}
                  onOpenVaultCitation={openVaultNoteInTab}
                  languageMode={languageMode}
                  theme={theme}
                />
              )}

              {activeTab === 'models' && (
                <ModelsPrivacyTab
                  state={state}
                  apiKeys={apiKeys}
                  onUpdateSettings={onUpdateSettings}
                  onSaveApiKeys={onSaveApiKeys}
                  onClearApiKeys={onClearApiKeys}
                  onResetDemoState={onResetDemoState}
                  languageMode={languageMode}
                  theme={theme}
                />
              )}
            </div>

            {/* Bottom 6-Tab Navigation */}
            <nav
              aria-label="AVI Mobile Navigation"
              className={`grid shrink-0 grid-cols-6 border-t px-1 py-1.5 ${
                isDark ? 'border-slate-800 bg-slate-950/95' : 'border-slate-200 bg-white/95 shadow-xs'
              }`}
            >
              {navItems.map(({ id, labelEn, labelTe, Icon }) => {
                const selected = activeTab === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectTab(id)}
                    className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition ${
                      selected
                        ? 'text-blue-500'
                        : isDark
                          ? 'text-slate-400 hover:text-slate-200'
                          : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="avi-mobile-nav-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        className={`absolute inset-x-1.5 inset-y-0.5 rounded-xl ${
                          isDark ? 'bg-blue-500/15' : 'bg-blue-100/80'
                        }`}
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4" />
                    <span className="telugu-safe relative z-10 leading-tight">
                      {languageMode === 'te' ? labelTe : labelEn}
                    </span>
                  </button>
                )
              })}
            </nav>
          </>
        )}

        {/* Persistent Right-Edge Floating Toggle Mounted Above Everything */}
        <EdgeFloatingOverlay
          pillState={pillState}
          setPillState={setPillState}
          speechLocale={state.settings.speechLocale}
          toggleInteractionMode={state.settings.toggleInteractionMode ?? 'click-toggle'}
          onToggleSpeechLocale={() =>
            onUpdateSettings({
              speechLocale: state.settings.speechLocale === 'te-IN' ? 'en-IN' : 'te-IN',
            })
          }
          onSubmitTranscript={onSubmitVoiceTranscript}
          latestExchange={state.mentorExchanges[0] ?? null}
          isSpeakingTts={isSpeakingTts}
          onStopTts={onStopTts}
          onNavigateTab={(tab) => {
            setWalkingOverlayMode(false)
            onSelectTab(tab)
          }}
          languageMode={languageMode}
          theme={theme}
          onPipelineStagePulse={onPipelineStagePulse}
        />

        {/* Android Gesture Pill */}
        <div
          className={`flex h-4 shrink-0 items-center justify-center ${
            walkingOverlayMode
              ? 'bg-slate-950'
              : isDark
                ? 'bg-slate-950'
                : 'bg-slate-50'
          }`}
        >
          <span className="h-1 w-24 rounded-full bg-slate-500/40" />
        </div>
      </div>
    </div>
  )
}
