import type {
  ArchitectureLayerSpec,
  AviPersistedStateV1,
  OpenSourceRepoSpec,
  RoadmapPhaseSpec,
  VaultNote,
} from '../types/personalOs'

export const AVI_TODAY_DATE = '2026-11-12'

export const SEED_VAULT_NOTES: VaultNote[] = [
  {
    id: 'note-college-routine',
    title: 'Morning College Routine',
    titleTe: 'ఉదయం కాలేజ్ రొటీన్',
    slug: 'morning-college-routine',
    tags: ['#college', '#morning', '#discipline'],
    memoryType: 'habit-log',
    updatedAt: '2026-11-12 07:15',
    backlinks: ['2026-11-12 Daily Plan', 'Personal Discipline OS'],
    graphX: 95,
    graphY: 78,
    contentMd: `# [[Morning College Routine]]

- **Target Wake Time:** 05:45 AM (Sleep anchor: 10:30 PM)
- **Past 3-Day Pattern:** Woke up ~20 mins late on Tue & Wed; rushed morning bus commute.
- **AVI Rule:** Whenever college or morning time is mentioned, lock as **P1 Top Priority** and shift flexible skill practice after 04:30 PM.

### Linked Notes
- [[2026-11-12 Daily Plan]]
- [[Personal Discipline OS]]`,
  },
  {
    id: 'note-deep-voice',
    title: 'Deep Voice Learning',
    titleTe: 'డీప్ వాయిస్ సాధన',
    slug: 'deep-voice-learning',
    tags: ['#skill', '#voice', '#focus'],
    memoryType: 'goal',
    updatedAt: '2026-11-12 08:30',
    backlinks: ['2026-11-12 Daily Plan', 'Personal Discipline OS'],
    graphX: 255,
    graphY: 76,
    contentMd: `# [[Deep Voice Learning]]

- **Core Drill:** Diaphragmatic breathing (5 mins) + chest resonance humming (20 mins).
- **Forest Focus Block:** 25-minute distraction-free Pomodoro session.
- **Progress Note:** Voice pitch steadier when practiced relaxed in the evening rather than rushed mornings.

### Linked Notes
- [[2026-11-12 Daily Plan]]
- [[Personal Discipline OS]]`,
  },
  {
    id: 'note-daily-plan',
    title: '2026-11-12 Daily Plan',
    titleTe: '2026-11-12 రోజువారీ ప్లాన్',
    slug: '2026-11-12-daily-plan',
    tags: ['#daily', '#planner', '#forest'],
    memoryType: 'daily-note',
    updatedAt: '2026-11-12 09:00',
    backlinks: ['Morning College Routine', 'Deep Voice Learning', 'Personal Discipline OS'],
    graphX: 175,
    graphY: 148,
    contentMd: `# [[2026-11-12 Daily Plan]]

## Active Focus & Logs
- [x] 07:00 AM — Morning hydration & quick note review (15m)
- [ ] Flexible — [[Deep Voice Learning]] resonance session (25m)
- [ ] Evening — Obsidian second-brain note review (20m)

## AVI Voice Reflections
- Ready to capture walking thoughts via 2.5s side toggle.`,
  },
  {
    id: 'note-discipline-os',
    title: 'Personal Discipline OS',
    titleTe: 'వ్యక్తిగత క్రమశిక్షణ మైండ్‌సెట్',
    slug: 'personal-discipline-os',
    tags: ['#vision', '#identity', '#mentor'],
    memoryType: 'reflection',
    updatedAt: '2026-11-11 21:40',
    backlinks: ['Morning College Routine', 'Deep Voice Learning', '2026-11-12 Daily Plan'],
    graphX: 175,
    graphY: 224,
    contentMd: `# [[Personal Discipline OS]]

- **90-Day Identity Goal:** Show up on time to college every morning & build calm, confident vocal presence.
- **AVI 2×2 Principle:** Mirror what was said -> connect with real past behavior -> suggest one concrete action -> reinforce long-term identity.`,
  },
  {
    id: 'note-career-architecture',
    title: 'Career Acceleration & Software Architecture',
    titleTe: 'కెరీర్ గ్రోత్ & సాఫ్ట్‌వేర్ ఆర్కిటెక్చర్',
    slug: 'career-acceleration-software-architecture',
    tags: ['#career', '#growth', '#architecture', '#leadership'],
    memoryType: 'goal',
    updatedAt: '2026-11-28 14:20',
    backlinks: ['Personal Discipline OS', '2026-11-12 Daily Plan'],
    graphX: 110,
    graphY: 280,
    contentMd: `# [[Career Acceleration & Software Architecture]]

- **Long-Term Career Vision:** Master end-to-end full-stack & mobile architecture, AI orchestration, and lead high-impact engineering teams.
- **Key Milestones:**
  1. Build autonomous on-device mobile AI systems with 2-way conversational duplex.
  2. Master clean system design, reactive state pipelines, and scalable APIs.
  3. Cultivate high-trust executive communication, technical writing, and leadership.
- **AVI Mentor Strategy:** Whenever Akshit discusses career hurdles or motivation, connect with long-term engineering depth, provide grounded perspective, and break big goals into daily 45-min focus blocks.

### Linked Notes
- [[Personal Discipline OS]]
- [[2026-11-12 Daily Plan]]`,
  },
  {
    id: 'note-executive-presence',
    title: 'Executive Communication & Charismatic Voice',
    titleTe: 'లీడర్‌షిప్ కమ్యూనికేషన్ & వాయిస్ ప్రెజెన్స్',
    slug: 'executive-communication-voice',
    tags: ['#communication', '#leadership', '#mindset'],
    memoryType: 'reflection',
    updatedAt: '2026-11-29 18:45',
    backlinks: ['Deep Voice Learning', 'Career Acceleration & Software Architecture'],
    graphX: 260,
    graphY: 280,
    contentMd: `# [[Executive Communication & Charismatic Voice]]

- **Core Rule:** Speak with calm authority, active listening, and warm emotional intelligence.
- **3-Part Speaking Framework:**
  1. *Acknowledge & Validate:* Make the other person feel heard before responding.
  2. *Synthesize Core Insight:* Cut through noise to the one critical truth.
  3. *Actionable Direction:* Give clear, inspiring next steps.`,
  },
]

export function createInitialSeedState(): AviPersistedStateV1 {
  return {
    schemaVersion: 1,
    habitStreakDays: 6,
    activeFocusTaskId: 'task-seed-focus-review',
    lastShuffleNotice: null,
    settings: {
      whisperModel: 'whisper-base-q8',
      inferenceMode: 'groq-llama',
      ttsEnabled: true,
      speechLocale: 'te-IN',
      distractionShieldDefault: true,
      toggleInteractionMode: 'click-toggle',
      autoUpdateEnabled: true,
      localServer: {
        ollamaUrl: 'http://localhost:11434',
        ollamaModel: 'qwen2.5:7b',
        speachesUrl: 'http://localhost:8000',
        useSpeachesAudio: false,
        vadEnabled: true,
        activeStackPath: 'path-a-ondevice',
      },
    },
    tasks: [
      {
        id: 'task-seed-focus-review',
        title: 'Evening Second-Brain Note Review',
        titleTe: 'రోజువారీ ఒబ్సిడియన్ నోట్స్ సమీక్ష',
        category: 'habit',
        timeAnchorLabel: '08:30 PM · Flexible',
        timeAnchorLabelTe: 'రాత్రి 8:30 · ఫ్లెక్సిబుల్',
        hasExplicitTime: false,
        subScores: {
          timeAnchor: 42,
          deadlineUrgency: 50,
          goalWeight: 72,
          habitStreak: 78,
          weightedTime: 16.8,
          weightedUrgency: 15,
          weightedGoal: 14.4,
          weightedStreak: 7.8,
          total: 54,
        },
        computedScore: 54,
        previousRank: 1,
        currentRank: 1,
        rankDelta: 0,
        durationMinutes: 20,
        completed: false,
        linkedNoteTitle: '2026-11-12 Daily Plan',
        createdAt: '2026-11-12T08:00:00.000Z',
      },
      {
        id: 'task-seed-reading',
        title: 'Read 10 Pages — Communication Mindset',
        titleTe: 'కమ్యూనికేషన్ పుస్తకం 10 పేజీలు చదవడం',
        category: 'deep-work',
        timeAnchorLabel: 'Whenever Free',
        timeAnchorLabelTe: 'ఖాళీ సమయంలో',
        hasExplicitTime: false,
        subScores: {
          timeAnchor: 30,
          deadlineUrgency: 40,
          goalWeight: 68,
          habitStreak: 64,
          weightedTime: 12,
          weightedUrgency: 12,
          weightedGoal: 13.6,
          weightedStreak: 6.4,
          total: 44,
        },
        computedScore: 44,
        previousRank: 2,
        currentRank: 2,
        rankDelta: 0,
        durationMinutes: 25,
        completed: false,
        linkedNoteTitle: 'Personal Discipline OS',
        createdAt: '2026-11-12T08:10:00.000Z',
      },
    ],
    vaultNotes: SEED_VAULT_NOTES.map((n) => ({
      ...n,
      tags: [...n.tags],
      backlinks: [...n.backlinks],
    })),
    focusSessions: [
      {
        id: 'focus-seed-1',
        taskId: 'task-seed-focus-review',
        taskTitle: 'Morning Vocal Warmup & Plan',
        durationMinutes: 25,
        completedAt: '2026-11-11 18:45',
        treeStage: 'sapling',
        distractionShieldUsed: true,
      },
    ],
    mentorExchanges: [
      {
        id: 'mentor-seed-welcome',
        timestamp: '08:30 AM',
        rawTranscript: 'AVI, ఈరోజు నా ప్లాన్ మరియు ఫోకస్ సెట్ చేయి',
        cleanedTranscript: 'ఈరోజు నా ప్లాన్ మరియు ఫోకస్ సెట్ చేయి',
        wakeWordDetected: true,
        detectedLanguage: 'tenglish',
        routedIntents: ['MENTOR_CHAT', 'MEMORY'],
        quadrants: {
          input: 'ఈరోజు డైలీ ప్లాన్ మరియు ఫోకస్ సెట్ చేయమని అడిగావు.',
          context:
            'గత 3 రోజుల్లో [[Morning College Routine]] రెండుసార్లు ఆలస్యమైంది, కానీ 6-రోజుల ఫోకస్ స్ట్రీక్ కొనసాగుతోంది.',
          action:
            'కుడి అంచున ఉన్న AVI సైడ్ పిల్‌ను 2.5 సెకన్లు నొక్కి పట్టి నీ కొత్త టాస్క్ లేదా డీప్ వాయిస్ లక్ష్యాన్ని చెప్పు.',
          vision:
            'టైప్ చేయాల్సిన అవసరం లేకుండా వాయిస్‌తోనే [[Personal Discipline OS]] నిర్మించుకోవడం.',
        },
        spokenSummary:
          'నేను AVI సిద్ధంగా ఉన్నాను. కుడి అంచున ఉన్న టోగల్ 2.5 సెకన్లు నొక్కి పట్టి ఈరోజు నీ లక్ష్యాన్ని చెప్పు.',
        citations: ['Morning College Routine', 'Personal Discipline OS'],
        priorityShuffled: false,
        topTaskScoreAfter: 54,
        engineUsed: 'AVI Local Deterministic RAG',
        latencyMs: {
          vad: 95,
          stt: 430,
          rag: 75,
          llm: 580,
          tts: 360,
          total: 1540,
        },
      },
    ],
  }
}

export const AVI_ARCHITECTURE_LAYERS: ArchitectureLayerSpec[] = [
  {
    id: 1,
    code: 'L1 · EDGE OVERLAY',
    titleEn: 'Android Persistent Floating Side Toggle',
    titleTe: 'ఫోన్ సైడ్ ఫ్లోటింగ్ టోగల్ (2.5 సె. హోల్డ్)',
    techBadge: 'SYSTEM_ALERT_WINDOW + Rive / Motion State Machine',
    latencyMs: 100,
    offline: true,
    summaryEn:
      'Persistent right-edge pill over any Android app. Activates mic only after a 2.5s pointer-locked hold with haptic pulse, preventing accidental pocket touches.',
    summaryTe:
      'ఏ యాప్ పైనైనా కనిపించే సైడ్ టోగల్. 2.5 సెకన్లు నొక్కి పట్టుకుంటేనే హాప్టిక్ వైబ్రేషన్‌తో మైక్ ఆన్ అవుతుంది.',
  },
  {
    id: 2,
    code: 'L2 · LIVE STT / VAD',
    titleEn: 'Handy / Whisper.cpp Multilingual Stream',
    titleTe: 'ఆఫ్‌లైన్ విస్పర్ లైవ్ ట్రాన్స్‌క్రిప్షన్',
    techBadge: 'ggml-org/whisper.cpp + k2-fsa/sherpa-onnx',
    latencyMs: 450,
    offline: true,
    summaryEn:
      'Streams Telugu, English, and Tenglish speech into an editable Live Transcript Bar so you can verify or fix words before confirming.',
    summaryTe:
      'తెలుగు + ఇంగ్లీష్ మాటలను తక్షణమే స్క్రీన్‌పై టెక్స్ట్‌గా చూపిస్తుంది; నిర్ధారించే ముందే సరిచేసుకోవచ్చు.',
  },
  {
    id: 3,
    code: 'L3 · LOCAL RAG VAULT',
    titleEn: 'Obsidian Markdown + Vector Second Brain',
    titleTe: 'ఒబ్సిడియన్ Markdown & వెక్టర్ మెమరీ',
    techBadge: 'Markdown (.md) + sqlite-vec / ObjectBox',
    latencyMs: 80,
    offline: true,
    summaryEn:
      'Retrieves past wake-up habits, skill logs, and [[Backlinks]] on-device in ~80ms without expensive model fine-tuning.',
    summaryTe:
      'మోడల్ రీ-ట్రైనింగ్ అవసరం లేకుండా మీ పాత అలవాట్లు, [[Backlinks]] నోట్స్‌ను 80ms లో వెతికి AIకి అందిస్తుంది.',
  },
  {
    id: 4,
    code: 'L4 · AVI INTENT & 2×2 LLM',
    titleEn: 'AVI Intent Router & 2×2 Companion Engine',
    titleTe: 'AVI ఇంటెంట్ రౌటర్ & 2×2 మెంటర్ సంభాషణ',
    techBadge: 'Gemini 2.5 Flash / Groq Llama Free Tier + Local Fallback',
    latencyMs: 600,
    offline: false,
    summaryEn:
      'Strips wake word ("AVI"/"అవి"), classifies TASK / FOCUS / MEMORY, and formats a grounded 4-quadrant (Input · Context · Action · Vision) response.',
    summaryTe:
      'మాటల ఉద్దేశాన్ని విడగొట్టి (చెప్పింది · చేస్తున్నది · సలహా · లక్ష్యం) అనే 2×2 మనిషిలాంటి సలహాను ఇస్తుంది.',
  },
  {
    id: 5,
    code: 'L5 · AUTO-SHUFFLE & TTS',
    titleEn: 'Dynamic Priority Shuffler, Forest Timer & 2-Way Voice',
    titleTe: 'ప్రయారిటీ ఆటో-షఫుల్, ఫారెస్ట్ ఫోకస్ & వాయిస్ అవుట్‌పుట్',
    techBadge: '4-Part Scorer + Foreground Timer + Piper/Native TTS',
    latencyMs: 370,
    offline: true,
    summaryEn:
      'Computes 0–100 priority scores, spring-shuffles time-critical tasks (like Morning College) to #1, prepares Focus blocks, and speaks back.',
    summaryTe:
      'టైమ్ ఉన్న టాస్క్‌లకు ~94 స్కోర్ ఇచ్చి #1 స్థానంలోకి ఆటో-షఫుల్ చేస్తుంది మరియు తిరిగి వాయిస్‌తో మాట్లాడుతుంది.',
  },
]

export const OPEN_SOURCE_REPO_STACK: OpenSourceRepoSpec[] = [
  {
    layer: 'On-Device Whisper STT',
    layerTe: 'ఆఫ్‌లైన్ వాయిస్-టు-టెక్స్ట్',
    repoName: 'ggml-org/whisper.cpp',
    repoUrl: 'https://github.com/ggml-org/whisper.cpp',
    domain: 'voice-ai-rag',
    license: 'MIT',
    offlineCapable: true,
    roleEn: 'Quantized C/C++ Android JNI Whisper inference for Telugu + English speech.',
    roleTe: 'ఆండ్రాయిడ్ ఫోన్‌లో ఆఫ్‌లైన్‌గా తెలుగు/ఇంగ్లీష్ మాటలను టెక్స్ట్‌గా మార్చే ఇంజిన్.',
  },
  {
    layer: 'Push-to-Talk UX Reference',
    layerTe: 'పుష్-టు-టాక్ వాయిస్ వర్క్‌ఫ్లో',
    repoName: 'cjpais/Handy & OpenWhispr/openwhispr',
    repoUrl: 'https://github.com/cjpais/Handy',
    domain: 'voice-ai-rag',
    license: 'MIT / Open',
    offlineCapable: true,
    roleEn: 'Hold-to-transcribe workflow & instant live dictation bar inspiration.',
    roleTe: 'నొక్కి పట్టి మాట్లాడే వేగవంతమైన లైవ్ ట్రాన్స్‌క్రిప్షన్ UX నమూనా.',
  },
  {
    layer: 'Streaming VAD + Offline TTS',
    layerTe: 'వాయిస్ యాక్టివిటీ & 2-వే స్పీచ్',
    repoName: 'k2-fsa/sherpa-onnx & rhasspy/piper',
    repoUrl: 'https://github.com/k2-fsa/sherpa-onnx',
    domain: 'voice-ai-rag',
    license: 'Apache-2.0 / MIT',
    offlineCapable: true,
    roleEn: 'Mobile-ready offline VAD, streaming ASR, and natural neural TTS voice replies.',
    roleTe: 'ఆఫ్‌లైన్ వాయిస్ డిటెక్షన్ మరియు AVI తిరిగి మాట్లాడే నేచురల్ వాయిస్ ఇంజిన్.',
  },
  {
    layer: 'Second Brain Vector RAG',
    layerTe: 'ఒబ్సిడియన్ తరహా వెక్టర్ మెమరీ',
    repoName: 'asg017/sqlite-vec & objectbox-java',
    repoUrl: 'https://github.com/asg017/sqlite-vec',
    domain: 'voice-ai-rag',
    license: 'MIT / Apache-2.0',
    offlineCapable: true,
    roleEn: 'Zero-server local vector search over Markdown [[Backlink]] notes.',
    roleTe: 'లోకల్ Markdown నోట్స్‌పై వేగవంతమైన వ్యక్తిగత జ్ఞాపకశక్తి (RAG) సెర్చ్.',
  },
  {
    layer: 'Spring Layout & Gesture Motion',
    layerTe: 'స్ప్రింగ్ యానిమేషన్ & ఆటో-షఫుల్ మోషన్',
    repoName: 'motiondivision/motion',
    repoUrl: 'https://github.com/motiondivision/motion',
    domain: 'design-motion-ui',
    license: 'MIT',
    offlineCapable: true,
    roleEn: 'Physics-driven layout auto-shuffle, radial hold tension ring & Dual Voice Orb.',
    roleTe: 'టాస్క్ ఆటో-షఫుల్ స్ప్రింగ్ యానిమేషన్లు, 2.5s ప్రోగ్రెస్ రింగ్ మరియు వాయిస్ ఆర్బ్.',
  },
  {
    layer: 'Interactive State-Machine Graphics',
    layerTe: 'ఇంటరాక్టివ్ వెక్టర్ స్టేట్-మెషీన్ గ్రాఫిక్స్',
    repoName: 'rive-app/rive-flutter & rive-android',
    repoUrl: 'https://github.com/rive-app/rive-flutter',
    domain: 'design-motion-ui',
    license: 'MIT',
    offlineCapable: true,
    roleEn: '60fps native Android/Flutter state machines for Forest tree growth & edge pill.',
    roleTe: 'ఆండ్రాయిడ్‌లో 60fps ఫారెస్ట్ చెట్టు పెరుగుదల & ఫ్లోటింగ్ పిల్ యానిమేషన్ల కోసం.',
  },
  {
    layer: 'Micro-Interaction Vector Animations',
    layerTe: 'మైక్రో-ఇంటరాక్షన్ యానిమేషన్లు',
    repoName: 'airbnb/lottie-android',
    repoUrl: 'https://github.com/airbnb/lottie-android',
    domain: 'design-motion-ui',
    license: 'Apache-2.0',
    offlineCapable: true,
    roleEn: 'Lightweight JSON vector animations exported directly from After Effects / Figma.',
    roleTe: 'ఫిగ్మా నుండి నేరుగా మొబైల్ యాప్‌లో వాడుకునే తేలికపాటి వెక్టర్ యానిమేషన్లు.',
  },
  {
    layer: 'Open Iconography & Design Tokens',
    layerTe: 'ఓపెన్-సోర్స్ ఐకాన్స్ & డిజైన్ సిస్టమ్',
    repoName: 'lucide-icons/lucide & tailwindcss',
    repoUrl: 'https://github.com/lucide-icons/lucide',
    domain: 'design-motion-ui',
    license: 'ISC / MIT',
    offlineCapable: true,
    roleEn: 'Consistent 24px 2px-stroke vector icons and adaptive dark/light design tokens.',
    roleTe: 'క్లీన్ వెక్టర్ ఐకాన్స్ మరియు డార్క్/లైట్ థీమ్ టోకెన్ సిస్టమ్.',
  },
  {
    layer: 'Neural Voice Activity Detection (VAD)',
    layerTe: 'న్యూరల్ వాయిస్ యాక్టివిటీ డిటెక్షన్',
    repoName: 'snakers4/silero-vad',
    repoUrl: 'https://github.com/snakers4/silero-vad',
    domain: 'voice-ai-rag',
    license: 'MIT',
    offlineCapable: true,
    roleEn: 'Sub-millisecond on-device enterprise speech boundary & silence detection.',
    roleTe: 'ఫోన్‌లో బ్యాటరీ తగ్గకుండా మాటల ప్రారంభం మరియు ముగింపును గుర్తించే VAD ఇంజిన్.',
  },
  {
    layer: 'Optimized Quantized Edge LLM',
    layerTe: 'ఆన్-డివైస్ క్వాంటైజ్డ్ AI మోడల్',
    repoName: 'ggerganov/llama.cpp',
    repoUrl: 'https://github.com/ggerganov/llama.cpp',
    domain: 'voice-ai-rag',
    license: 'MIT',
    offlineCapable: true,
    roleEn: 'Zero-cloud 4-bit quantized local mentor reasoning directly on mobile NPU/CPU.',
    roleTe: 'ఇంటర్నెట్ లేకుండా ఫోన్ ప్రాసెసర్ పైనే నేరుగా పని చేసే తేలికపాటి AI మెదడు.',
  },
  {
    layer: 'Android System Alert Window Overlay',
    layerTe: 'ఆండ్రాయిడ్ ఫ్లోటింగ్ సైడ్ పిల్ ఓవర్‌లే',
    repoName: 'dudang/flutter_overlay_window',
    repoUrl: 'https://github.com/dudang/flutter_overlay_window',
    domain: 'design-motion-ui',
    license: 'MIT',
    offlineCapable: true,
    roleEn: 'SYSTEM_ALERT_WINDOW cross-app floating side-toggle widget for Android.',
    roleTe: 'ఏ యాప్ ఓపెన్ లో ఉన్నా పక్కన ఉండే ఫ్లోటింగ్ AVI టచ్ కంట్రోలర్ ఇంప్లిమెంటేషన్.',
  },
  {
    layer: 'Zero-Weight Native Android TTS',
    layerTe: 'ఆండ్రాయిడ్ నేటివ్ స్పీచ్ సింథసిస్',
    repoName: 'Cap-go/capacitor-speech-synthesis',
    repoUrl: 'https://github.com/Cap-go/capacitor-speech-synthesis',
    domain: 'voice-ai-rag',
    license: 'MIT',
    offlineCapable: true,
    roleEn: 'Zero-weight native Android TextToSpeech engine with emotional pitch & rate control.',
    roleTe: 'ఎలాంటి క్లౌడ్ ఖర్చు లేకుండా ఫోన్ లోని నేటివ్ ఇంజిన్ తో నేచురల్ గా మాట్లాడే సిస్టమ్.',
  },
  {
    layer: 'In-App WebGPU Mobile LLM',
    layerTe: 'వెబ్‌జిపియు ఆన్-డివైస్ మొబైల్ AI',
    repoName: 'mlc-ai/web-llm',
    repoUrl: 'https://github.com/mlc-ai/web-llm',
    domain: 'voice-ai-rag',
    license: 'Apache-2.0',
    offlineCapable: true,
    roleEn: 'Client-side LLM inference in WebView via WebGPU with OpenAI-compatible API.',
    roleTe: 'మొబైల్ ఫోన్ గ్రాఫిక్స్ ప్రాసెసర్ (WebGPU) పై నేరుగా నడిచే ఓపెన్-సోర్స్ AI బ్రెయిన్.',
  },
  {
    layer: 'Silero VAD WebAssembly Duplex',
    layerTe: 'వెబ్అసెంబ్లీ డ్యూప్లెక్స్ వాయిస్ డిటెక్షన్',
    repoName: 'ricky0123/vad',
    repoUrl: 'https://github.com/ricky0123/vad',
    domain: 'voice-ai-rag',
    license: 'MIT',
    offlineCapable: true,
    roleEn: 'Real-time client-side Silero VAD in WebAssembly for seamless hands-free 2-way duplex.',
    roleTe: 'యూజర్ ఎప్పుడు మాట్లాడటం మొదలుపెట్టారో, ఎప్పుడు ఆపారో గుర్తించి ఆటోమేటిక్ గా స్పందించే లూప్.',
  },
  {
    layer: 'Unified Audio Server (Faster-Whisper + Kokoro)',
    layerTe: 'హోమ్ సర్వర్ ఆడియో ఇంజిన్',
    repoName: 'speaches-ai/speaches',
    repoUrl: 'https://github.com/speaches-ai/speaches',
    domain: 'voice-ai-rag',
    license: 'MIT',
    offlineCapable: true,
    roleEn: 'Open-source drop-in replacement for OpenAI Whisper & ElevenLabs using Kokoro/Piper.',
    roleTe: 'ఓపెన్‌ఎఐ విస్పర్‌ మరియు ఎలెవెన్‌ల్యాబ్స్‌ కు పూర్తి ఉచిత ప్రత్యామ్నాయ లోకల్ సర్వర్.',
  },
  {
    layer: 'Home Server LLM Brain (Qwen 2.5 & Gemma 2)',
    layerTe: 'హోమ్ సర్వర్ AI మెదడు',
    repoName: 'ollama/ollama',
    repoUrl: 'https://github.com/ollama/ollama',
    domain: 'voice-ai-rag',
    license: 'MIT',
    offlineCapable: true,
    roleEn: 'Self-hosted local LLM engine running Qwen 2.5 7B & Gemma 2 with Indic Telugu reasoning.',
    roleTe: 'ల్యాప్‌టాప్/పిసిలో నడిచే శక్తివంతమైన తెలుగు-ఇంగ్లీష్ 7B/9B ఓపెన్-సోర్స్ మోడల్స్.',
  },
  {
    layer: 'Modern MVI Architecture & State',
    layerTe: 'మోడ్రన్ మొబైల్ ఆర్కిటెక్చర్ & స్టేట్',
    repoName: 'android/architecture-samples',
    repoUrl: 'https://github.com/android/architecture-samples',
    domain: 'design-motion-ui',
    license: 'Apache-2.0',
    offlineCapable: true,
    roleEn: 'Deterministic unidirectional data flow, reactive state management, and offline cache.',
    roleTe: 'గూగుల్ రికమండ్ చేసిన స్థిరమైన మొబైల్ స్టేట్ మేనేజ్‌మెంట్ మరియు ఆఫ్‌లైన్ డేటా ఫ్లో.',
  },
  {
    layer: 'Collective Free Public APIs Directory',
    layerTe: 'ఉచిత పబ్లిక్ APIల సమగ్ర డేటాబేస్',
    repoName: 'public-apis/public-apis',
    repoUrl: 'https://github.com/public-apis/public-apis',
    domain: 'voice-ai-rag',
    license: 'CC0-1.0',
    offlineCapable: true,
    roleEn: 'Zero-key public APIs powering real-time weather, mindset wisdom, concept RAG & literature lookup.',
    roleTe: 'వాతావరణం, డైలీ మోటివేషన్, డిక్షనరీ కాన్సెప్ట్స్ మరియు పుస్తకాలను ఉచితంగా అందించే పబ్లిక్ APIల మూలం.',
  },
]

export const AVI_ROADMAP_PHASES: RoadmapPhaseSpec[] = [
  {
    weeks: 'Weeks 1–2',
    phaseTitleEn: 'AVI Figma System & Android Edge Overlay',
    phaseTitleTe: 'ఫిగ్మా UI సిస్టమ్ & ఆండ్రాయిడ్ సైడ్ టోగల్',
    skills: ['Figma Auto Layout', 'Flutter / Kotlin Compose', 'SYSTEM_ALERT_WINDOW', 'Rive State Machine'],
    deliverableEn: '4 reusable AVI component sets + working 2.5s pointer/touch hold side overlay.',
    deliverableTe: 'ఫోన్ సైడ్‌లో 2.5 సె. హోల్డ్ చేస్తే యాక్టివేట్ అయ్యే వర్కింగ్ AVI ఫ్లోటింగ్ టోగల్.',
  },
  {
    weeks: 'Weeks 3–4',
    phaseTitleEn: 'Offline Whisper.cpp JNI & Local Vault',
    phaseTitleTe: 'ఆఫ్‌లైన్ విస్పర్ STT & లోకల్ డేటాబేస్',
    skills: ['whisper.cpp Android JNI', 'sherpa-onnx VAD', 'SQLite Tasks', 'UTF-8 Markdown I/O'],
    deliverableEn: 'Editable Telugu/English live transcript bar saving directly into Notion tasks & Forest timer.',
    deliverableTe: 'మాట్లాడిన మాటలు లైవ్ టెక్స్ట్‌గా మారి టాస్క్ లిస్ట్ & ఫోకస్ టైమర్‌లో సేవ్ అవ్వడం.',
  },
  {
    weeks: 'Weeks 5–6',
    phaseTitleEn: '4-Part Auto-Shuffler, RAG & 2×2 AVI Voice',
    phaseTitleTe: 'ప్రయారిటీ ఆటో-షఫుల్ & 2×2 AVI వాయిస్ మెంటర్',
    skills: ['sqlite-vec / ObjectBox RAG', 'Gemini 2.5 Flash / Groq JSON', 'Priority Formula', 'Piper TTS'],
    deliverableEn: 'Full 2-way spoken AVI companion with ~94 time-anchor priority shuffling and [[Citations]].',
    deliverableTe: 'టైమ్ ప్రయారిటీ ఆటో-షఫుల్ + పాత మెమరీ ఆధారంగా 2×2 సంభాషణ చేసే పూర్తి AVI యాప్.',
  },
]

export const AVI_MASTER_BUILDER_PROMPT = `Act as a Senior Android, Flutter & On-Device AI Architect. Build "AVI — Voice-First Personal OS", a 100% open-source, zero-server-cost personal development mobile app combining Notion (auto-shuffling daily planner), Forest (botanical focus timer), Obsidian (local Markdown + vector second brain), Handy/Whisper.cpp (live speech-to-text), and a 2-way spoken AI Mentor.

### 1. Persistent AVI Edge Overlay (Android SYSTEM_ALERT_WINDOW)
- Render a persistent right-edge pill across apps using Kotlin Foreground Service / flutter_overlay_window + Rive/Motion spring state machines (Idle -> 2.5s Hold Radial Tension -> Live Waveform -> AVI Speaking).
- Trigger recording ONLY after a 2.5-second continuous hold with haptic confirmation; early release cancels cleanly.
- Show an editable bottom Live Transcript Bar streaming Telugu, English, and Tenglish words so the user verifies accuracy before confirming.

### 2. Speech & Wake-Word Pipeline
- Use ggml-org/whisper.cpp (quantized base/small) or k2-fsa/sherpa-onnx offline STT.
- Strip wake addresses ("AVI", "Hey AVI", "అవి") cleanly before task extraction.

### 3. Deterministic 4-Part Priority Auto-Shuffler
- Score every active task 0-100:
  Score = round(TimeAnchor*0.40 + DeadlineUrgency*0.30 + GoalWeight*0.20 + HabitStreak*0.10)
- Time-locked commitments (e.g., "రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలి") score ~94 and spring-shuffle to #1, shifting flexible skill blocks (e.g., "డీప్ వాయిస్ ప్రాక్టీస్") into post-college slots.

### 4. Local Obsidian Vault + Continuous RAG + 2x2 AVI Companion
- Store notes as UTF-8 Markdown (.md) with [[Backlinks]] + sqlite-vec / ObjectBox embeddings.
- Respond as AVI in a structured 2x2 Mentor Matrix:
  01 INPUT (What you said) | 02 CONTEXT (Past 3-day RAG pattern)
  03 ACTION (Next step + schedule change) | 04 VISION (Long-term goal + [[Vault Citation]])
- Speak concise mentor guidance aloud via Piper / Android Native TTS.`

export const QUICK_VOICE_SCENARIOS = [
  {
    id: 'deep-voice',
    labelEn: 'Add Deep Voice Goal',
    labelTe: 'డీప్ వాయిస్ లక్ష్యం',
    utterance: 'AVI, నేను ఈరోజు డీప్ వాయిస్ నేర్చుకోవాలనుకుంటున్నాను',
  },
  {
    id: 'morning-college',
    labelEn: 'Morning College (Auto-Shuffle #1)',
    labelTe: 'మార్నింగ్ కాలేజ్ (#1 షఫుల్)',
    utterance: 'నేను రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలి',
  },
  {
    id: 'mentor-check',
    labelEn: 'Ask 2×2 Routine Advice',
    labelTe: '2×2 మెంటర్ సలహా అడుగు',
    utterance: 'AVI, నా పాత రొటీన్ ప్రకారం నేను ఈ వారం ఎలా చేస్తున్నాను? సలహా ఇవ్వు',
  },
]
