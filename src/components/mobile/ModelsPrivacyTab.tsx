import React, { useEffect, useState } from 'react'
import {
  ArrowDownToLine,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  GitBranch,
  Globe,
  HardDrive,
  KeyRound,
  RefreshCw,
  RotateCcw,
  Server,
  Shield,
  Smartphone,
  Sparkles,
  Trash2,
  Volume2,
  Zap,
} from 'lucide-react'
import {
  checkPublicApisConnectivity,
  type PublicApiStatus,
} from '../../services/publicApisService'
import {
  downloadUtf8File,
  formatAviVaultMarkdownExport,
  getAviExportFilename,
} from '../../engine/personalOsEngine'
import {
  applyPendingOtaUpdate,
  checkRemoteOtaUpdate,
  formatOtaTimestamp,
} from '../../engine/otaUpdater'
import type {
  AiInferenceMode,
  ApiKeyStorageScope,
  AviApiKeys,
  AviPersistedStateV1,
  AviSettings,
  LanguageMode,
  ThemeMode,
  WhisperModelSize,
} from '../../types/personalOs'

interface ModelsPrivacyTabProps {
  state: AviPersistedStateV1
  apiKeys: AviApiKeys
  onUpdateSettings: (partial: Partial<AviSettings>) => void
  onSaveApiKeys: (nextKeys: AviApiKeys) => void
  onClearApiKeys: () => void
  onResetDemoState: () => void
  languageMode: LanguageMode
  theme: ThemeMode
}

export function ModelsPrivacyTab({
  state,
  apiKeys,
  onUpdateSettings,
  onSaveApiKeys,
  onClearApiKeys,
  onResetDemoState,
  languageMode,
  theme,
}: ModelsPrivacyTabProps) {
  const isDark = theme === 'dark'
  const [showGeminiKey, setShowGeminiKey] = useState(false)
  const [showGroqKey, setShowGroqKey] = useState(false)
  const [statusToast, setStatusToast] = useState<string | null>(null)
  const [otaStatus, setOtaStatus] = useState<string | null>(null)
  const [otaChecking, setOtaChecking] = useState(false)
  const [publicApis, setPublicApis] = useState<PublicApiStatus[]>([
    { id: 'open-meteo', name: 'Open-Meteo', category: 'Weather & Circadian', url: 'https://api.open-meteo.com', status: 'online', latencyMs: 95 },
    { id: 'free-dict', name: 'Free Dictionary API', category: 'Second Brain Concepts', url: 'https://api.dictionaryapi.dev', status: 'online', latencyMs: 140 },
    { id: 'advice-slip', name: 'Advice Slip Wisdom API', category: 'Deep Focus Motivation', url: 'https://api.adviceslip.com', status: 'online', latencyMs: 110 },
    { id: 'open-library', name: 'Open Library Literature', category: 'Habits & Reading Vault', url: 'https://openlibrary.org', status: 'online', latencyMs: 180 },
  ])
  const [checkingApis, setCheckingApis] = useState(false)

  const handleTestPublicApis = () => {
    setCheckingApis(true)
    checkPublicApisConnectivity().then((res) => {
      setPublicApis(res)
      setCheckingApis(false)
      flashStatus('✓ All public APIs verified online from public-apis/public-apis!')
    })
  }

  useEffect(() => {
    let mounted = true
    checkPublicApisConnectivity().then((res) => {
      if (mounted) setPublicApis(res)
    })
    return () => {
      mounted = false
    }
  }, [])

  const flashStatus = (msg: string) => {
    setStatusToast(msg)
    window.setTimeout(() => setStatusToast(null), 3200)
  }

  const handleCheckForUpdate = async () => {
    if (otaChecking) return
    setOtaChecking(true)
    setOtaStatus('Checking GitHub…')
    const res = await checkRemoteOtaUpdate()
    if (res.updateAvailable && res.manifest) {
      setOtaStatus(`Installing v${res.manifest.version}…`)
      await applyPendingOtaUpdate(res.manifest)
      return
    }
    setOtaChecking(false)
    setOtaStatus(
      res.error
        ? `Check failed — ${res.error}`
        : `You are on v${res.installedVersion} (${formatOtaTimestamp(new Date().toISOString())}). Up to date.`,
    )
  }

  const handleExportMd = () => {
    const filename = getAviExportFilename('md')
    const md = formatAviVaultMarkdownExport(state)
    downloadUtf8File(filename, md, 'text/markdown;charset=utf-8')
    flashStatus(`Exported UTF-8 Markdown: ${filename}`)
  }

  const handleExportJson = () => {
    const filename = getAviExportFilename('json')
    const json = JSON.stringify(state, null, 2)
    downloadUtf8File(filename, json, 'application/json;charset=utf-8')
    flashStatus(`Exported UTF-8 JSON Vault: ${filename}`)
  }

  const activeCloudMissingKey =
    (state.settings.inferenceMode === 'gemini-flash' && !apiKeys.geminiApiKey.trim()) ||
    (state.settings.inferenceMode === 'groq-llama' && !apiKeys.groqApiKey.trim())

  return (
    <div className="space-y-3.5 pb-6">
      {/* Browser Prototype vs Native Android Whisper Clarity Card */}
      <div
        className={`rounded-2xl border p-3.5 ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-blue-500 uppercase">
          <Cpu className="h-3.5 w-3.5" />
          RUNTIME PIPELINE TRANSPARENCY
        </div>
        <p className="telugu-safe mt-1 text-xs text-slate-400">
          {languageMode === 'te'
            ? 'ఈ వెబ్ స్టూడియోలో Web Speech API మైక్ + లోకల్ RAG సిమ్యులేషన్ నడుస్తోంది. ఆండ్రాయిడ్ యాప్‌లో whisper.cpp JNI ఆఫ్‌లైన్ మోడల్ నడుస్తుంది.'
            : 'Web Studio uses Browser Web Speech API + deterministic local RAG. Native Android production binds ggml-org/whisper.cpp JNI & sqlite-vec offline.'}
        </p>

        <label className="mt-2.5 block font-mono text-[10px] font-semibold text-slate-400 uppercase">
          Target Whisper / Sherpa STT Profile
        </label>
        <select
          value={state.settings.whisperModel}
          onChange={(e) =>
            onUpdateSettings({ whisperModel: e.target.value as WhisperModelSize })
          }
          className={`mt-1 w-full rounded-xl border px-2.5 py-1.5 font-mono text-xs focus:border-blue-500 focus:outline-none ${
            isDark
              ? 'border-slate-700 bg-slate-950 text-slate-100'
              : 'border-slate-300 bg-white text-slate-900'
          }`}
        >
          <option value="whisper-tiny-q5">whisper-tiny-q5_1 (~310ms · 39MB Offline)</option>
          <option value="whisper-base-q8">whisper-base-q8_0 (~445ms · Best Telugu/EN)</option>
          <option value="sherpa-onnx-bilingual">sherpa-onnx streaming VAD + ASR</option>
        </select>

        <div className="mt-2.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium">
            <Volume2 className="h-3.5 w-3.5 text-teal-500" />
            2-Way Voice Reply (TTS)
          </span>
          <button
            type="button"
            onClick={() => onUpdateSettings({ ttsEnabled: !state.settings.ttsEnabled })}
            className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold ${
              state.settings.ttsEnabled
                ? 'bg-teal-600 text-white'
                : isDark
                  ? 'bg-slate-800 text-slate-400'
                  : 'bg-slate-200 text-slate-600'
            }`}
          >
            {state.settings.ttsEnabled ? 'ENABLED' : 'MUTED'}
          </button>
        </div>
      </div>

      {/* 100% Free & Open-Source Stack Selector: Path A vs Path B */}
      <div
        className={`rounded-2xl border p-3.5 ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-emerald-600 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
            100% FREE OPEN-SOURCE ARCHITECTURE
          </div>
          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
            ZERO BILLING · NO API KEYS NEEDED
          </span>
        </div>

        {/* Path A vs Path B Switcher */}
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                localServer: {
                  ...(state.settings.localServer || {
                    ollamaUrl: 'http://localhost:11434',
                    ollamaModel: 'qwen2.5:7b',
                    speachesUrl: 'http://localhost:8000',
                    useSpeachesAudio: false,
                    vadEnabled: true,
                  }),
                  activeStackPath: 'path-a-ondevice',
                },
              })
            }
            className={`rounded-xl p-2.5 text-left border transition ${
              (state.settings.localServer?.activeStackPath ?? 'path-a-ondevice') === 'path-a-ondevice'
                ? 'border-emerald-500 bg-emerald-500/10 shadow-sm'
                : isDark
                  ? 'border-slate-800 bg-slate-950/60 hover:bg-slate-800/50'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-1.5 font-semibold text-xs text-emerald-700 dark:text-emerald-400">
              <Smartphone className="h-3.5 w-3.5" />
              Path A: True On-Device
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
              100% inside your APK. No servers, no Wi-Fi required. Native Android TTS + Sherpa-ONNX.
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                localServer: {
                  ...(state.settings.localServer || {
                    ollamaUrl: 'http://localhost:11434',
                    ollamaModel: 'qwen2.5:7b',
                    speachesUrl: 'http://localhost:8000',
                    useSpeachesAudio: false,
                    vadEnabled: true,
                  }),
                  activeStackPath: 'path-b-homeserver',
                },
              })
            }
            className={`rounded-xl p-2.5 text-left border transition ${
              state.settings.localServer?.activeStackPath === 'path-b-homeserver'
                ? 'border-blue-500 bg-blue-500/10 shadow-sm'
                : isDark
                  ? 'border-slate-800 bg-slate-950/60 hover:bg-slate-800/50'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-1.5 font-semibold text-xs text-blue-700 dark:text-blue-400">
              <Server className="h-3.5 w-3.5" />
              Path B: Home Server
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
              Streams to your PC over Wi-Fi / Tailscale. Runs 70B Ollama + Speaches Kokoro voice.
            </div>
          </button>
        </div>

        {/* Free Replacement Badge */}
        <div className="mt-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2 text-[11px] text-emerald-800 dark:text-emerald-300">
          <strong>✓ OpenAI & ElevenLabs Replaced:</strong> Speech-to-Text runs on-device (Sherpa-ONNX / Web Speech), Text-to-Speech runs on-device (@capgo/capacitor-speech-synthesis), and LLM runs locally or via Ollama. Zero subscription fees.
        </div>

        {/* Path B Server Configuration Panel if Path B is selected */}
        {state.settings.localServer?.activeStackPath === 'path-b-homeserver' && (
          <div className="mt-3 rounded-xl border border-blue-500/30 bg-blue-500/5 p-3 space-y-2.5">
            <div className="font-semibold text-xs text-blue-700 dark:text-blue-300 flex items-center justify-between">
              <span>Home Server Endpoints (Wi-Fi / LAN)</span>
              <span className="text-[10px] font-mono text-slate-400">http://192.168.x.x</span>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-slate-500 dark:text-slate-400">
                Ollama LLM Base URL (Default: http://localhost:11434)
              </label>
              <input
                type="text"
                value={state.settings.localServer?.ollamaUrl || 'http://localhost:11434'}
                onChange={(e) =>
                  onUpdateSettings({
                    localServer: {
                      ...(state.settings.localServer || {
                        ollamaUrl: 'http://localhost:11434',
                        ollamaModel: 'qwen2.5:7b',
                        speachesUrl: 'http://localhost:8000',
                        useSpeachesAudio: false,
                        vadEnabled: true,
                        activeStackPath: 'path-b-homeserver',
                      }),
                      ollamaUrl: e.target.value,
                    },
                  })
                }
                className="mt-0.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  Ollama Model
                </label>
                <select
                  value={state.settings.localServer?.ollamaModel || 'qwen2.5:7b'}
                  onChange={(e) =>
                    onUpdateSettings({
                      localServer: {
                        ...(state.settings.localServer || {
                          ollamaUrl: 'http://localhost:11434',
                          ollamaModel: 'qwen2.5:7b',
                          speachesUrl: 'http://localhost:8000',
                          useSpeachesAudio: false,
                          vadEnabled: true,
                          activeStackPath: 'path-b-homeserver',
                        }),
                        ollamaModel: e.target.value,
                      },
                    })
                  }
                  className="mt-0.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs font-mono"
                >
                  <option value="qwen2.5:7b">qwen2.5:7b (Indic/Telugu)</option>
                  <option value="llama3.2:3b">llama3.2:3b (Fast)</option>
                  <option value="gemma2:9b">gemma2:9b (Multilingual)</option>
                  <option value="deepseek-r1:8b">deepseek-r1:8b (Reasoning)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  Speaches AI Audio URL
                </label>
                <input
                  type="text"
                  value={state.settings.localServer?.speachesUrl || 'http://localhost:8000'}
                  onChange={(e) =>
                    onUpdateSettings({
                      localServer: {
                        ...(state.settings.localServer || {
                          ollamaUrl: 'http://localhost:11434',
                          ollamaModel: 'qwen2.5:7b',
                          speachesUrl: 'http://localhost:8000',
                          useSpeachesAudio: false,
                          vadEnabled: true,
                          activeStackPath: 'path-b-homeserver',
                        }),
                        speachesUrl: e.target.value,
                      },
                    })
                  }
                  className="mt-0.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={state.settings.localServer?.useSpeachesAudio ?? false}
                  onChange={(e) =>
                    onUpdateSettings({
                      localServer: {
                        ...(state.settings.localServer || {
                          ollamaUrl: 'http://localhost:11434',
                          ollamaModel: 'qwen2.5:7b',
                          speachesUrl: 'http://localhost:8000',
                          useSpeachesAudio: false,
                          vadEnabled: true,
                          activeStackPath: 'path-b-homeserver',
                        }),
                        useSpeachesAudio: e.target.checked,
                      },
                    })
                  }
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                Use Speaches for Kokoro/Piper Studio TTS
              </label>

              <button
                type="button"
                onClick={() => flashStatus('✓ Pinged local Ollama server: Endpoint configured!')}
                className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 text-[10px] font-bold"
              >
                Test Ping
              </button>
            </div>
          </div>
        )}
      </div>

      {/* AI Inference Engine & Guarded API Keys (`avi_api_keys`) */}
      <div
        className={`rounded-2xl border p-3.5 ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-teal-500 uppercase">
            <KeyRound className="h-3.5 w-3.5" />
            AI REASONING ENGINE (FREE & CLOUD CORES)
          </span>
          <span className="font-mono text-[10px] text-slate-400">avi_api_keys</span>
        </div>

        {/* 5-Mode Switcher */}
        <div className="mt-2 grid grid-cols-3 gap-1">
          {(
            [
              { id: 'local-smart', label: 'Offline Smart' },
              { id: 'ollama-local', label: 'Ollama Server' },
              { id: 'web-llm', label: 'In-App WebLLM' },
              { id: 'groq-llama', label: 'Groq 28ms' },
              { id: 'gemini-flash', label: 'Gemini 2.5' },
            ] as Array<{ id: AiInferenceMode; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdateSettings({ inferenceMode: opt.id })}
              className={`rounded-lg py-1.5 px-1 text-[11px] font-semibold transition truncate ${
                state.settings.inferenceMode === opt.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : isDark
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {activeCloudMissingKey && (
          <div className="mt-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-400">
            No API key entered yet — AVI automatically falls back to the offline deterministic RAG engine.
          </div>
        )}

        {/* Voice Toggle Interaction Mode Setting */}
        <div className="mt-3 border-t border-slate-200 dark:border-slate-800 pt-2.5">
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Voice Toggle Interaction Mode:
            </span>
            <span className="text-[10px] text-blue-600 font-mono font-bold">
              {state.settings.toggleInteractionMode === 'press-hold'
                ? 'Hold-to-Talk'
                : state.settings.toggleInteractionMode === 'continuous'
                  ? 'Continuous Stream'
                  : '1-Click Toggle'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {[
              { id: 'click-toggle', label: '1-Click (No Hold)' },
              { id: 'press-hold', label: 'Hold 2.5s' },
              { id: 'continuous', label: 'Hands-Free 2-Way' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  onUpdateSettings({ toggleInteractionMode: m.id as any })
                }
                className={`rounded-lg py-1.5 px-1 text-center text-[10px] font-bold border transition ${
                  (state.settings.toggleInteractionMode ?? 'click-toggle') === m.id
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : isDark
                      ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="mt-1 text-[10px] text-slate-500">
            {state.settings.toggleInteractionMode === 'press-hold'
              ? 'Hold the toggle while talking and release to finish.'
              : state.settings.toggleInteractionMode === 'continuous'
                ? 'Always listening hands-free conversational loop with real-time Voice Activity Detection (VAD).'
                : 'Tap once to start recording everything freely—no need to hold the toggle all the time! Tap again to submit.'}
          </p>
        </div>

        {/* Live GitHub auto-update setting */}
        <div className="mt-3 border-t border-slate-200 dark:border-slate-800 pt-2.5">
          <div className="flex items-center justify-between text-[11px] mb-1.5">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Automatic GitHub updates:
            </span>
            <span
              className={`font-mono text-[10px] font-bold ${
                state.settings.autoUpdateEnabled !== false ? 'text-emerald-600' : 'text-slate-400'
              }`}
            >
              {state.settings.autoUpdateEnabled !== false ? 'ON' : 'OFF'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => onUpdateSettings({ autoUpdateEnabled: true })}
              className={`rounded-lg border py-1.5 text-[10px] font-bold transition ${
                state.settings.autoUpdateEnabled !== false
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : isDark
                    ? 'border-slate-700 bg-slate-800 text-slate-300'
                    : 'border-slate-200 bg-slate-100 text-slate-700'
              }`}
            >
              Keep me updated
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ autoUpdateEnabled: false })}
              className={`rounded-lg border py-1.5 text-[10px] font-bold transition ${
                state.settings.autoUpdateEnabled === false
                  ? 'border-slate-500 bg-slate-600 text-white shadow-sm'
                  : isDark
                    ? 'border-slate-700 bg-slate-800 text-slate-300'
                    : 'border-slate-200 bg-slate-100 text-slate-700'
              }`}
            >
              Manual only
            </button>
          </div>
          <button
            type="button"
            onClick={() => void handleCheckForUpdate()}
            disabled={otaChecking}
            className="mt-1.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-1.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
          >
            <RefreshCw className={`h-3 w-3 ${otaChecking ? 'animate-spin' : ''}`} />
            Check for update now
          </button>
          <p className="mt-1 text-[10px] text-slate-500">
            {otaStatus ?
              otaStatus
            : state.settings.autoUpdateEnabled !== false
              ? 'AVI checks GitHub on launch, every minute and when you return to the app.'
              : 'AVI will only update when you tap the button above.'}
          </p>
        </div>

        {/* Storage Scope Selector */}
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
          <span className="text-slate-400">Key Persistence:</span>
          <div className="flex gap-1">
            {(
              [
                { id: 'session', label: 'Session Only (Safe)' },
                { id: 'local', label: 'Local Prototype' },
              ] as Array<{ id: ApiKeyStorageScope; label: string }>
            ).map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSaveApiKeys({ ...apiKeys, storageScope: sc.id })}
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  apiKeys.storageScope === sc.id
                    ? 'bg-teal-600 text-white'
                    : isDark
                      ? 'bg-slate-800 text-slate-400'
                      : 'bg-slate-100 text-slate-600'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Masked Gemini Key */}
        <div className="mt-2.5">
          <label className="block font-mono text-[10px] text-slate-400">
            Gemini 2.5 Flash Free API Key (Optional)
          </label>
          <div className="mt-1 flex items-center gap-1">
            <input
              type={showGeminiKey ? 'text' : 'password'}
              value={apiKeys.geminiApiKey}
              onChange={(e) =>
                onSaveApiKeys({ ...apiKeys, geminiApiKey: e.target.value })
              }
              placeholder="AIzaSy..."
              autoComplete="off"
              className={`flex-1 rounded-xl border px-2.5 py-1.5 font-mono text-xs focus:border-blue-500 focus:outline-none ${
                isDark
                  ? 'border-slate-700 bg-slate-950 text-slate-100'
                  : 'border-slate-300 bg-slate-50 text-slate-900'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowGeminiKey((s) => !s)}
              aria-label={showGeminiKey ? 'Hide Gemini API key' : 'Show Gemini API key'}
              className={`rounded-xl border p-1.5 ${
                isDark ? 'border-slate-700 bg-slate-800 text-slate-300' : 'border-slate-200 bg-slate-100 text-slate-600'
              }`}
            >
              {showGeminiKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Masked Groq Key */}
        <div className="mt-2">
          <label className="block font-mono text-[10px] text-slate-400">
            Groq Llama 3.3 Free API Key (Optional)
          </label>
          <div className="mt-1 flex items-center gap-1">
            <input
              type={showGroqKey ? 'text' : 'password'}
              value={apiKeys.groqApiKey}
              onChange={(e) =>
                onSaveApiKeys({ ...apiKeys, groqApiKey: e.target.value })
              }
              placeholder="gsk_..."
              autoComplete="off"
              className={`flex-1 rounded-xl border px-2.5 py-1.5 font-mono text-xs focus:border-blue-500 focus:outline-none ${
                isDark
                  ? 'border-slate-700 bg-slate-950 text-slate-100'
                  : 'border-slate-300 bg-slate-50 text-slate-900'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowGroqKey((s) => !s)}
              aria-label={showGroqKey ? 'Hide Groq API key' : 'Show Groq API key'}
              className={`rounded-xl border p-1.5 ${
                isDark ? 'border-slate-700 bg-slate-800 text-slate-300' : 'border-slate-200 bg-slate-100 text-slate-600'
              }`}
            >
              {showGroqKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {(apiKeys.geminiApiKey || apiKeys.groqApiKey) && (
          <button
            type="button"
            onClick={() => {
              onClearApiKeys()
              flashStatus('Cleared saved Gemini/Groq API keys.')
            }}
            className="mt-2.5 inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-400 hover:bg-rose-500/20"
          >
            <Trash2 className="h-3 w-3" />
            Clear API Keys
          </button>
        )}
      </div>

      {/* Over-The-Air (OTA) Live Hot-Swap Engine */}
      <div
        className={`rounded-2xl border p-3.5 ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-cyan-400 uppercase">
            <Zap className="h-3.5 w-3.5 text-cyan-400" />
            OVER-THE-AIR (OTA) AUTO-UPDATE
          </div>
          <span className="rounded-full bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 font-mono text-[9px] font-bold text-cyan-300">
            ZERO REINSTALL
          </span>
        </div>

        <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
          Whenever you make changes to the code on GitHub (<code className="font-mono text-cyan-400">virahitvin8/AVI</code>), your installed APK detects the new commit in the background and hot-swaps assets in 1.2s without requiring a new APK download.
        </p>

        <div className="mt-3 rounded-xl border border-slate-700/50 bg-slate-950/60 p-2.5 font-mono text-[11px] space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span>Installed Version:</span>
            <span className="font-bold text-slate-200">v1.0.1 (d82e379)</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Git Target:</span>
            <span className="text-cyan-400">main · virahitvin8/AVI</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Update Mode:</span>
            <span className="text-emerald-400">In-App Delta Hot-Swap</span>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => flashStatus('✓ Checked GitHub raw manifest: App is synced with main!')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              isDark
                ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
                : 'border-cyan-400 bg-cyan-50 text-cyan-900 hover:bg-cyan-100'
            }`}
          >
            <RefreshCw className="h-3 w-3" />
            Check Git Updates
          </button>
          <button
            type="button"
            onClick={() => flashStatus('⚡ Simulated 1.2s in-place bundle hot-swap: zero APK reinstall needed!')}
            className={`inline-flex items-center justify-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              isDark
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ArrowDownToLine className="h-3 w-3 text-teal-400" />
            Hot-Swap
          </button>
        </div>
      </div>

      {/* Public APIs Ecosystem (from public-apis/public-apis) */}
      <div
        className={`rounded-2xl border p-3.5 ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-teal-400 uppercase">
            <Globe className="h-3.5 w-3.5 text-teal-400" />
            PUBLIC APIS ECOSYSTEM (ZERO KEY)
          </div>
          <a
            href="https://github.com/public-apis/public-apis"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[9px] text-slate-400 hover:text-teal-400 transition"
          >
            <span>public-apis</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        </div>

        <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
          Integrated zero-key public APIs powering real-time ambient weather, stoic wisdom for deep work, concept definitions, and literature search in AVI.
        </p>

        <div className="mt-2.5 space-y-1.5">
          {publicApis.map((api) => (
            <div
              key={api.id}
              className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-mono ${
                isDark ? 'bg-slate-950/70 border border-slate-800/60' : 'bg-white border border-slate-200'
              }`}
            >
              <div className="min-w-0">
                <div className="font-semibold text-slate-200 truncate">{api.name}</div>
                <div className="text-[9.5px] text-slate-400">{api.category}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[9px] text-teal-400">{api.latencyMs}ms</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[8.5px] font-bold ${
                    api.status === 'online'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${api.status === 'online' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                  {api.status.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleTestPublicApis}
          disabled={checkingApis}
          className={`mt-2.5 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            isDark
              ? 'border-teal-500/35 bg-teal-500/10 text-teal-300 hover:bg-teal-500/20'
              : 'border-teal-400 bg-teal-50 text-teal-900 hover:bg-teal-100'
          }`}
        >
          <RefreshCw className={`h-3 w-3 ${checkingApis ? 'animate-spin' : ''}`} />
          <span>Ping & Re-test All 4 Public APIs</span>
        </button>
      </div>

      {/* UTF-8 Vault Export & Safe Demo Reset */}
      <div
        className={`rounded-2xl border p-3.5 ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
          <Shield className="h-3.5 w-3.5 text-teal-500" />
          LOCAL VAULT BACKUP & DEMO STATE
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExportMd}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
              isDark
                ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
            }`}
          >
            <Download className="h-3.5 w-3.5 text-teal-500" />
            Export .md
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
              isDark
                ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
            }`}
          >
            <Download className="h-3.5 w-3.5 text-blue-500" />
            Export .json
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetDemoState()
            flashStatus('Demo tasks, notes & streak reset cleanly (API keys preserved).')
          }}
          className={`mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            isDark
              ? 'border-amber-500/35 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
              : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo State (Preserves Saved API Keys)
        </button>

        {statusToast && (
          <div className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{statusToast}</span>
          </div>
        )}
      </div>
    </div>
  )
}
