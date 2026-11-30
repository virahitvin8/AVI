import { describe, expect, it } from 'vitest'
import {
  BASE_LOCAL_BUILD,
  BASE_LOCAL_VERSION,
  compareVersions,
  formatOtaTimestamp,
  isManifestNewer,
  type OtaManifest,
} from '../otaUpdater'

function manifest(overrides: Partial<OtaManifest> = {}): OtaManifest {
  return {
    appId: 'com.virahitvin8.avi',
    appName: 'AVI',
    version: BASE_LOCAL_VERSION,
    buildNumber: BASE_LOCAL_BUILD,
    commit: 'abc1234',
    releaseChannel: 'production',
    updatedAt: '2026-12-01T00:00:00.000Z',
    changelog: 'test',
    minAppVersion: '1.0.0',
    requiresApkReinstall: false,
    ...overrides,
  }
}

const installed = {
  version: BASE_LOCAL_VERSION,
  buildNumber: BASE_LOCAL_BUILD,
  commit: 'v1.1.0',
}

describe('compareVersions', () => {
  it('orders dotted versions numerically', () => {
    expect(compareVersions('1.2.0', '1.10.0')).toBe(-1)
    expect(compareVersions('2.0.0', '1.9.9')).toBe(1)
    expect(compareVersions('v1.1.0', '1.1.0')).toBe(0)
  })

  it('treats missing segments as zero', () => {
    expect(compareVersions('1.1', '1.1.0')).toBe(0)
    expect(compareVersions('1.1.1', '1.1')).toBe(1)
  })
})

describe('isManifestNewer', () => {
  it('detects a newer build number', () => {
    expect(isManifestNewer(installed, manifest({ buildNumber: 8 }))).toBe(true)
  })

  it('detects a newer semantic version even with the same build', () => {
    expect(isManifestNewer(installed, manifest({ version: '1.2.0' }))).toBe(true)
  })

  it('detects a new commit on the same version and build', () => {
    expect(isManifestNewer(installed, manifest({ commit: 'def5678' }))).toBe(true)
  })

  it('reports no update when everything matches', () => {
    expect(isManifestNewer(installed, manifest({ commit: 'v1.1.0' }))).toBe(false)
  })

  it('ignores manifests for a different app id', () => {
    expect(
      isManifestNewer(installed, manifest({ appId: 'com.other.app', buildNumber: 99 })),
    ).toBe(false)
  })
})

describe('formatOtaTimestamp', () => {
  it('handles missing and invalid values', () => {
    expect(formatOtaTimestamp(null)).toBe('never')
    expect(formatOtaTimestamp('not-a-date')).toBe('unknown')
  })
})
