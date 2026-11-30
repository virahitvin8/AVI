# 🎙️ AVI — Voice-First Personal AI Mobile OS & Architecture Studio

> **AVI** (*Autonomous Voice Intelligence / అవి*) is an exhibition-grade, interactive mobile app prototype and architectural blueprint studio built with **React 19**, **TypeScript**, **Tailwind CSS v4**, and open-source motion graphics engines.

---

## 🌟 Overview & Key Pillars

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

## 🛠️ Tech Stack

- **Framework**: React 19 + TypeScript (Strict)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animation**: `motion` (`motiondivision/motion`)
- **Icons**: `lucide-react`
- **Build Tool**: Vite 8
- **Fonts**: `Plus Jakarta Sans`, `Noto Sans Telugu`, `JetBrains Mono`

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- pnpm (recommended) or npm

### Installation & Run

```bash
# Clone the repository
git clone https://github.com/virahitvin8/AVI.git
cd AVI

# Install dependencies
pnpm install

# Start Vite development server
pnpm dev
```

Visit `http://localhost:5173` (or the configured port) in your browser.

---

## 📂 Project Structure

```
├── .figma/                     # Figma Make integrations & design specs
├── plans/                      # Architectural specs & design system docs
│   └── voice-first-personal-os.md
├── public/                     # Static assets & icons
├── src/
│   ├── components/             # Reusable UI & simulator components
│   ├── lib/                    # Priority algorithms, audio, & RAG helpers
│   ├── App.tsx                 # Core application shell & studio view
│   ├── index.css               # Global styles & Tailwind CSS v4 setup
│   └── main.tsx                # Application entrypoint
├── package.json
└── vite.config.ts
```

---

## 📜 License

MIT License. Designed and developed by **Neelam.Akshit VinaY**.
