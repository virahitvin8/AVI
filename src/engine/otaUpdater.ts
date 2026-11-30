/**
 * AVI Live OTA Updater
 * --------------------
 * The installed Android app loads its web layer from the published site
 * (see `capacitor.config.json` -> `server.url`). That means every push to
 * GitHub ships straight to phones without a reinstall. This module adds the
 * client side of that loop:
 *
 *  1. Poll `public/ota-manifest.json` (refreshed by CI on every push).
 *  2. Compare build number / semantic version / commit SHA with the installed one.
 *  3. Surface the update, clear stale caches and reload into the new bundle.
 *  4. Remember the applied build so the banner stops nagging until the next push.
 */

export interface OtaManifest {
  appId: string
  appName: string
  version: string
  buildNumber: number
  commit: string
  releaseChannel: string
  updatedAt: string
  bundleUrl?: string
  apkUrl?: string
  rawAssetsUrl?: string
  changelog: string
  minAppVersion: string
  requiresApkReinstall: boolean
  deltaUpdates?: {
    enabled: boolean
    strategy: string
    zeroReinstall: boolean
  }
}

export type OtaUpdateStatus =
  | 'idle'
  | 'checking'
  | 'update-available'
  | 'downloading'
  | 'applied'
  | 'up-to-date'
  | 'error'

export interface OtaState {
  status: OtaUpdateStatus
  currentCommit: string
  currentVersion: string
  remoteManifest: OtaManifest | null
  progress: number
  lastCheckedAt: string | null
  error: string | null
  autoCheckEnabled: boolean
}

export interface OtaCheckResult {
  updateAvailable: boolean
  manifest: OtaManifest | null
  installedVersion: string
  installedCommit: string
  error?: string
}

/* ------------------------------------------------------------------ */
/* Build identity                                                      */
/* ------------------------------------------------------------------ */

/** Version of the bundled fallback build. Kept in sync with `ota-manifest.json`. */
export const BASE_LOCAL_COMMIT = 'v1.0.7'
export const BASE_LOCAL_VERSION = '1.0.7'
export const BASE_LOCAL_BUILD = 8

export const OTA_APP_ID = 'com.virahitvin8.avi'
export const OTA_STORAGE_KEY = 'avi_ota_installed_commit'
export const OTA_STORAGE_VER_KEY = 'avi_ota_installed_version'
export const OTA_STORAGE_BUILD_KEY = 'avi_ota_installed_build'

export const OTA_REPO = 'virahitvin8/AVI'
export const OTA_BRANCH = 'main'

export const OTA_MANIFEST_URL = `https://raw.githubusercontent.com/${OTA_REPO}/${OTA_BRANCH}/public/ota-manifest.json`
export const OTA_RELEASES_URL = `https://github.com/${OTA_REPO}/releases/latest`
export const OTA_APK_URL = `https://github.com/${OTA_REPO}/releases/latest/download/avi-latest-android-debug.apk`

/** Poll cadence while the app is open. */
export const OTA_POLL_INTERVAL_MS = 60_000

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function readLocal(key: string): string | null {
  try {
    if (typeof window === 'undefined') return null
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeLocal(key: string, value: string): void {
  try {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(key, value)
  } catch {
    // Storage may be unavailable (private mode / quota) — updates still work.
  }
}

/** Numeric-aware comparison of dotted versions. Returns 1, 0 or -1. */
export function compareVersions(a: string, b: string): number {
  const normalize = (value: string) =>
    value
      .trim()
      .replace(/^v/i, '')
      .split(/[.+-]/)
      .filter((part) => part !== '')
      .map((part) => {
        const numeric = Number.parseInt(part, 10)
        return Number.isNaN(numeric) ? 0 : numeric
      })

  const left = normalize(a)
  const right = normalize(b)
  const length = Math.max(left.length, right.length)

  for (let i = 0; i < length; i += 1) {
    const l = left[i] ?? 0
    const r = right[i] ?? 0
    if (l > r) return 1
    if (l < r) return -1
  }
  return 0
}

export function getInstalledOtaInfo(): {
  commit: string
  version: string
  buildNumber: number
} {
  const buildRaw = readLocal(OTA_STORAGE_BUILD_KEY)
  const parsedBuild = buildRaw ? Number.parseInt(buildRaw, 10) : BASE_LOCAL_BUILD
  return {
    commit: readLocal(OTA_STORAGE_KEY) || BASE_LOCAL_COMMIT,
    version: readLocal(OTA_STORAGE_VER_KEY) || BASE_LOCAL_VERSION,
    buildNumber: Number.isNaN(parsedBuild) ? BASE_LOCAL_BUILD : parsedBuild,
  }
}

export function saveInstalledOtaInfo(
  commit: string,
  version: string,
  buildNumber?: number,
): void {
  writeLocal(OTA_STORAGE_KEY, commit)
  writeLocal(OTA_STORAGE_VER_KEY, version)
  if (typeof buildNumber === 'number') {
    writeLocal(OTA_STORAGE_BUILD_KEY, String(buildNumber))
  }
}

/**
 * Decides whether a remote manifest is newer than what is installed.
 * Build number wins when it is trustworthy, then semantic version, then commit.
 */
export function isManifestNewer(
  installed: { version: string; buildNumber: number; commit: string },
  manifest: OtaManifest,
): boolean {
  if (manifest.appId && manifest.appId !== OTA_APP_ID) return false

  if (
    Number.isFinite(manifest.buildNumber) &&
    Number.isFinite(installed.buildNumber) &&
    manifest.buildNumber > installed.buildNumber
  ) {
    return true
  }

  const versionOrder = compareVersions(manifest.version, installed.version)
  if (versionOrder > 0) return true
  if (versionOrder < 0) return false

  return Boolean(manifest.commit) && manifest.commit !== installed.commit
}

export function formatOtaTimestamp(iso: string | null): string {
  if (!iso) return 'never'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'unknown'
  return date.toLocaleString()
}

/* ------------------------------------------------------------------ */
/* Network                                                             */
/* ------------------------------------------------------------------ */

export async function fetchRemoteManifest(): Promise<{
  manifest: OtaManifest | null
  error?: string
}> {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12_000)
    const res = await fetch(`${OTA_MANIFEST_URL}?t=${Date.now()}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    clearTimeout(timeout)

    if (!res.ok) {
      return { manifest: null, error: `Manifest unreachable (HTTP ${res.status})` }
    }
    const manifest = (await res.json()) as OtaManifest
    if (!manifest || typeof manifest.version !== 'string') {
      return { manifest: null, error: 'Manifest format invalid' }
    }
    return { manifest }
  } catch (err: unknown) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'Update check timed out'
        : err instanceof Error
          ? err.message
          : String(err)
    return { manifest: null, error: message }
  }
}

export async function checkRemoteOtaUpdate(): Promise<OtaCheckResult> {
  const installed = getInstalledOtaInfo()
  const { manifest, error } = await fetchRemoteManifest()

  if (!manifest) {
    return {
      updateAvailable: false,
      manifest: null,
      installedVersion: installed.version,
      installedCommit: installed.commit,
      error,
    }
  }

  return {
    updateAvailable: isManifestNewer(installed, manifest),
    manifest,
    installedVersion: installed.version,
    installedCommit: installed.commit,
  }
}

/**
 * Applies a pending update: drops cached asset copies, records the new build
 * and reloads the web layer so the freshly deployed bundle takes over.
 */
export async function applyPendingOtaUpdate(
  manifest: OtaManifest | null,
): Promise<void> {
  try {
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys()
      await Promise.all(keys.map((key) => caches.delete(key)))
    }
  } catch {
    // Cache API unavailable — a plain reload still revalidates assets.
  }

  if (manifest) {
    saveInstalledOtaInfo(manifest.commit, manifest.version, manifest.buildNumber)
  }

  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href)
    url.searchParams.set('ota', String(Date.now()))
    window.location.replace(url.toString())
  }
}

/**
 * Background checker: polls on an interval, when the app becomes visible and
 * when the native layer fires `resume`. Returns a disposer.
 */
export function startOtaAutoChecker(
  onResult: (result: OtaCheckResult) => void,
  intervalMs: number = OTA_POLL_INTERVAL_MS,
): () => void {
  let disposed = false
  let timer: number | null = null

  const run = async () => {
    if (disposed) return
    const result = await checkRemoteOtaUpdate()
    if (!disposed) onResult(result)
  }

  const handleVisibility = () => {
    if (document.visibilityState === 'visible') void run()
  }

  void run()
  timer = window.setInterval(() => void run(), intervalMs)
  document.addEventListener('visibilitychange', handleVisibility)
  window.addEventListener('online', handleVisibility)
  window.addEventListener('avi:native-resume', handleVisibility)

  return () => {
    disposed = true
    if (timer !== null) window.clearInterval(timer)
    document.removeEventListener('visibilitychange', handleVisibility)
    window.removeEventListener('online', handleVisibility)
    window.removeEventListener('avi:native-resume', handleVisibility)
  }
}
