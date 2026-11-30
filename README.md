<div align="center">

<img src="public/avi-logo.svg" width="132" height="132" alt="AVI app icon" />

# AVI

### Autonomous Voice Intelligence — a voice-first personal growth, memory and career companion

<a href="https://github.com/virahitvin8/AVI">
  <img src="https://readme-typing-svg.demolab.com?font=Plus+Jakarta+Sans&weight=700&size=20&duration=3000&pause=900&color=2563EB&center=true&vCenter=true&multiline=true&width=760&height=80&lines=Speak+once.+AVI+remembers+everything+that+matters.;On-device+voice+%C2%B7+Telugu+%2B+English+%C2%B7+No+paid+APIs;Installed+once%2C+updated+forever+%E2%80%94+straight+from+GitHub" alt="Animated headline" />
</a>

<p>
  <a href="https://github.com/virahitvin8/AVI/releases/download/v1.0.7/avi-growth-v1.0.7-android-debug.apk"><img src="https://img.shields.io/badge/Download%20APK-v1.0.7%20Android-2563eb?style=for-the-badge&logo=android&logoColor=white" alt="Download APK" /></a>
  <img src="https://img.shields.io/badge/version-1.0.7-2563eb?style=for-the-badge" alt="Version 1.0.7" />
  <img src="https://img.shields.io/badge/android-Official%20App%20Icon%20Embedded-3ddc84?style=for-the-badge&logo=android&logoColor=white" alt="Official Android Icon" />
  <img src="https://img.shields.io/badge/updates-OTA%20live%20%C2%B7%200%20reinstalls-10b981?style=for-the-badge" alt="OTA updates" />
  <img src="https://img.shields.io/badge/tests-26%2F26%20passing-059669?style=for-the-badge&logo=vitest&logoColor=white" alt="Tests" />
  <img src="https://img.shields.io/badge/license-MIT-f59e0b?style=for-the-badge" alt="MIT license" />
</p>

</div>

---

## What AVI is

AVI is a mobile app that listens when **you** decide to talk, keeps a private second brain of what you said, and turns those notes into a clear next step for your career and personal growth.

- **One tap, one breath, one thought.** Recording is a single press — you never have to keep your finger on the button.
- **Memory that answers back.** Every reflection, deadline and habit is written into a local vault and recalled later in conversation.
- **Quietly intelligent.** Speech runs on the phone, so the app stays useful on a plane, on a walk, or with no signal at all.
- **Telugu + English.** Recognition, replies and the interface all switch between తెలుగు, English, or both at once.

---

## Live updates — install once, stay current

> Push code to GitHub and the app on your phone picks it up by itself. No APK hunting, no reinstall, no data loss.

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer
    participant Git as GitHub (main)
    participant CI as Actions
    participant Pages as GitHub Pages
    participant App as AVI on your phone

    Dev->>Git: push
    Git->>CI: build · test · package
    CI->>Git: refresh ota-manifest.json
    CI->>Pages: deploy web bundle
    App->>Git: poll manifest (launch · every 60s · on resume)
    App->>App: newer build? clear caches + hot reload
    App-->>Dev: running the newest code, same install
```

How it is wired:

| Piece | What it does |
| --- | --- |
| `capacitor.config.json` → `server.url` | The installed app loads its interface from the published site, so new builds go live immediately. `errorPath: index.html` falls back to the bundled copy when offline. |
| `src/engine/otaUpdater.ts` | Fetches the manifest, compares build number → version → commit, and applies the update. |
| `src/components/mobile/OtaUpdateBanner.tsx` | Gentle in-app notice with **Update now** and **Get APK**. |
| `.github/workflows/ota-auto-update.yml` | Tests, builds, publishes Pages, refreshes the manifest and assembles a fresh APK on every push. |

The first install after this change is the only manual one — from then on the phone follows `main` on its own.

---

## Recording modes

Set the gesture once in **Settings → Voice toggle**, and it is remembered:

| Mode | Behaviour | Best for |
| --- | --- | --- |
| **1-Press** | Tap to start, tap to send. Recording continues while you think. | Everyday journaling and task capture |
| **Hold** | Speak while holding the dial, release to finish. | Quick one-line thoughts in public |
| **Hands-Free** | Listens continuously, detects when you stop speaking, replies aloud, then listens again. | Reflective conversations while walking |

The same choices appear under the voice dial, so the mode is always one tap away.

---

## What lives inside

```mermaid
mindmap
  root((AVI))
    Voice
      One-press recording
      Hold-to-talk
      Hands-free duplex
      Telugu + English
    Memory
      Markdown vault
      Backlinks and tags
      Local retrieval
    Growth
      Priority scoring
      Deep focus timer
      Habit streaks
    Career
      Mentors in four lenses
      Weekly direction
    Privacy
      On-device speech
      Keys stay on the phone
```

### Priorities that rank themselves

Every task gets a 0–100 score from four transparent signals:

```
score = 0.40 × time anchor
      + 0.30 × deadline urgency
      + 0.20 × goal weight
      + 0.10 × habit streak
```

Say *"I have to be at college early tomorrow morning"* and that task rises to the top while flexible practice blocks slide later — with a smooth spring animation instead of a jarring jump.

### Focus that grows

A 25 / 45 / custom-minute timer draws a small plant that grows from seed to canopy as you stay with one task. When the session ends, it is written into the vault with the date and the task.

### Mentors in four lenses

Each reply is structured so it stays useful instead of vague:

1. **What you said** — reflected back accurately.
2. **Pattern** — what your vault already knows about you.
3. **Next step** — one concrete action for today.
4. **Direction** — how it connects to where you are going.

---

## Design

| Element | Choice |
| --- | --- |
| Base | Light, airy surfaces (`#F4F7FF`) with saturated blue → violet gradients |
| Material | Glass panels, soft inner highlights, layered shadows |
| Accents | Sky `#0EA5E9`, Blue `#2563EB`, Indigo `#4F46E5`, Violet `#7C3AED`, Mint `#10B981` |
| Type | Plus Jakarta Sans for UI, Noto Sans Telugu for తెలుగు, Caveat for handwritten notes |
| Motion | Spring physics for layout shifts, subtle breathing on the logo, reduced-motion respected |

A dark variant is available from the header for night reading, but the app opens in the light theme.

---

## Logo

The mark is a bold **A** whose crossbar is a voice waveform, crowned by a mint sprout — voice plus growth, in one shape. It ships as:

- `public/avi-logo.svg` — the source of truth
- `public/icons/*.png` — launcher, maskable and iOS touch icons
- `android/app/src/main/res/mipmap-*` — every Android density, round included
- `android/app/src/main/res/drawable/ic_launcher_foreground.xml` — adaptive icon vector
- Android 12+ splash screen generated from the same artwork

<div align="center">
  <img src="public/icons/icon-192.png" width="96" height="96" alt="AVI icon 192" />
  <img src="public/icons/icon-512.png" width="96" height="96" alt="AVI icon 512" />
</div>

---

## Free and open source by default

No paid speech vendors. No billing surprises. Everything below runs without a key.

| Layer | Project | Licence | Role in AVI |
| --- | --- | --- | --- |
| Mobile runtime | [ionic-team/capacitor](https://github.com/ionic-team/capacitor) | MIT | Native Android shell, mic access, splash and icons |
| Native speech out | [@capgo/capacitor-speech-synthesis](https://github.com/Cap-go/capacitor-speech-synthesis) | MIT | Zero-weight speech synthesis on the phone |
| Neural speech out | [k2-fsa/sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) · [rhasspy/piper](https://github.com/rhasspy/piper) | Apache-2.0 / MIT | Optional Kokoro / Piper voices |
| Speech to text | [ggml-org/whisper.cpp](https://github.com/ggml-org/whisper.cpp) | MIT | On-device bilingual transcription |
| Voice activity | [snakers4/silero-vad](https://github.com/snakers4/silero-vad) | MIT | Speech start / stop boundaries |
| Local model server | [ollama/ollama](https://github.com/ollama/ollama) | MIT | *Optional* Path B reasoning on your own PC |
| Local audio server | [speaches-ai/speaches](https://github.com/speaches-ai/speaches) | MIT | *Optional* faster-whisper + Kokoro endpoint |
| In-app LLM | [mlc-ai/web-llm](https://github.com/mlc-ai/web-llm) | Apache-2.0 | WebGPU reasoning inside the WebView |
| Motion | [motiondivision/motion](https://github.com/motiondivision/motion) | MIT | Spring layout and micro-animations |
| Icons | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | ISC | Interface iconography |

### Optional keys (free tiers, plain REST)

| Key | Provider | Why |
| --- | --- | --- |
| `VITE_GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) | Deeper bilingual reasoning and empathy |
| `VITE_GROQ_API_KEY` | [Groq Console](https://console.groq.com/keys) | Very fast Llama 3.3 70B replies |

Without them AVI answers from its deterministic local engine — the app never blocks on a key. Keys can be entered in **Settings → AI keys** and stay in the phone's local storage, or pre-filled through `.env` (see `.env.example`).

### Two ways to run the stack

```mermaid
flowchart LR
    subgraph A["Path A · fully on-device"]
        A1[Microphone] --> A2[On-device STT]
        A2 --> A3[Local reasoning]
        A3 --> A4[Native TTS]
    end
    subgraph B["Path B · optional home server"]
        B1[Microphone] --> B2[Speaches / Ollama on your PC]
        B2 --> B3[Kokoro or Piper voice]
    end
```

Path A needs nothing but the phone. Path B is for heavier models on your own network — set the URLs in **Settings → Local server**.

---

## Install

### Android (recommended)

1. Open the latest [release](https://github.com/virahitvin8/AVI/releases) and download the APK.
2. Allow "Install unknown apps" for your browser when prompted, then install.
3. Open AVI, grant the microphone permission, and tap the dial once to record.
4. From now on the app updates itself from GitHub — you only reinstall if you delete it.

### Build it yourself

```bash
git clone https://github.com/virahitvin8/AVI.git
cd AVI
pnpm install
pnpm dev          # browser preview
pnpm test         # unit tests
pnpm run build    # production web bundle
npx cap sync android
cd android && ./gradlew assembleDebug
# android/app/build/outputs/apk/debug/app-debug.apk
```

### iPhone / iPad

Open the published site in Safari, choose **Share → Add to Home Screen**, and AVI runs full-screen with microphone access.

---

## Project layout

```
src/
  App.tsx                      app shell, theme, wiring
  components/mobile/           phone UI: voice, today, focus, vault, mentor, settings
  components/mobile/OtaUpdateBanner.tsx
  engine/otaUpdater.ts         live update client
  engine/personalOsEngine.ts   tasks, vault, reasoning routing
  engine/emotionalIntelligence.ts
  services/nativeAudioService.ts  speech out + voice activity
public/
  avi-logo.svg  avi-mark.svg  icons/  ota-manifest.json
android/
  app/src/main/res/            launcher icons, splash, colours, theme
.github/workflows/
  ota-auto-update.yml          build → publish → manifest → APK
```

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Local preview server |
| `pnpm run build` | Production bundle |
| `pnpm test` | Vitest suite |
| `pnpm run typecheck` | Strict TypeScript check |
| `pnpm format` | oxfmt |

## Privacy

Speech happens on the device. Notes, tasks, sessions and API keys live in the phone's own storage. Nothing is uploaded unless you explicitly configure an optional cloud key or your own local server.

## Licence

MIT © Neelam Akshit Vinay
