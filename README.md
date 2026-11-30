# 🎙️ AVI — Voice-First Personal AI Mobile OS & Architecture Studio

> **AVI** (*Autonomous Voice Intelligence / అవి*) is an exhibition-grade, interactive mobile app prototype and architectural blueprint studio built with **React 19**, **TypeScript**, **Tailwind CSS v4**, and open-source motion graphics engines.

---

## 🌟 The 5 Core Pillars

AVI unifies five open-source productivity paradigms into one cohesive, bilingual voice-first experience:

1. **Persistent Floating Side Toggle (`SYSTEM_ALERT_WINDOW` simulation)**
   - Right-edge AVI floating pill across all phone screens.
   - Activates on a **2.5-second deliberate press-and-hold** with spring radial arc progress ring, Web Audio cues, and live multi-band audio waveform visualization.

2. **Handy / Whisper.cpp Speech-to-Text Layer**
   - In-browser microphone capture supporting **Telugu (`te-IN`)**, **English (`en-IN`)**, and **Tenglish**.
   - Wake-word detection (`"AVI"` / `"అవి"`) with editable bottom Live Transcript Bar (confirm, edit, voice scenario presets).

3. **Notion-Style Dynamic Priority Planner (Auto-Shuffle Engine)**
   - Dynamic 0–100 task scoring algorithm:
     $$\text{Score} = (\text{TimeAnchor} \times 0.40) + (\text{DeadlineUrgency} \times 0.30) + (\text{GoalWeight} \times 0.20) + (\text{HabitStreak} \times 0.10)$$
   - Real-time physics spring auto-shuffle reordering when time-anchored tasks are added.

4. **Forest-Style Deep Focus Arena**
   - Circular countdown focus timer (25m / 45m / custom speed).
   - Animated organic SVG botanical growth stages (`Seed` 🌱 $\to$ `Sprout` 🌿 $\to$ `Sapling` 🪴 $\to$ `Canopy` 🌳).
   - Focus distraction shield and automatic Markdown vault session logging.

5. **Obsidian-Style Second Brain Vault & 2×2 Mentor Engine**
   - Interactive SVG Mind Graph with clickable `[[Backlinks]]` and `#tag` indexing.
   - Structured 4-quadrant response engine in AVI's grounded mentor persona:
     - `01 · INPUT` (నువ్వు చెప్పింది / What You Said)
     - `02 · CONTEXT` (నువ్వు చేస్తున్నది / Past Pattern & RAG Context)
     - `03 · ACTION` (ఇలా చేస్తే బాగుంటుంది / Concrete Next Step)
     - `04 · VISION` (నువ్వు చేయాలనుకుంటున్నది / Long-Term Identity & Vault Link)
   - Works 100% offline out-of-the-box with deterministic RAG, with optional free Cloud LLM integration (Gemini / Groq).

---

## 🧠 Algorithmic Design & Mathematical Foundations

### 1. Transparent 4-Part Priority Scoring Function

Every active task is evaluated using a continuous composite score function $S \in [0, 100]$:

$$S = \mathrm{round}\Big(0.40 \cdot A_{\text{time}} + 0.30 \cdot U_{\text{deadline}} + 0.20 \cdot W_{\text{goal}} + 0.10 \cdot K_{\text{streak}}\Big)$$

- **Time Anchor ($A_{\text{time}} \in [0, 100]$)**: High priority for specific clock anchors (e.g. `9:00 AM`, `tomorrow morning`) that cannot be shifted.
- **Deadline Urgency ($U_{\text{deadline}} \in [0, 100]$)**: Proximity to cutoff time or daily cadence.
- **Goal Weight ($W_{\text{goal}} \in [0, 100]$)**: Core strategic value linked to long-term identity nodes in the Second Brain Vault.
- **Habit Streak Momentum ($K_{\text{streak}} \in [0, 100]$)**: Historical consistency multiplier protecting active daily habits.

When a high time-anchor task is voiced (e.g. *"రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలి"*), its score shoots to $\approx 94$, triggering a physics-driven spring auto-shuffle to Rank #1, gracefully shifting flexible skill blocks into post-college slots.

### 2. Botanical Focus State Transitions

$$\text{Growth Stage}(t) = \begin{cases} 
\text{Seed} & 0 \le t < 0.25 \, T \\
\text{Sprout} & 0.25 \, T \le t < 0.55 \, T \\
\text{Sapling} & 0.55 \, T \le t < 0.85 \, T \\
\text{Canopy Tree} & 0.85 \, T \le t \le T 
\end{cases}$$

Upon timer completion, session metadata is formatted into Markdown frontmatter and appended to `YYYY-MM-DD.md` in the local vault with backlink connections.

---

## 🌐 Open-Source Intelligence & Trending Repositories Stack

AVI is built upon and references premier trending open-source projects across on-device Voice AI, vector RAG, reactive motion, and edge operating systems:

| Layer / Capability | Open-Source Repository | License | Role in AVI Architecture |
|---|---|---|---|
| **On-Device Speech-to-Text** | [ggml-org/whisper.cpp](https://github.com/ggml-org/whisper.cpp) | MIT | Quantized C/C++ Android JNI Whisper inference for Telugu & English speech |
| **Push-to-Talk Voice UX** | [cjpais/Handy](https://github.com/cjpais/Handy) & [openwhispr](https://github.com/OpenWhispr/openwhispr) | MIT | Hold-to-transcribe interaction model and live dictation bar |
| **Streaming VAD & TTS** | [k2-fsa/sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) & [rhasspy/piper](https://github.com/rhasspy/piper) | Apache-2.0 / MIT | On-device streaming VAD, ASR, and natural neural voice generation |
| **Voice Activity Detection** | [snakers4/silero-vad](https://github.com/snakers4/silero-vad) | MIT | Sub-millisecond on-device speech boundary and silence detection |
| **Local Vector Search & RAG**| [asg017/sqlite-vec](https://github.com/asg017/sqlite-vec) & [objectbox](https://github.com/objectbox/objectbox-java) | MIT / Apache-2.0 | Zero-server local vector similarity search over Markdown `[[Backlinks]]` |
| **Quantized Edge LLM** | [ggerganov/llama.cpp](https://github.com/ggerganov/llama.cpp) | MIT | 4-bit quantized local mentor reasoning on mobile NPU/CPU |
| **Spring Motion & Layout** | [motiondivision/motion](https://github.com/motiondivision/motion) | MIT | Physics-driven layout auto-shuffle, radial hold tension ring & Dual Voice Orb |
| **State-Machine Graphics** | [rive-app/rive-flutter](https://github.com/rive-app/rive-flutter) & [rive-android](https://github.com/rive-app/rive-android) | MIT | 60fps native mobile state machines for Forest tree growth & edge pill |
| **Micro-Animations** | [airbnb/lottie-android](https://github.com/airbnb/lottie-android) | Apache-2.0 | Lightweight vector animations exported from design tools |
| **Vector Icons & Tokens** | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) & [tailwindcss](https://github.com/tailwindlabs/tailwindcss) | ISC / MIT | 24px 2px-stroke icons and adaptive dark/light design token system |
| **Edge Screen Overlays** | [dudang/flutter_overlay_window](https://github.com/dudang/flutter_overlay_window) | MIT | `SYSTEM_ALERT_WINDOW` cross-app floating side-toggle for Android |
| **Mobile Architecture** | [android/architecture-samples](https://github.com/android/architecture-samples) | Apache-2.0 | Unidirectional data flow, reactive state management, and offline cache |

---

## 🛠️ Tech Stack & Environment

- **Framework**: React 19 + TypeScript (Strict mode)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animation**: `motion` (`motiondivision/motion`)
- **Icons**: `lucide-react`
- **Build Tool**: Vite 8
- **Test Runner**: Vitest 5
- **Fonts**: `Plus Jakarta Sans`, `Noto Sans Telugu`, `JetBrains Mono`

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- pnpm 10+ (or npm)

### Installation & Run

```bash
# Clone the repository
git clone https://github.com/virahitvin8/AVI.git
cd AVI

# Install dependencies
pnpm install

# Start Vite development server
pnpm dev

# Run unit tests
pnpm test

# Build production bundle
pnpm run build
```

---

## 📦 Production Build & Release Artifacts

The production build generates optimized, minified bundles ready for static CDN deployment, Capacitor/Tauri mobile packaging, or Android WebView integration:

- `dist/index.html` — Self-contained entry shell
- `dist/assets/index-*.js` — Minified React 19 + Motion engine + Bilingual NLP pipeline
- `dist/assets/index-*.css` — Tailwind CSS v4 compiled stylesheet
- `avi-v1.0.0-dist.zip` / `tar.gz` — Attached to GitHub Releases for direct deployment

---

## 📜 License

MIT License. Designed and developed by **Neelam.Akshit VinaY**.
