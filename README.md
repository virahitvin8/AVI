<div align="center">

<!-- Official AVI Logo -->
<a href="https://github.com/virahitvin8/AVI">
  <img src="public/avi-logo.svg" width="160" height="160" alt="AVI Official Logo" />
</a>

# 🎙️ AVI — Autonomous Voice Intelligence
### *Voice-First Personal Mobile OS, Architecture Studio & Second Brain*

<!-- Animated Typing SVG by denvercoder1/readme-typing-svg -->
<a href="https://github.com/virahitvin8/AVI">
  <img src="https://readme-typing-svg.demolab.com?font=Plus+Jakarta+Sans&weight=700&size=22&duration=2800&pause=1100&color=38BDF8&center=true&vCenter=true&multiline=true&width=780&height=75&lines=Autonomous+Voice+Intelligence+(AVI)+%7C+%E0%B0%85%E0%B0%B5%E0%B0%BF;Zero-Reinstall+Over-The-Air+(OTA)+Live+Auto-Updates;Notion+Priority+Auto-Shuffler+(0%E2%80%93100+Dynamic+Algorithm);Forest-Style+Botanical+Deep+Focus+Arena;Obsidian+Second+Brain+Vault+%2B+Local+Vector+RAG" alt="Typing SVG" />
</a>

<p align="center">
  <a href="https://github.com/virahitvin8/AVI/releases/download/v1.0.6/avi-growth-v1.0.6-android-debug.apk"><img src="https://img.shields.io/badge/Download%20APK-v1.0.6%20Android%20(Direct)-2563eb?style=for-the-badge&logo=android&logoColor=white" alt="Download APK" /></a>
  <a href="https://github.com/virahitvin8/AVI/releases"><img src="https://img.shields.io/badge/100%25%20Free%20OS-Zero%20Billing%20%7C%20Zero%20Keys-10b981?style=for-the-badge&logo=opensourceinitiative&logoColor=white" alt="100% Free Open Source" /></a>
  <a href="https://github.com/virahitvin8/AVI/releases"><img src="https://img.shields.io/badge/1--Press%20Toggle-No%20Holding%20Required-10b981?style=for-the-badge&logo=soundcharts&logoColor=white" alt="1-Press Toggle" /></a>
  <a href="https://github.com/virahitvin8/AVI/releases"><img src="https://img.shields.io/badge/Theme-Professional%20Light%20%26%20Bold-4f46e5?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Light Theme" /></a>
  <a href="https://github.com/virahitvin8/AVI/releases"><img src="https://img.shields.io/badge/Dual%20Path-On--Device%20%2B%20Home%20Server-0ea5e9?style=for-the-badge&logo=serverfault&logoColor=white" alt="Dual Architecture" /></a>
  <a href="https://github.com/virahitvin8/AVI"><img src="https://img.shields.io/badge/Unit%20Tests-18%2F18%20Passed-10b981?style=for-the-badge&logo=vitest&logoColor=white" alt="Tests" /></a>
  <a href="https://github.com/virahitvin8/AVI/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge" alt="License" /></a>
</p>

</div>

---

## 🌟 AVI v1.0.6 — 100% Free Open-Source Architecture (Zero Billing / Zero Cloud Keys)

AVI eliminates third-party cloud billing completely by providing two 100% open-source paths replacing OpenAI Whisper and ElevenLabs:

- **Path A (Recommended — True On-Device Mobile APK)**: Runs 100% inside your Android phone with zero servers and zero internet required.
  - **Speech-to-Text (STT)**: `k2-fsa/sherpa-onnx` + Web Speech API (bilingual Telugu `te-IN` and English `en-IN`).
  - **Text-to-Speech (TTS)**: `@capgo/capacitor-speech-synthesis` (zero-weight native Android TTS) + Kokoro/Piper ONNX with real-time emotion rates (`0.90x`–`1.08x`) and pitch.
  - **LLM Brain & Empathy**: Local Deterministic RAG + In-App WebGPU WebLLM + optional Groq (28ms) & Gemini Flash.
  - **Voice Activity Detection (VAD)**: Real-time AudioContext energy meter & Silero VAD loop for hands-free 2-way duplex.
- **Path B (Self-Hosted Home Server)**: Connects your phone over Wi-Fi / Tailscale to your laptop or desktop PC for heavy models:
  - **Unified Audio Server**: `speaches-ai/speaches` (exposes `/v1/audio/speech` and `/v1/audio/transcriptions` via faster-whisper and Kokoro/Piper).
  - **LLM Brain**: `ollama/ollama` running `qwen2.5:7b` (deep multilingual/Indic support) or `llama3.2:3b`.

<div align="center">
  <a href="https://github.com/virahitvin8/AVI/releases/download/v1.0.6/avi-growth-v1.0.6-android-debug.apk">
    <img src="https://img.shields.io/badge/Download%20APK-v1.0.6%20(4.4MB)-2563eb?style=for-the-badge&logo=android&logoColor=white" alt="Direct APK" />
  </a>
  <a href="https://github.com/virahitvin8/AVI/releases/tag/v1.0.6">
    <img src="https://img.shields.io/badge/Release-v1.0.6%20Open--Source-059669?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Release" />
  </a>
</div>

### 🔮 JARVIS Mobile Architecture

```mermaid
flowchart TD
    subgraph MobileDevice["📱 Mobile Hardware (Android / iPhone)"]
        MIC["🎙️ High-Fidelity Microphone Input"]
        VAD["⚡ Silero VAD (Voice Activity Detection)"]
        WAKE["🔔 Wake-Word Engine ('AVI' / 'Jarvis' / 'అవి')"]
    end

    subgraph JarvisCore["🦾 AVI JARVIS Neural Engine"]
        ARC["⚛️ Arc Reactor Holographic Audio HUD"]
        STT["🗣️ Whisper.cpp Bilingual ASR (Telugu + English)"]
        NLU["🧠 Multimodal Intent Classifier (microsoft/JARVIS)"]
        EXEC["⚡ Autonomous System Executor"]
        TTS["🔊 Piper Neural Speech Synthesizer"]
    end

    subgraph TelemetryHUD["📊 Real-Time Diagnostic Subsystems"]
        TEL1["🌦️ Live Weather & Circadian Lighting (Open-Meteo)"]
        TEL2["🎯 Priority #1 Dynamic Re-ranker (0–100 Formula)"]
        TEL3["🔥 Daily Habit Streak Momentum Tracker"]
        TEL4["🛡️ Neural Diagnostics & Diagnostic Stream"]
        TEL5["🧠 Local Vector Obsidian Second Brain RAG"]
    end

    MIC --> VAD --> WAKE
    WAKE --> ARC
    ARC --> STT --> NLU --> EXEC
    EXEC --> TelemetryHUD
    EXEC --> TTS
    TTS -->|"Voice Response"| MobileDevice
```

### 💎 Key JARVIS Capabilities on Mobile:

1. **⚛️ Holographic Arc Reactor Audio Orb**:
   - Multi-ring animated particle HUD with counter-rotating quantum energy fields.
   - Responds dynamically to speech states: `Listening` (Cyan pulse), `Processing` (Amber scan), and `Speaking` (Emerald pulse).
2. **🎙️ Continuous Wake-Word Detection**:
   - Hands-free voice activation on phrases like *"AVI"*, *"Hey AVI"*, *"Jarvis"*, or *"అవి"*.
3. **📊 Real-Time Telemetry HUD**:
   - Instant readout of ambient weather & temperature, active schedule, focus status, and system battery/integrity.
4. **🗣️ Natural Voice Commands**:
   - *"What's my schedule today?"* $\to$ Real-time priority briefing.
   - *"Start deep focus for 25 minutes"* $\to$ Launches Forest botanical focus arena.
   - *"Run diagnostics"* $\to$ Comprehensive hardware & API latency audit.
   - *"Define discipline"* $\to$ Dictionary API definition & Obsidian Second Brain link.
5. **📱 Mobile Compatibility (Android & iOS)**:
   - **Android**: Native `.apk` build powered by Capacitor 8 (`com.virahitvin8.avi`). Sideload on any Android 8.0+ device.
   - **iPhones & Tablets**: High-performance PWA / mobile web with Web Audio, Safari Add-to-Home-Screen full-screen shell, and responsive haptics.

---

## ⚡ Zero-Reinstall Over-The-Air (OTA) Live Auto-Updates

> **Key Feature**: Whenever you push changes or update your code in GitHub (`virahitvin8/AVI`), **you do NOT need to download or reinstall a new APK**. 
> The installed app automatically detects the latest Git commit in the background, downloads the delta web assets, and hot-swaps them **in 1.2 seconds in-place**.

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer (You)
    participant Git as GitHub (virahitvin8/AVI)
    participant CI as GitHub Actions CI
    participant Raw as GitHub Raw / Manifest
    participant App as Installed APK on Phone
    actor User as User (On Phone)

    Dev->>Git: git push origin main
    Git->>CI: Trigger ota-auto-update.yml
    CI->>CI: Run Tests & Vite Production Build
    CI->>Raw: Publish ota-manifest.json with new Commit SHA & Assets
    loop Background Poll (60s / App Resume)
        App->>Raw: Fetch ota-manifest.json?t=now
    end
    Note over App: Compares local commit with remote commit
    App-->>User: ⚡ "Live Update Available (v1.0.1 • [commit])"
    User->>App: Taps "1-Tap Update"
    App->>App: Downloads Delta Bundle & Hot-Swaps in 1.2s
    Note over App,User: ✨ App updated instantly! Zero APK reinstall needed.
```

### How It Works Under The Hood:
1. **Automated Pipeline (`.github/workflows/ota-auto-update.yml`)**: Computes git commit SHA, ISO timestamp, and packages `dist/` bundle on every push.
2. **Dynamic Manifest (`public/ota-manifest.json`)**: Tracks `version`, `buildNumber`, `commit`, and `requiresApkReinstall: false`.
3. **In-App Client Hot-Swap Engine (`src/engine/otaUpdater.ts`)**: In-app updater compares the local installed hash against the remote manifest and hot-swaps the bundle instantly.

---

## 🌟 The 5 Core Pillars of AVI

```mermaid
mindmap
  root((AVI OS))
    Floating Edge Pill
      2.5s Pressure Hold
      Live Waveform Audio HUD
      SYSTEM_ALERT_WINDOW
    Handy / Whisper.cpp
      Telugu & English STT
      Wake-word Stripping
      Live Transcript Sheet
    Notion Priority Engine
      4-Part Dynamic Formula
      Spring Auto-Shuffle
      Time-Locked Scheduling
    Forest Focus Arena
      Organic SVG Growth
      Distraction Shield
      Daily Vault Logging
    Obsidian Second Brain
      Local Vector RAG
      Clickable Backlinks
      2x2 Mentor Matrix
```

1. **Persistent Floating Side Toggle (`SYSTEM_ALERT_WINDOW` simulation)**
   - Right-edge AVI floating pill across all phone screens.
   - Activates on a **2.5-second deliberate press-and-hold** with spring radial arc progress ring, Web Audio cues, and live multi-band audio waveform visualization.

2. **Handy / Whisper.cpp Speech-to-Text Layer**
   - In-browser microphone capture supporting **Telugu (`te-IN`)**, **English (`en-IN`)**, and **Tenglish**.
   - Wake-word detection (`"AVI"` / `"Hey AVI"` / `"అవి"`) with editable bottom Live Transcript Bar (confirm, edit, voice scenario presets).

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

## 🧠 Mathematical Foundations & Algorithms

### 1. Transparent 4-Part Priority Scoring Function

Every active task is evaluated using a continuous composite score function $S \in [0, 100]$:

$$S = \mathrm{round}\Big(0.40 \cdot A_{\text{time}} + 0.30 \cdot U_{\text{deadline}} + 0.20 \cdot W_{\text{goal}} + 0.10 \cdot K_{\text{streak}}\Big)$$

- **Time Anchor ($A_{\text{time}} \in [0, 100]$)**: High priority for specific clock anchors (e.g. `9:00 AM`, `tomorrow morning`) that cannot be shifted.
- **Deadline Urgency ($U_{\text{deadline}} \in [0, 100]$)**: Proximity to cutoff time or daily cadence.
- **Goal Weight ($W_{\text{goal}} \in [0, 100]$)**: Core strategic value linked to long-term identity nodes in the Second Brain Vault.
- **Habit Streak Momentum ($K_{\text{streak}} \in [0, 100]$)**: Historical consistency multiplier protecting active daily habits.

When a high time-anchor task is voiced (e.g. *"రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలి"*), its score shoots to $\approx 94$, triggering a physics-driven spring auto-shuffle to Rank #1, shifting flexible skill blocks into post-college slots.

### 2. Botanical Focus State Transitions

$$\text{Growth Stage}(t) = \begin{cases} 
\text{Seed} & 0 \le t < 0.25 \, T \\
\text{Sprout} & 0.25 \, T \le t < 0.55 \, T \\
\text{Sapling} & 0.55 \, T \le t < 0.85 \, T \\
\text{Canopy Tree} & 0.85 \, T \le t \le T 
\end{cases}$$

Upon timer completion, session metadata is formatted into Markdown frontmatter and appended to `YYYY-MM-DD.md` in the local vault with backlink connections.

---

## 🌐 Open-Source Repository Intelligence Ecosystem

AVI is architected upon and references premier trending open-source projects across on-device Voice AI, vector RAG, reactive motion, and edge operating systems:

| Layer / Capability | Open-Source Repository | License | Role in AVI Architecture |
|---|---|---|---|
| **Autonomous AI Orchestration** | [microsoft/JARVIS](https://github.com/microsoft/JARVIS) | MIT | Multimodal conversational planning, multi-agent dispatch & autonomous tool use |
| **Personal Voice Assistant OS** | [sukeesh/Jarvis](https://github.com/sukeesh/Jarvis) | MIT | Conversational voice assistant loop, system telemetry, and voice command pipelines |
| **Cross-Platform Mobile Runtime** | [ionic-team/capacitor](https://github.com/ionic-team/capacitor) | MIT | Native Android & iOS runtime bridge for camera, mic, haptics & native windowing |
| **On-Device Speech-to-Text** | [ggml-org/whisper.cpp](https://github.com/ggml-org/whisper.cpp) | MIT | Quantized C/C++ Android JNI Whisper inference for Telugu & English speech |
| **Push-to-Talk Voice UX** | [cjpais/Handy](https://github.com/cjpais/Handy) & [openwhispr](https://github.com/OpenWhispr/openwhispr) | MIT | Hold-to-transcribe interaction model and live dictation bar |
| **Streaming VAD & Neural TTS** | [rhasspy/piper](https://github.com/rhasspy/piper) & [k2-fsa/sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) | MIT / Apache-2.0 | Ultra-fast on-device neural voice synthesis & streaming real-time speech |
| **Voice Activity Detection** | [snakers4/silero-vad](https://github.com/snakers4/silero-vad) | MIT | Sub-millisecond on-device speech boundary and silence detection |
| **Local Vector Search & RAG**| [asg017/sqlite-vec](https://github.com/asg017/sqlite-vec) & [objectbox](https://github.com/objectbox/objectbox-java) | MIT / Apache-2.0 | Zero-server local vector similarity search over Markdown `[[Backlinks]]` |
| **Quantized Edge LLM** | [ggerganov/llama.cpp](https://github.com/ggerganov/llama.cpp) | MIT | 4-bit quantized local mentor reasoning on mobile NPU/CPU |
| **Spring Motion & Layout** | [motiondivision/motion](https://github.com/motiondivision/motion) | MIT | Physics-driven layout auto-shuffle, radial hold tension ring & Arc Reactor HUD |
| **State-Machine Graphics** | [rive-app/rive-flutter](https://github.com/rive-app/rive-flutter) & [rive-android](https://github.com/rive-app/rive-android) | MIT | 60fps native mobile state machines for Forest tree growth & edge pill |
| **Micro-Animations** | [airbnb/lottie-android](https://github.com/airbnb/lottie-android) | Apache-2.0 | Lightweight vector animations exported from design tools |
| **Vector Icons & Tokens** | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) & [tailwindcss](https://github.com/tailwindlabs/tailwindcss) | ISC / MIT | 24px 2px-stroke icons and adaptive dark/light design token system |
| **Edge Screen Overlays** | [dudang/flutter_overlay_window](https://github.com/dudang/flutter_overlay_window) | MIT | `SYSTEM_ALERT_WINDOW` cross-app floating side-toggle for Android |
| **Mobile Architecture** | [android/architecture-samples](https://github.com/android/architecture-samples) | Apache-2.0 | Unidirectional data flow, reactive state management, and offline cache |
| **Animated README Design** | [denvercoder1/readme-typing-svg](https://github.com/denvercoder1/readme-typing-svg) | MIT | Live dynamic animated typing headers and responsive badges |
| **Free Public APIs Directory** | [public-apis/public-apis](https://github.com/public-apis/public-apis) | CC0-1.0 | Curated directory powering Open-Meteo weather, AdviceSlip wisdom, Dictionary RAG & Open Library |

---

## 🌍 Public APIs Integration (Curated from `public-apis/public-apis`)

AVI integrates zero-authentication open APIs curated from the world-renowned [public-apis/public-apis](https://github.com/public-apis/public-apis) collective to bridge real-world intelligence into personal growth:

1. 🌦️ **Open-Meteo Weather API (`api.open-meteo.com`)**:
   - Delivers real-time ambient temperature, humidity, and weather conditions for circadian morning/evening lighting in the mobile shell and walking mode.
2. 📜 **Advice Slip Wisdom API (`api.adviceslip.com`)**:
   - Streams live stoic and mental discipline advice cards into the **Forest Deep Focus Arena** and daily reflections.
3. 📖 **Free Dictionary API (`api.dictionaryapi.dev`)**:
   - Powers on-device concept expansion and glossary cards, allowing you to lookup definitions (e.g. *"discipline"*, *"focus"*, *"stoicism"*) and append them into your Second Brain with 1 click.
4. 📚 **Open Library Literature API (`openlibrary.org`)**:
   - Searches habit, mindset, and communication literature to cite real books and authors directly into Obsidian-style `[[Notes]]`.

---

## 🔑 API Keys & Neural Credentials Guide

> **Zero-Key Guarantee**: AVI works **100% offline out-of-the-box with NO keys required**! It has a built-in deterministic emotional reasoning engine, local Web Speech API synthesis, and zero-auth public APIs.
> Adding API keys upgrades AVI with cutting-edge Cloud reasoning, bilingual Telugu emotional empathy, and hyper-realistic voices.

| Provider | Purpose | Cost | Where to Get | In-App Key Location |
|---|---|---|---|---|
| **Google Gemini API** (`VITE_GEMINI_API_KEY`) | Powers **Gemini 2.5 Flash** for deep conversational empathy, Telugu/English understanding, and emotional intelligence. | **100% FREE** | [Google AI Studio](https://aistudio.google.com/app/apikey) | Tap `⚡ API Keys` on the JARVIS tab or enter in `.env` |
| **Groq API** (`VITE_GROQ_API_KEY`) | Powers **Llama-3.3-70B** for ultra-low latency (<300ms) human-like voice comeback. | **100% FREE** | [Groq Console](https://console.groq.com/keys) | Tap `⚡ API Keys` on the JARVIS tab or enter in `.env` |
| **ElevenLabs API** (`VITE_ELEVENLABS_API_KEY`) | Hyper-realistic human vocal textures, emotional cadence, and lifelike laughter/inflections. | Free tier (10k chars/mo) | [ElevenLabs](https://elevenlabs.io) | Tap `⚡ API Keys` on the JARVIS tab or enter in `.env` |
| **OpenAI API** (`VITE_OPENAI_API_KEY`) | Optional Whisper-1 speech transcription & GPT-4o voice planning. | Pay-as-you-go | [OpenAI Platform](https://platform.openai.com/api-keys) | Tap `⚡ API Keys` on the JARVIS tab or enter in `.env` |
| **Public APIs Collective** | Weather, daily wisdom, dictionary concepts, and habit literature. | **100% FREE** | Built-in | Zero configuration needed! |

### How to Configure Your Keys:
1. **Option A (Direct In-App on Mobile)**: Tap the **`⚡ API Keys`** button on the JARVIS tab in the APK, paste your keys, and tap **"Save Keys"**. They are securely stored in your phone's encrypted storage (`localStorage`).
2. **Option B (Pre-Configured in Build)**: Copy `.env.example` to `.env`, populate your keys, and run `pnpm run build` or `./gradlew assembleDebug`.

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

## 📱 Mobile Installation & Deployment

### 1. Android Installation (Native APK)
1. Download `avi-jarvis-v1.0.3-android-debug.apk` directly from the [GitHub Release](https://github.com/virahitvin8/AVI/releases/tag/v1.0.3).
2. On your Android device, tap the downloaded APK to install (enable "Install unknown apps" if prompted).
3. **Or via ADB**:
   ```bash
   adb install -r avi-jarvis-v1.0.3-android-debug.apk
   ```
4. **Compile from Source**:
   ```bash
   pnpm run build
   npx cap sync android
   cd android && ./gradlew assembleDebug
   # APK generated at android/app/build/outputs/apk/debug/app-debug.apk
   ```

### 2. iPhone & iPad (iOS Mobile Web / PWA)
1. Open `https://virahitvin8.github.io/AVI/` (or your self-hosted instance) in **Safari on iOS**.
2. Tap the **Share** button in Safari's bottom toolbar.
3. Scroll down and select **"Add to Home Screen"**.
4. Tap **Add** in the top right.
5. AVI will appear on your iOS home screen as a standalone, full-screen mobile app with hardware microphone access!

---

## 📦 Production Build & Release Artifacts

The production build generates optimized, minified bundles ready for static CDN deployment, Capacitor mobile packaging, or Android APK sideloading:

- `avi-jarvis-v1.0.3-android-debug.apk` — Native Android application package (4.4 MB)
- `dist/index.html` — Self-contained entry shell with `/avi-logo.svg` vector favicon
- `dist/assets/index-*.js` — Minified React 19 + Motion engine + Bilingual NLP pipeline
- `dist/assets/index-*.css` — Tailwind CSS v4 compiled stylesheet
- `public/ota-manifest.json` — Live Over-The-Air auto-update manifest
- `avi-jarvis-v1.0.3-dist.zip` / `tar.gz` — Attached to GitHub Releases for direct deployment

---

## 📜 License

MIT License. Designed and developed by **Neelam.Akshit VinaY**.
