import { describe, expect, it } from 'vitest'
import {
  analyzeHumanEmotion,
  generateHumanVoiceResponse,
} from '../emotionalIntelligence'

describe('AVI Emotional Intelligence & Two-Way Conversational Engine', () => {
  it('detects stressed emotional cues accurately in English and Telugu', () => {
    const resEn = analyzeHumanEmotion("I'm feeling so stressed with college deadlines")
    expect(resEn.emotion).toBe('stressed')
    expect(resEn.sentiment).toBe('negative')
    expect(resEn.triggerWords).toContain('stress')

    const resTe = analyzeHumanEmotion('నాకు చాలా టెన్షన్ గా ఉంది')
    expect(resTe.emotion).toBe('stressed')
  })

  it('detects excited and celebratory cues', () => {
    const res = analyzeHumanEmotion('Yes! I completed my final assignment! Awesome!')
    expect(res.emotion).toBe('excited')
    expect(res.sentiment).toBe('positive')
  })

  it('detects fatigue and recommends gentle recovery speech rate', async () => {
    const res = analyzeHumanEmotion('I am feeling so drained and exhausted today')
    expect(res.emotion).toBe('fatigued')

    const response = await generateHumanVoiceResponse({
      utterance: 'I am feeling so drained and exhausted today',
      persona: 'empathetic-friend',
    })
    expect(response.emotion).toBe('fatigued')
    expect(response.suggestedSpeechRate).toBeLessThanOrEqual(0.95)
    expect(response.reply).toBeDefined()
  })

  it('provides warm empathetic responses for conversational banter', async () => {
    const res = await generateHumanVoiceResponse({
      utterance: 'How are you doing today AVI?',
      persona: 'jarvis',
    })
    expect(res.reply).toContain('feeling great')
    expect(res.suggestedPitch).toBeGreaterThanOrEqual(1.0)
  })
})
