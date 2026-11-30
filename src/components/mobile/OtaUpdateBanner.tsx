import React, { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDownToLine, CheckCircle2, RefreshCw, Sparkles, X } from 'lucide-react'
import type { ThemeMode } from '../../types/personalOs'
import {
  applyPendingOtaUpdate,
  formatOtaTimestamp,
  startOtaAutoChecker,
  type OtaCheckResult,
} from '../../engine/otaUpdater'

interface OtaUpdateBannerProps {
  theme: ThemeMode
  enabled?: boolean
  onVersionResolved?: (info: { version: string; commit: string }) => void
}

/**
 * Global, always-on auto-updater for the installed app.
 * It checks GitHub on launch, every minute, and whenever the phone comes back
 * to the app — then offers a one-tap hot reload into the newest build.
 */
export function OtaUpdateBanner({
  theme,
  enabled = true,
  onVersionResolved,
}: OtaUpdateBannerProps) {
  const isDark = theme === 'dark'
  const [result, setResult] = useState<OtaCheckResult | null>(null)
  const [checkedAt, setCheckedAt] = useState<string | null>(null)
  const [applying, setApplying] = useState(false)
  const [dismissed, setDismissed] = useState<string | null>(null)

  const handleResult = useCallback(
    (next: OtaCheckResult) => {
      setResult(next)
      setCheckedAt(new Date().toISOString())
      onVersionResolved?.({
        version: next.installedVersion,
        commit: next.installedCommit,
      })
    },
    [onVersionResolved],
  )

  useEffect(() => {
    if (!enabled) return
    return startOtaAutoChecker(handleResult)
  }, [enabled, handleResult])

  const handleApply = async () => {
    if (applying) return
    setApplying(true)
    await applyPendingOtaUpdate(result?.manifest ?? null)
  }

  const manifest = result?.manifest ?? null
  const visible =
    enabled &&
    Boolean(result?.updateAvailable) &&
    Boolean(manifest) &&
    dismissed !== manifest?.commit

  const releaseNote = manifest?.changelog?.trim() || 'Fresh improvements are ready.'

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -22, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -18, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="fixed inset-x-0 top-3 z-[70] mx-auto flex w-[min(94vw,540px)] items-start gap-3 rounded-2xl border p-3 shadow-2xl backdrop-blur-2xl"
          style={{
            borderColor: isDark ? 'rgba(56,189,248,0.42)' : 'rgba(37,99,235,0.35)',
            background: isDark
              ? 'linear-gradient(135deg, rgba(2,6,23,0.94), rgba(15,23,42,0.88))'
              : 'linear-gradient(135deg, rgba(255,255,255,0.96), rgba(239,246,255,0.9))',
            boxShadow: isDark
              ? '0 22px 60px -20px rgba(14,165,233,0.65)'
              : '0 22px 60px -22px rgba(37,99,235,0.5)',
          }}
          role="status"
          aria-live="polite"
        >
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/35">
            <Sparkles className="h-4.5 w-4.5" />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[13px] font-extrabold tracking-tight">
                New AVI build is live
              </span>
              <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-600">
                v{manifest?.version} · build {manifest?.buildNumber}
              </span>
            </div>

            <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-slate-500 dark:text-slate-400">
              {releaseNote}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleApply()}
                disabled={applying}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-md shadow-blue-600/30 transition hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60"
              >
                {applying ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                )}
                {applying ? 'Installing…' : 'Update now'}
              </button>

              <a
                href={manifest?.apkUrl || 'https://github.com/virahitvin8/AVI/releases/latest'}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  isDark
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ArrowDownToLine className="h-3 w-3" />
                Get APK
              </a>

              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                checked {formatOtaTimestamp(checkedAt)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDismissed(manifest?.commit ?? null)}
            aria-label="Dismiss update notice"
            className={`rounded-lg p-1 transition ${
              isDark ? 'text-slate-500 hover:bg-slate-800' : 'text-slate-400 hover:bg-slate-100'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
