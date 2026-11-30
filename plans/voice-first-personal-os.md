# AVI — Voice-First Personal AI Mobile OS & Architecture Studio Plan

## 1. Product Vision & Scope
Build **AVI** (*Autonomous Voice Intelligence / అవి*), an exhibition-quality, fully working **Interactive Mobile App Prototype (390×844 Android Frame) + Architecture & Figma Blueprint Studio** in React 19, TypeScript, Tailwind CSS v4, and open-source motion/design libraries.

AVI unifies five open-source/productivity pillars into one cohesive voice-first experience:
1. **Persistent Floating Side Toggle (`SYSTEM_ALERT_WINDOW` simulation)**: Right-edge **AVI** floating pill across all phone screens (including a simulated Android Home / Walking Mode screen) with `aria-label="Hold 2.5 seconds or press Space to activate AVI"` that activates only after a **2.5-second press-and-hold** with spring-animated radial arc, Web Audio subtle feedback cue, and live multi-band audio waveform.
2. **Handy / Whisper.cpp Live Speech-to-Text Layer**: Real browser microphone capture (`SpeechRecognition` supporting `te-IN` Telugu & `en-IN` English/Tenglish) with wake-word stripping (`"AVI"` / `"అవి"`) and an editable bottom Live Transcript Bar (edit/confirm/cancel + instant voice scenario presets).
3. **Notion-Style Dynamic Priority Planner (Auto-Shuffle Engine)**: Tasks scored dynamically from `0–100` using `(TimeAnchor × 0.40) + (DeadlineUrgency × 0.30) + (GoalWeight × 0.20) + (HabitStreak × 0.10)`. Adding a time-anchored utterance (e.g., *"నేను రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలి"*) visibly re-scores and spring-animates task order in real time, shifting flexible skill blocks (e.g., *"డీప్ వాయిస్ ప్రాక్టీస్"*) into available post-college slots.
4. **Forest-Style Deep Focus Arena**: Circular countdown timer (25m / 45m / custom demo speed), animated organic SVG botanical growth stages, distraction-shield toggle, and automatic session logging back into the daily Markdown vault and habit streak score.
5. **Obsidian-Style Second Brain Vault + 2×2 AVI Companion**:
   - **Markdown + Local Vector RAG Memory**: Interactive SVG knowledge graph (`[[Deep Voice Learning]]`, `[[Morning College Routine]]`, `[[Personal Discipline]]`, daily `YYYY-MM-DD.md` logs), `#tag` filter chips, backlink navigation, and local similarity retrieval.
   - **2×2 AVI Mentor Communication Engine**: Every voice/text interaction produces a structured 4-quadrant response in **AVI**'s grounded mentor persona + spoken TTS reply (`speechSynthesis`):
     - `01 · INPUT (నువ్వు చెప్పింది / What You Said)`
     - `02 · CONTEXT (నువ్వు చేస్తున్నది / Past Pattern & RAG Context)`
     - `03 · ACTION (ఇలా చేస్తే బాగుంటుంది / Concrete Next Step & Schedule Change)`
     - `04 · VISION (నువ్వు చేయాలనుకుంటున్నది / Long-Term Identity & Vault Link)`
   - **Zero-Key Smart Local Engine + Optional Free Cloud LLM**: Works immediately out-of-the-box via a deterministic bilingual intent & RAG synthesis engine responding as **AVI**, and allows entering a user's own free **Gemini 2.5 Flash** or **Groq (Llama 3.3)** API key in the **Models & Privacy Hub** (`avi_api_keys`, isolated from demo state) for live LLM inference.

---

## 2. Open-Source Design, Motion Graphics & Workspace Layout

### Typography, Open-Source Motion & Icon Stack (`package.json`, `index.html`, `src/index.css`)
- Set `"name": "avi-personal-os"` in `package.json` and `<title>AVI — Voice-First Personal OS</title>` in `index.html`.
- Load open-source Google Fonts: **`Plus Jakarta Sans`** (UI headings/labels), **`Noto Sans Telugu`** (clean Telugu script rendering), and **`JetBrains Mono`** (scores, timestamps, Markdown syntax, latency badges).
- **Open-Source UI, Motion Graphics & Animation Libraries**:
  - **`motion` (`motiondivision/motion` MIT open-source engine)**:
    - Physics-based `layout` spring reordering for Notion Priority Auto-Shuffle task cards and rank-up badges.
    - Spring bottom-sheet choreography (`AnimatePresence`) for the Live Transcript Bar and 2×2 AVI quick mentor popups.
    - Continuous harmonic multi-ring orb animation for the Dual Voice Orb (User vs AVI speaking states), 2.5s radial hold tension morphing, and animated SVG botanical focus growth stages.
    - Interactive force-inspired SVG Mind Graph node transitions and active pipeline data-packet pulses in `ArchitectureStudio.tsx`.
  - **`lucide-react` (`lucide-icons/lucide` ISC open-source vector icon library)**: Crisp vector icons across all mobile tabs, audio waveforms, vault graph controls, and blueprint studio (zero emojis).
  - **Open-Source Design & Motion Repo Blueprint Matrix (showcased in `ArchitectureStudio.tsx`)**: Documents and links both the Web Studio open-source stack and target Android/Flutter open-source design/motion repos:
    - Motion & Vector State Machines: `motiondivision/motion`, `rive-app/rive-flutter` & `rive-app/rive-android` (interactive 2.5s hold state machine & Forest tree growth), `airbnb/lottie-android` (micro-animations).
    - Design Systems & Icons: `lucide-icons/lucide`, `material-components/material-components-android` (M3 adaptive tokens), `radix-ui/colors` / Tailwind CSS (`tailwindlabs/tailwindcss`).
    - Voice, AI & Local Memory: `cjpais/Handy`, `OpenWhispr/openwhispr`, `ggml-org/whisper.cpp`, `k2-fsa/sherpa-onnx`, `asg017/sqlite-vec`, `objectbox/objectbox-java`, `rhasspy/piper`.
- **Telugu Diacritic (Ottulu / Gunintalu) Protection**: Enforce minimum `line-height: 1.65`–`1.75` and generous vertical padding (`py-1` / `leading-relaxed`) on Telugu text blocks, chips, and badges, avoiding tight `overflow: hidden` or fixed single-line heights that clip top/bottom Telugu glyphs—especially at `375px` Mobile-Only width.
- Support **Dark Mode** (obsidian slate `#090D16`, surface `#111827`, cobalt `#2563EB`, emerald/teal `#0D9488`, amber `#D97706`) and **Light Utilitarian Blueprint Mode** (`#FFFFFF` paper, `#0F172A` ink, `#1D4ED8` cobalt, `#0F766E` teal) plus a **Bilingual Toggle (`EN + తెలుగు` / `తెలుగు` / `EN`)**.

### Dual-Workspace Shell (`src/App.tsx`)
- **Top AVI Studio Toolbar**:
  - **AVI** wordmark + version badge (`AVI — Voice-First Personal OS`), workspace view switcher (`Split Studio`, `Mobile Only`, `Architecture & Figma Spec`), Bilingual mode toggle, Dark/Light theme toggle, and quick "Simulate Walking Voice Command" triggers.
- **Left/Center Pane — Interactive 390×844 Android Phone Simulator**:
  - Realistic Android status bar, **AVI** mobile shell header, navigation pill, and optional **"Outside App / Walking Lock-Screen Context"** toggle so the user can test holding the AVI floating edge pill over another screen.
  - **Persistent Right-Edge AVI Floating Pill (`EdgeFloatingOverlay.tsx`)** with tooltip/badge and 4 Figma component states: `Idle` (semi-transparent edge tab), `Holding` (0.0s → 2.5s spring radial progress ring + millisecond counter), `Listening` (live audio bars + editable Whisper transcript verification sheet), and `AI Speaking` (2-way harmonic orb pulse + 2×2 AVI mentor summary card).
  - **5 Core Mobile Tabs**:
    1. `Today` — Notion Priority Hub with spring-animated `layout` auto-shuffle cards, P1/P2/P3 badges, transparent score pill, and rank-up indicator.
    2. `Focus` — Forest Deep Focus Arena with circular countdown timer, animated SVG botanical growth stages (`seed` → `sprout` → `sapling` → `canopy`), fast-forward completion test control, and DND shield toggle.
    3. `Brain` — Obsidian Mind Graph & Vault with interactive SVG node graph, `#tag` filter chips, and `.md` editor/viewer supporting clickable `[[Backlinks]]`.
    4. `AVI` — 2-Way AVI Companion with harmonic Dual Voice Orb, 4-quadrant `2×2` mentor cards, clickable `[[Memory Citation Chips]]`, and 2-way TTS voice playback controls.
    5. `Models` — Models & Privacy Hub (`src/components/mobile/ModelsPrivacyTab.tsx`): Browser-vs-Native Whisper indicator, Tiny/Base model selector, Offline/Cloud toggle, masked Gemini/Groq API key inputs (`avi_api_keys`), UTF-8 `avi-vault-YYYY-MM-DD.md` / `.json` export, and API-key-preserving "Reset Demo State".
- **Right Pane — AVI System Architecture & Figma Blueprint Studio (`src/components/studio/ArchitectureStudio.tsx`)**:
  - **Tab 1: Live 5-Layer Pipeline, Latency Chart & Open-Source Repo Matrix**: Animated 5-layer AVI pipeline highlighting active layers during voice commands, `~1,600 ms` latency bar breakdown, and complete Open-Source GitHub Stack (Voice/RAG + Motion/Design repos).
  - **Tab 2: 4-Part Score & JSON Inspector**: Shows the exact 4 weighted sub-scores (`TimeAnchor × 0.40`, `DeadlineUrgency × 0.30`, `GoalWeight × 0.20`, `HabitStreak × 0.10` → total `~94`) for every task alongside the live `2×2` AVI mentor JSON payload (`overflow-x-auto` safe at `1024px–1280px`).
  - **Tab 3: AVI Figma 4-Component Set Showcase & Master Prompt**: Interactive states for `AVI Edge Pill (4 States)`, `Live Transcript Bar`, `Priority Task Row`, and `Memory Citation Chip`, `390×844` / 8pt grid specs, motion spring tokens, and one-click **Copy AVI Master Prompt** / **Download AVI Blueprint (`.md`)**.
  - **Tab 4: 6-Week Android Build Roadmap**: Actionable Flutter / Kotlin JNI + `SYSTEM_ALERT_WINDOW` + Rive/Lottie motion roadmap and Android vs iOS Action Button platform guidance.

---

## 3. Core Engine, Storage Isolation & Edge-Case Handling (`src/engine/personalOsEngine.ts`)

1. **Versioned State (`avi_personal_os_v1`) vs Isolated API Keys (`avi_api_keys`)**:
   - Persist app state (tasks, vault notes, focus sessions, habit streak, AVI mentor exchanges, Whisper/theme preferences) under `localStorage` key **`avi_personal_os_v1`**, wrapped in `try/catch` with schema version & shape validation so malformed/corrupted JSON falls back cleanly to seeded `v1` state without crashing.
   - Persist optional Gemini/Groq credentials strictly separately under **`avi_api_keys`** (defaulting to `sessionStorage`, with an explicit local-prototype-only `localStorage` toggle).
   - **"Reset Demo State"** resets `avi_personal_os_v1` in memory + `localStorage` immediately without touching `avi_api_keys`. A separate explicit **"Clear API Keys"** button removes saved credentials.
2. **Deterministic 4-Part Priority Scorer**:
   - Formula: `Math.round(timeAnchor * 0.40 + deadlineUrgency * 0.30 + goalWeight * 0.20 + habitStreak * 0.10)`.
   - Returns full `PriorityBreakdown` (`timeAnchor`, `deadlineUrgency`, `goalWeight`, `habitStreak`, `weightedTime`, `weightedUrgency`, `weightedGoal`, `weightedStreak`, `total`) and tracks `previousRank` → `currentRank` deltas for rank-up UI indicators.
3. **Wake-Word Stripping & Resilient Telugu / Tenglish / English Parser**:
   - Strips leading/inline wake addresses (`"AVI"`, `"Hey AVI"`, `"Hi AVI"`, `"అవి"`, `"హే అవి"`, colons/commas) so addressing AVI never pollutes task titles.
   - Normalizes Telugu, English, and Tenglish variations:
     - *"నేను ఈరోజు డీప్ వాయిస్ నేర్చుకోవాలనుకుంటున్నాను"* (and variations like `వాయిస్ ప్రాక్టీస్`, `deep voice`) → creates learning task + Forest 25m focus target + updates `[[Deep Voice Learning]]` Obsidian vault note + generates 2×2 AVI mentor card with vault citations.
     - *"నేను రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలి"* (and variations like `రేపు ఉదయం కాలేజీకి`, `tomorrow morning college`, `7am class`) → computes `Score ~94`, auto-shuffles to `#1` above flexible tasks with a rank-up indicator, and shifts flexible skill practice into a post-college slot.
     - Reflection/coaching queries (*"AVI, నా పాత రొటీన్ ప్రకారం ఈ వారం ఎలా చేస్తున్నాను?"*) → retrieves RAG memories (`[[Morning College Routine]]`, `[[Deep Voice Learning]]`, daily `.md` log) and responds in 4 quadrants without creating duplicate tasks.
4. **2.5s Pointer-Locked & Space-Accessible Floating Toggle (`EdgeFloatingOverlay.tsx`)**:
   - Uses `onPointerDown`, `onPointerUp`, `onPointerLeave`, `onPointerCancel` with `touch-action: none`, `select-none`, and `onContextMenu={(e) => e.preventDefault()}`.
   - Keyboard support: `aria-label="Hold 2.5 seconds or press Space to activate AVI"` with `Space`/`Enter` hold (`!e.repeat`) plus a direct accessible quick-open button.
   - Early release (`< 2.5s`) cancels cleanly with a non-intrusive bilingual hint; full `2.5s` hold triggers listening + editable Live Transcript Bar before confirming.
5. **Live Web Speech API Mic + UTF-8 Vault Exports**:
   - Integrates browser `SpeechRecognition` / `webkitSpeechRecognition` (`te-IN` & `en-IN`, `interimResults = true`) streaming directly into an editable textarea so users can fix any word before confirming, with clear UI labeling distinguishing Browser Web Speech / Prototype Pipeline from Native Android `whisper.cpp` JNI.
   - Exports `avi-vault-YYYY-MM-DD.md` (`text/markdown;charset=utf-8`) and `avi-vault-YYYY-MM-DD.json` (`application/json;charset=utf-8`).

---

## 4. Modular File Structure
(All paths strictly lowercase `src/...` for Linux/CI case-sensitive filesystem compatibility.)
- `package.json` — `"name": "avi-personal-os"`, `motion`, `lucide-react`, `vitest`, `"typecheck": "tsc --noEmit"`, `"test": "vitest run"`.
- `index.html` — Google Fonts (`Plus Jakarta Sans`, `Noto Sans Telugu`, `JetBrains Mono`) and `<title>AVI — Voice-First Personal OS</title>`.
- `src/index.css` — Tailwind v4 setup, Telugu-safe `line-height` (`>= 1.65`), custom scrollbars, and animation utilities.
- `src/types/personalOs.ts` — TypeScript interfaces for AVI tasks, 4-part score breakdown, vault notes, focus sessions, 2×2 mentor cards, open-source stack rows, and settings.
- `src/data/seedData.ts` — Seeded bilingual AVI tasks, Obsidian vault notes, 5-layer architecture & open-source AI/Motion GitHub repos, AVI Figma 4-component specs, AVI Master Prompt, and 6-week roadmap.
- `src/engine/personalOsEngine.ts` — Unified AVI state/storage (`avi_personal_os_v1` + `avi_api_keys`), UTF-8 `avi-vault-YYYY-MM-DD` exporters, 4-part priority scorer & auto-shuffler, `"AVI"`/`"అవి"` wake-word stripper, resilient bilingual parser, Forest-to-Markdown sync, and offline + Gemini/Groq 2×2 AVI Mentor engine.
- `src/engine/__tests__/personalOsEngine.test.ts` — Vitest unit suite testing priority scoring/shuffling, wake-word stripping, Telugu variation parsing, 2×2 AVI mentor shape, and corrupted `avi_personal_os_v1` recovery + API-key-preserving reset.
- `src/components/mobile/PhoneSimulator.tsx` — 390×844 Android shell, AVI header, Walking/Outside-App lock-screen mode, and spring bottom nav.
- `src/components/mobile/EdgeFloatingOverlay.tsx` — 2.5s pointer/Space hold AVI pill, spring tension arc, live Web Speech API mic controller, and editable Live Transcript Bar.
- `src/components/mobile/TodayPriorityTab.tsx` — Notion Priority Hub with `motion` spring auto-shuffle rows, rank-up indicators, and 4-part score pills.
- `src/components/mobile/FocusArenaTab.tsx` — Forest circular timer, animated SVG botanical growth stages, DND shield, and `.md` vault logger.
- `src/components/mobile/MindVaultTab.tsx` — Obsidian interactive SVG graph, `#tags`, and `.md` note viewer/editor with `[[Backlinks]]`.
- `src/components/mobile/Mentor2x2Tab.tsx` — Dual Voice Orb, 2×2 AVI Mentor quadrant cards, clickable `[[Citations]]`, and 2-way TTS controls.
- `src/components/mobile/ModelsPrivacyTab.tsx` — Whisper model/runtime clarity, Offline/Cloud toggle, masked Gemini/Groq inputs (`avi_api_keys`), `avi-vault-YYYY-MM-DD.md`/`.json` export, and safe "Reset Demo State".
- `src/components/studio/ArchitectureStudio.tsx` — Live 5-Layer Pipeline + Latency Chart + Open-Source AI & Motion Repo Matrix, 4-Part Score & JSON Inspector, AVI Figma Component Kit + Master Prompt Copy, and 6-Week Roadmap.
- `src/App.tsx` — Top AVI studio toolbar, `avi_personal_os_v1` hydration, Dark/Light & Bilingual toggles, and responsive `375px` / `1024px–1280px+` layout switcher.

---

## 5. Verification Plan
1. **Type-Checking, Unit Tests & Production Build**:
   - Run `pnpm typecheck` (`tsc --noEmit`), `pnpm test` (`vitest run`), and `pnpm build` (`vite build`) to verify zero TypeScript, case-sensitive path, or bundling issues.
2. **Automated Vitest Suite (`src/engine/__tests__/personalOsEngine.test.ts`)**:
   - Wake-word stripping (`"AVI, నేను ఈరోజు..."` / `"అవి రేపు..."`) produces clean task titles.
   - *"నేను ఈరోజు డీప్ వాయిస్ నేర్చుకోవాలనుకుంటున్నాను"* creates learning task + focus session target + updates `[[Deep Voice Learning]]` + returns valid 4-quadrant AVI mentor card.
   - *"నేను రేపు మార్నింగ్ త్వరగా లేచి కాలేజ్‌కి వెళ్ళాలి"* (plus inflected Telugu/Tenglish variants) computes `Score ~94` with transparent 4-part sub-scores and auto-shuffles to `#1`.
   - Corrupted JSON in `avi_personal_os_v1` falls back cleanly to seeded `v1` state, and `resetDemoState` preserves `avi_api_keys`.
3. **Interactive & Visual Edge-Case Verification**:
   - Early release (`< 2.5s`) vs full `2.5s` pointer hold (`touch-action: none`, no context menu) + keyboard `Space` hold (`aria-label="Hold 2.5 seconds or press Space to activate AVI"`).
   - Live Web Speech API mic + editing a word in the Live Transcript Bar before confirming updates tasks, vault notes, and 2×2 AVI mentor output accurately.
   - Forest timer completion logs directly into the daily `.md` vault note and increments habit streak.
   - Telugu ottulu/gunintalu render with `line-height >= 1.65` and zero clipping; `375px` (Mobile Only) and `1024px–1280px` (Split Studio) show zero horizontal page overflow.
