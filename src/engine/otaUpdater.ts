export interface OtaManifest {
  appId: string
  appName: string
  version: string
  buildNumber: number
  commit: string
  releaseChannel: string
  updatedAt: string
  bundleUrl: string
  rawAssetsUrl: string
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

export const BASE_LOCAL_COMMIT = 'd82e379'
export const BASE_LOCAL_VERSION = '1.0.0'
export const OTA_STORAGE_KEY = 'avi_ota_installed_commit'
export const OTA_STORAGE_VER_KEY = 'avi_ota_installed_version'
export const OTA_MANIFEST_URL =
  'https://raw.githubusercontent.com/virahitvin8/AVI/main/public/ota-manifest.json'

export function getInstalledOtaInfo(): { commit: string; version: string } {
  if (typeof window === 'undefined') {
    return { commit: BASE_LOCAL_COMMIT, version: BASE_LOCAL_VERSION }
  }
  const commit = localStorage.getItem(OTA_STORAGE_KEY) || BASE_LOCAL_COMMIT
  const version = localStorage.getItem(OTA_STORAGE_VER_KEY) || BASE_LOCAL_VERSION
  return { commit, version }
}

export async function checkRemoteOtaUpdate(): Promise<{
  updateAvailable: boolean
  manifest: OtaManifest | null
  error?: string
}> {
  const current = getInstalledOtaInfo()
  try {
    const res = await fetch(`${OTA_MANIFEST_URL}?t=${Date.now()}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) {
      // Local fallback manifest simulation
      return {
        updateAvailable: false,
        manifest: null,
        error: `HTTP ${res.status}: manifest unreachable`,
      }
    }
    const manifest = (await res.json()) as OtaManifest
    const isNewer =
      manifest.commit !== current.commit || manifest.version !== current.version

    return {
      updateAvailable: isNewer,
      manifest,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return {
      updateAvailable: false,
      manifest: null,
      error: msg,
    }
  }
}

export function saveInstalledOtaInfo(commit: string, version: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(OTA_STORAGE_KEY, commit)
    localStorage.setItem(OTA_STORAGE_VER_KEY, version)
  }
}
