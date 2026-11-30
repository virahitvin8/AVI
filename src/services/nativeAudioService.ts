import { Capacitor } from '@capacitor/core'
import { SpeechSynthesis } from '@capgo/capacitor-speech-synthesis'

export interface NativeAudioOptions {
  rate?: number
  pitch?: number
  volume?: number
  language?: string
  speachesUrl?: string
  useSpeaches?: boolean
  onStart?: () => void
  onEnd?: () => void
  onError?: (err: unknown) => void
}

let activeAudioElement: HTMLAudioElement | null = null

/**
 * Checks if a string contains Telugu Unicode characters
 */
export function hasTeluguScript(text: string): boolean {
  return /[\u0C00-\u0C7F]/.test(text)
}

/**
 * Resolves the appropriate voice locale for the utterance
 */
export function resolveSpeechLocale(text: string, preferredLocale?: string): string {
  if (preferredLocale && preferredLocale !== 'auto') {
    return preferredLocale
  }
  return hasTeluguScript(text) ? 'te-IN' : 'en-IN'
}

/**
 * Speaks text using the 100% free open-source audio pipeline:
 * 1. Speaches AI Server (if configured in Path B: Kokoro / Piper ONNX)
 * 2. Native Android TTS via @capgo/capacitor-speech-synthesis (Path A: zero weight, zero cost)
 * 3. Browser Web Speech API fallback (Vite preview / Desktop)
 */
export async function speakNativeText(
  text: string,
  options?: NativeAudioOptions,
): Promise<void> {
  stopNativeText()

  const trimmed = text.trim()
  if (!trimmed) {
    options?.onEnd?.()
    return
  }

  const locale = resolveSpeechLocale(trimmed, options?.language)
  const rate = options?.rate ?? 1.0
  const pitch = options?.pitch ?? 1.0
  const volume = options?.volume ?? 1.0

  // 1. Path B: Speaches AI Local Home Server (faster-whisper + Kokoro / Piper)
  if (options?.useSpeaches && options?.speachesUrl) {
    try {
      options.onStart?.()
      const cleanUrl = options.speachesUrl.replace(/\/+$/, '')
      const voice = hasTeluguScript(trimmed) ? 'vits-te' : 'kokoro'
      const res = await fetch(`${cleanUrl}/v1/audio/speech`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: trimmed,
          model: voice,
          voice: voice,
          speed: rate,
        }),
      })

      if (res.ok) {
        const blob = await res.blob()
        const audioUrl = URL.createObjectURL(blob)
        const audio = new Audio(audioUrl)
        activeAudioElement = audio
        audio.onended = () => {
          URL.revokeObjectURL(audioUrl)
          activeAudioElement = null
          options.onEnd?.()
        }
        audio.onerror = () => {
          URL.revokeObjectURL(audioUrl)
          activeAudioElement = null
          fallbackToNativeOrWebSpeech(trimmed, locale, rate, pitch, volume, options)
        }
        await audio.play()
        return
      }
    } catch {
      // Fall through to native TTS
    }
  }

  // 2. Path A: Native Android Device TTS via @capgo/capacitor-speech-synthesis
  await fallbackToNativeOrWebSpeech(trimmed, locale, rate, pitch, volume, options)
}

async function fallbackToNativeOrWebSpeech(
  text: string,
  locale: string,
  rate: number,
  pitch: number,
  volume: number,
  options?: NativeAudioOptions,
): Promise<void> {
  const isNative = Capacitor.isNativePlatform()

  if (isNative) {
    try {
      options?.onStart?.()
      await SpeechSynthesis.speak({
        text,
        language: locale,
        rate,
        pitch,
        volume,
        queueStrategy: 'Flush',
      })
      options?.onEnd?.()
      return
    } catch {
      // Fallback to web speech if plugin fails on certain emulators
    }
  }

  // 3. Web Speech API Fallback
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      utter.lang = locale
      utter.rate = rate
      utter.pitch = pitch
      utter.volume = volume

      utter.onstart = () => options?.onStart?.()
      utter.onend = () => options?.onEnd?.()
      utter.onerror = (err) => {
        options?.onError?.(err)
        options?.onEnd?.()
      }

      window.speechSynthesis.speak(utter)
      return
    } catch (e) {
      options?.onError?.(e)
      options?.onEnd?.()
      return
    }
  }

  options?.onEnd?.()
}

/**
 * Cancels all playing speech across native Android, Speaches audio, and Web Speech
 */
export function stopNativeText(): void {
  if (activeAudioElement) {
    try {
      activeAudioElement.pause()
      activeAudioElement = null
    } catch {
      // Ignore
    }
  }

  if (Capacitor.isNativePlatform()) {
    try {
      SpeechSynthesis.cancel().catch(() => {})
    } catch {
      // Ignore
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      // Ignore
    }
  }
}

/**
 * Voice Activity Detector (VAD) using Web Audio API energy analysis.
 * Replaces heavy external servers with on-device speech boundary detection
 * for the 100% free hands-free 2-way duplex loop.
 */
export class VoiceActivityDetector {
  private audioContext: AudioContext | null = null
  private mediaStream: MediaStream | null = null
  private analyser: AnalyserNode | null = null
  private checkInterval: number | null = null
  private isSpeaking = false
  private silenceStartTime: number | null = null

  private onSpeechStart?: () => void
  private onSpeechEnd?: () => void
  private silenceTimeoutMs: number
  private energyThreshold: number

  constructor(options?: {
    silenceTimeoutMs?: number
    energyThreshold?: number
    onSpeechStart?: () => void
    onSpeechEnd?: () => void
  }) {
    this.silenceTimeoutMs = options?.silenceTimeoutMs ?? 1800
    this.energyThreshold = options?.energyThreshold ?? 0.035
    this.onSpeechStart = options?.onSpeechStart
    this.onSpeechEnd = options?.onSpeechEnd
  }

  async start(): Promise<boolean> {
    this.stop()
    try {
      if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        return false
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      })
      this.mediaStream = stream

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.audioContext = new AudioCtx()
      const source = this.audioContext.createMediaStreamSource(stream)
      this.analyser = this.audioContext.createAnalyser()
      this.analyser.fftSize = 512
      source.connect(this.analyser)

      const buffer = new Float32Array(this.analyser.fftSize)

      this.checkInterval = window.setInterval(() => {
        if (!this.analyser) return
        this.analyser.getFloatTimeDomainData(buffer)

        // Calculate Root Mean Square (RMS) energy
        let sum = 0
        for (let i = 0; i < buffer.length; i++) {
          sum += buffer[i] * buffer[i]
        }
        const rms = Math.sqrt(sum / buffer.length)
        const now = Date.now()

        if (rms > this.energyThreshold) {
          if (!this.isSpeaking) {
            this.isSpeaking = true
            this.onSpeechStart?.()
          }
          this.silenceStartTime = null
        } else {
          if (this.isSpeaking) {
            if (!this.silenceStartTime) {
              this.silenceStartTime = now
            } else if (now - this.silenceStartTime >= this.silenceTimeoutMs) {
              this.isSpeaking = false
              this.silenceStartTime = null
              this.onSpeechEnd?.()
            }
          }
        }
      }, 100)

      return true
    } catch {
      return false
    }
  }

  stop(): void {
    if (this.checkInterval !== null) {
      clearInterval(this.checkInterval)
      this.checkInterval = null
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop())
      this.mediaStream = null
    }
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close().catch(() => {})
      this.audioContext = null
    }
    this.analyser = null
    this.isSpeaking = false
    this.silenceStartTime = null
  }
}
