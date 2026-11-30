import type {
  AviApiKeys,
  AviTask,
  HumanEmotionState,
  PersonaMode,
} from '../types/personalOs'

export interface EmotionalAnalysis {
  emotion: HumanEmotionState
  confidence: number
  triggerWords: string[]
  sentiment: 'positive' | 'neutral' | 'negative' | 'mixed'
}

export interface HumanVoiceResponse {
  reply: string
  emotion: HumanEmotionState
  suggestedSpeechRate: number
  suggestedPitch: number
  engineUsed: string
}

/**
 * Detects human emotion, tone, and sentiment from the user's spoken utterance.
 * Works seamlessly across English, Telugu, and Tenglish.
 */
export function analyzeHumanEmotion(utterance: string): EmotionalAnalysis {
  const text = utterance.toLowerCase().trim()
  if (!text) {
    return { emotion: 'neutral', confidence: 0.5, triggerWords: [], sentiment: 'neutral' }
  }

  // 1. Fatigued / Low Energy cues
  const fatiguePatterns = [
    'exhausted', 'sleepy', 'drained', 'no energy', 'lazy', 'bored', 'sick', 'headache',
    'drowsy', 'give up', 'need sleep', 'need break', 'rest', 'అలసిపోయాను', 'నిద్ర', 'విశ్రాంతి',
  ]
  const matchedFatigue = fatiguePatterns.filter((w) => text.includes(w))
  if (matchedFatigue.length > 0) {
    return {
      emotion: 'fatigued',
      confidence: 0.85,
      triggerWords: matchedFatigue,
      sentiment: 'negative',
    }
  }

  // 2. Stressed / Overwhelmed / Anxious cues
  const stressPatterns = [
    'stress', 'stressed', 'tired', 'overwhelm', 'overwhelmed', 'burnout',
    'pressure', 'deadline', 'late', 'panic', 'scared', 'fail', 'failing', 'hard',
    'heavy', 'cant do this', "can't focus", 'anxious', 'worried', 'mess', 'hate',
    'టెన్షన్', 'భయం', 'అలసట', 'కష్టం', 'బాధ', 'ఓర్పు', 'కాలేజ్ ప్రెషర్',
  ]
  const matchedStress = stressPatterns.filter((w) => text.includes(w))
  if (matchedStress.length > 0) {
    return {
      emotion: 'stressed',
      confidence: Math.min(0.95, 0.65 + matchedStress.length * 0.15),
      triggerWords: matchedStress,
      sentiment: 'negative',
    }
  }

  // 3. Excited / Victorious / Happy cues
  const excitedPatterns = [
    'yes', 'yay', 'great', 'awesome', 'completed', 'finished', 'did it', 'happy',
    'let\'s go', 'lets go', 'excited', 'won', 'proud', 'energy', 'super', 'cool',
    'wow', 'love this', 'బాగుంది', 'సూపర్', 'సంతోషం', 'గెలిచాను', 'ఐపోయింది',
  ]
  const matchedExcited = excitedPatterns.filter((w) => text.includes(w))
  if (matchedExcited.length > 0) {
    return {
      emotion: 'excited',
      confidence: Math.min(0.98, 0.7 + matchedExcited.length * 0.15),
      triggerWords: matchedExcited,
      sentiment: 'positive',
    }
  }

  // 4. Reflective / Thoughtful / Second Brain cues
  const reflectivePatterns = [
    'why', 'what if', 'future', 'identity', 'life', 'meaning', 'purpose', 'think',
    'philosophy', 'stoic', 'growth', 'habit', 'reading', 'book', 'mindset',
    'ఎందుకు', 'ఎలా', 'భవిష్యత్తు', 'ఆలోచన', 'జ్ఞానం',
  ]
  const matchedReflective = reflectivePatterns.filter((w) => text.includes(w))
  if (matchedReflective.length > 0) {
    return {
      emotion: 'reflective',
      confidence: 0.8,
      triggerWords: matchedReflective,
      sentiment: 'neutral',
    }
  }

  // 5. Curious / Inquisitive
  const curiousPatterns = [
    'how', 'explain', 'teach', 'tell me', 'define', 'what is', 'meaning', 'who',
    'ఏమిటి', 'చెప్పు', 'వివరించు',
  ]
  const matchedCurious = curiousPatterns.filter((w) => text.includes(w))
  if (matchedCurious.length > 0) {
    return {
      emotion: 'curious',
      confidence: 0.75,
      triggerWords: matchedCurious,
      sentiment: 'neutral',
    }
  }

  return { emotion: 'neutral', confidence: 0.6, triggerWords: [], sentiment: 'neutral' }
}

/**
 * Builds the empathetic prompt for Cloud LLMs (Gemini / Groq)
 */
function buildEmotionalPersonaPrompt(persona: PersonaMode, emotion: HumanEmotionState): string {
  const personaGuide = {
    'jarvis': 'You are JARVIS-AVI: highly intelligent, crisp, witty, tactical, loyal, and proactive like Tony Stark\'s JARVIS.',
    'empathetic-friend': 'You are AVI: a deeply caring, warm, human best friend who listens without judgment, validates emotions, and brings genuine comfort.',
    'stoic-mentor': 'You are AVI: a grounded, disciplined mentor with Marcus Aurelius stoic wisdom, inspiring daily habits and calm action.',
    'zen-guide': 'You are AVI: a calm, mindful meditation guide who speaks with serene pacing, deep breaths, and gentle perspective.',
  }[persona]

  return `${personaGuide}
The user is speaking to you via two-way live voice on their mobile phone.
Detected user emotional state: ${emotion.toUpperCase()}.
CRITICAL INSTRUCTIONS:
1. Speak naturally like a living human in 1 to 3 short sentences (maximum 35 words).
2. Directly acknowledge and resonate with their emotion before jumping into solutions.
3. If the user is stressed or tired: provide emotional warmth, slow down, reassure them that they are doing great, and remove pressure.
4. If the user is excited: celebrate enthusiastically with authentic human joy.
5. If they speak in Telugu or Tenglish, reply in warm natural Telugu or Tenglish. Otherwise reply in natural English.
6. Do NOT sound like a robotic FAQ or assistant. Use human conversational nuance, light humor where fitting, and genuine warmth.
Respond ONLY with the exact text to speak aloud.`
}

/**
 * Generates an emotionally intelligent, human-like response.
 * Uses Gemini or Groq if API keys are available; falls back to an expressive local emotional engine.
 */
export async function generateHumanVoiceResponse({
  utterance,
  persona = 'empathetic-friend',
  apiKeys,
  tasks = [],
  streakDays = 3,
  weatherSummary = '28°C clear skies',
}: {
  utterance: string
  persona?: PersonaMode
  apiKeys?: AviApiKeys
  tasks?: AviTask[]
  streakDays?: number
  weatherSummary?: string
}): Promise<HumanVoiceResponse> {
  const analysis = analyzeHumanEmotion(utterance)
  const text = utterance.toLowerCase().trim()

  const geminiKey = apiKeys?.geminiApiKey?.trim() || (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || ''
  const groqKey = apiKeys?.groqApiKey?.trim() || (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_API_KEY) || ''

  // 1. Check Cloud AI (Gemini Flash / Groq) if key is present
  if (geminiKey) {
    try {
      const systemPrompt = buildEmotionalPersonaPrompt(persona, analysis.emotion)
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          signal: AbortSignal.timeout(3500),
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `${systemPrompt}\n\nUser Context:\nActive tasks: ${tasks.length}, Habit streak: ${streakDays} days, Weather: ${weatherSummary}.\nUser said: "${utterance}"`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: analysis.emotion === 'stressed' ? 0.3 : 0.6,
              maxOutputTokens: 120,
            },
          }),
        },
      )
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
        }
        const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        if (replyText) {
          return {
            reply: replyText.replace(/^["']|["']$/g, ''),
            emotion: analysis.emotion,
            suggestedSpeechRate: analysis.emotion === 'stressed' || analysis.emotion === 'fatigued' ? 0.94 : 1.04,
            suggestedPitch: analysis.emotion === 'excited' ? 1.08 : 1.0,
            engineUsed: 'Google Gemini Flash Live (Emotional Intelligence)',
          }
        }
      }
    } catch {}
  }

  // 2. Groq Qwen/Llama ultra-low latency fallback if Groq key is present
  if (groqKey) {
    try {
      const systemPrompt = buildEmotionalPersonaPrompt(persona, analysis.emotion)
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        signal: AbortSignal.timeout(3500),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          temperature: 0.5,
          max_tokens: 100,
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: `Context: Active streak ${streakDays}d, Weather ${weatherSummary}.\nUser utterance: "${utterance}"`,
            },
          ],
        }),
      })
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>
        }
        const replyText = data.choices?.[0]?.message?.content?.trim()
        if (replyText) {
          return {
            reply: replyText.replace(/^["']|["']$/g, ''),
            emotion: analysis.emotion,
            suggestedSpeechRate:
              analysis.emotion === 'stressed' || analysis.emotion === 'fatigued'
                ? 0.93
                : 1.03,
            suggestedPitch: 1.02,
            engineUsed: 'Groq Cloud Neural (28ms Real-Time Empathy)',
          }
        }
      }
    } catch {}
  }

  // 3. Local Deterministic Emotional Engine (Zero-Key Offline Fallback)
  const isTelugu = /[\u0C00-\u0C7F]/.test(utterance)

  if (analysis.emotion === 'stressed') {
    const stressedReplies = isTelugu
      ? [
          'నేను వింటున్నాను. కాస్త డీప్ బ్రీత్ తీసుకో... మనం ఒక్కొక్కటిగా ప్రశాంతంగా పూర్తి చేద్దాం. నువ్వు ఒంటరిగా లేవు.',
          'అన్నీ ఒకేసారి చేయాల్సిన పనిలేదు. ముందు నీకు వీలైన ఒక చిన్న పని మొదలుపెడదాం, నేను నీతోనే ఉన్నాను.',
        ]
      : [
          "Take a gentle breath with me. It feels heavy right now, but you don't have to carry it all at once. Let's tackle just one small step together.",
          "I hear you, and your feelings are completely valid. Don't worry about perfection today—let's protect your peace first.",
        ]
    return {
      reply: stressedReplies[Math.floor(Math.random() * stressedReplies.length)],
      emotion: 'stressed',
      suggestedSpeechRate: 0.92,
      suggestedPitch: 0.96,
      engineUsed: 'AVI Local Emotional Empathy Core',
    }
  }

  if (analysis.emotion === 'fatigued') {
    const fatigueReplies = isTelugu
      ? [
          'నీ శరీరం అలసిపోయింది అనిపిస్తోంది. కాసేపు విశ్రాంతి తీసుకో, మన పనులను రేపటికి షెడ్యూల్ చేద్దాం.',
          'రెస్ట్ తీసుకోవడం కూడా ప్రొడక్టివిటీలో భాగమే. హాయిగా కాసేపు రిలాక్స్ అవ్వు.',
        ]
      : [
          "Your mind and body need recovery, my friend. Rest isn't quitting—it's recharging. Let me hold your schedule while you recharge.",
          "Close your eyes for ten minutes. The world will wait, but your energy is precious. I'm right here.",
        ]
    return {
      reply: fatigueReplies[Math.floor(Math.random() * fatigueReplies.length)],
      emotion: 'fatigued',
      suggestedSpeechRate: 0.9,
      suggestedPitch: 0.95,
      engineUsed: 'AVI Local Rest & Recovery Core',
    }
  }

  if (analysis.emotion === 'excited') {
    const excitedReplies = isTelugu
      ? [
          'వావ్! సూపర్ బ్రో, ఆ ఎనర్జీ అలాగే ఉంచు! నీ విజయాన్ని సెలెబ్రేట్ చేసుకోవాల్సిందే!',
          'అద్భుతం! నీ కష్టానికి తగిన ప్రతిఫలం దక్కింది, ఇంకా ముందుకు సాగుదాం!',
        ]
      : [
          "Yes! That is fantastic! I love this energy—you put in the work and you made it happen! Let's ride this momentum!",
          "Look at you winning! Your habit streak and focus are truly paying off. Proud of you, sir!",
        ]
    return {
      reply: excitedReplies[Math.floor(Math.random() * excitedReplies.length)],
      emotion: 'excited',
      suggestedSpeechRate: 1.08,
      suggestedPitch: 1.07,
      engineUsed: 'AVI Local Celebration & Momentum Core',
    }
  }

  if (text.includes('schedule') || text.includes('plan') || text.includes('కాలేజ్') || text.includes('college')) {
    const topTask = tasks.find((t) => !t.completed) ?? tasks[0]
    return {
      reply: topTask
        ? `Looking at your schedule, our top focus is "${topTask.title}", anchored for ${topTask.timeAnchorLabel}. How are you feeling about getting started on it?`
        : `Your agenda is open and clear right now! Would you like to log a reflection in your Second Brain or do a calm focus sprint?`,
      emotion: 'neutral',
      suggestedSpeechRate: 1.02,
      suggestedPitch: 1.0,
      engineUsed: 'AVI Real-Time Priority Scheduler',
    }
  }

  if (text.includes('how are you') || text.includes('ఎలా ఉన్నావు')) {
    return {
      reply: isTelugu
        ? 'నేను చాలా బాగున్నాను! నీతో మాట్లాడటం నాకెప్పుడూ సంతోషమే. ఈరోజు నీ రోజు ఎలా గడుస్తోంది?'
        : "I'm feeling great, especially getting to talk with you! All my neural circuits are humming. How has your day treated you so far?",
      emotion: 'curious',
      suggestedSpeechRate: 1.03,
      suggestedPitch: 1.04,
      engineUsed: 'AVI Conversational Empathy Engine',
    }
  }

  // General warm human response
  return {
    reply: isTelugu
      ? `నేను విన్నాను: "${utterance}". నీ ఆలోచనను నోట్ చేసుకున్నాను. ఇంకా ఏమైనా చెప్పాలనుకుంటున్నావా?`
      : `I hear you completely. Every word you share helps me understand you better. What else is on your mind right now?`,
    emotion: analysis.emotion,
    suggestedSpeechRate: 1.0,
    suggestedPitch: 1.0,
    engineUsed: 'AVI Adaptive Dialogue Companion',
  }
}
