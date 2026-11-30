import { describe, expect, it } from 'vitest'
import {
  hasTeluguScript,
  resolveSpeechLocale,
  VoiceActivityDetector,
} from '../../services/nativeAudioService'

describe('AVI 100% Free Open-Source Native Audio & VAD Service', () => {
  it('accurately identifies Telugu Unicode characters vs English', () => {
    expect(hasTeluguScript('నేను రేపు కాలేజ్‌కి వెళ్ళాలి')).toBe(true)
    expect(hasTeluguScript('Hey AVI, good morning!')).toBe(false)
    expect(hasTeluguScript('AVI, ఈరోజు Python నేర్చుకుంటాను')).toBe(true)
  })

  it('resolves correct locale between te-IN and en-IN based on script analysis', () => {
    expect(resolveSpeechLocale('నమస్కారం, AVI!')).toBe('te-IN')
    expect(resolveSpeechLocale('Let us focus on software architecture.')).toBe('en-IN')
    expect(resolveSpeechLocale('Explicit user choice', 'en-US')).toBe('en-US')
  })

  it('instantiates VoiceActivityDetector with custom silence thresholds', () => {
    const vad = new VoiceActivityDetector({
      silenceTimeoutMs: 1500,
      energyThreshold: 0.04,
    })
    expect(vad).toBeDefined()
    // vad.stop() safely cleans up when not running
    expect(() => vad.stop()).not.toThrow()
  })
})
