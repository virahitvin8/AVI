import React, { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  BookOpen,
  Edit3,
  FileText,
  GitBranch,
  Hash,
  Link2,
  Plus,
  Save,
  Search,
  Sparkles,
} from 'lucide-react'
import type { LanguageMode, ThemeMode, VaultNote } from '../../types/personalOs'
import {
  lookupConceptDefinition,
  searchGrowthBooks,
  type ConceptDefinition,
  type BookReference,
} from '../../services/publicApisService'

interface MindVaultTabProps {
  notes: VaultNote[]
  selectedNoteTitle: string
  onSelectNoteTitle: (title: string) => void
  onUpdateNoteContent: (noteId: string, nextContentMd: string) => void
  languageMode: LanguageMode
  theme: ThemeMode
}

export function MindVaultTab({
  notes,
  selectedNoteTitle,
  onSelectNoteTitle,
  onUpdateNoteContent,
  languageMode,
  theme,
}: MindVaultTabProps) {
  const isDark = theme === 'dark'
  const [activeTag, setActiveTag] = useState<string>('ALL')
  const [editing, setEditing] = useState(false)
  const [draftMd, setDraftMd] = useState('')
  const [conceptQuery, setConceptQuery] = useState('')
  const [conceptResult, setConceptResult] = useState<ConceptDefinition | null>(null)
  const [bookResults, setBookResults] = useState<BookReference[]>([])
  const [searchingPublicApis, setSearchingPublicApis] = useState(false)
  const [lookupFeedback, setLookupFeedback] = useState<string | null>(null)

  const handleLookup = async (queryToUse?: string) => {
    const q = (queryToUse ?? conceptQuery).trim()
    if (!q) return
    setSearchingPublicApis(true)
    setLookupFeedback(null)
    try {
      const [def, books] = await Promise.all([
        lookupConceptDefinition(q),
        searchGrowthBooks(q),
      ])
      setConceptResult(def)
      setBookResults(books)
      if (!def && books.length === 0) {
        setLookupFeedback(`No direct definition or book found for "${q}".`)
      }
    } finally {
      setSearchingPublicApis(false)
    }
  }

  const handleInsertDefinitionToNote = () => {
    if (!conceptResult || !currentNote) return
    const snippet = `\n\n### 📖 Concept Glossary: ${conceptResult.word} (${conceptResult.partOfSpeech})\n> "${conceptResult.definition}"\n*Phonetic: ${conceptResult.phonetic || 'N/A'} · Source: Free Dictionary API*\n`
    if (editing) {
      setDraftMd((prev) => prev + snippet)
    } else {
      onUpdateNoteContent(currentNote.id, currentNote.contentMd + snippet)
    }
    setLookupFeedback(`Inserted "${conceptResult.word}" definition into [[${currentNote.title}]]!`)
    setTimeout(() => setLookupFeedback(null), 3000)
  }

  const handleInsertBookToNote = (b: BookReference) => {
    if (!currentNote) return
    const snippet = `\n\n### 📚 Reference Literature: [[${b.title}]]\n- **Author:** ${b.author}\n- **Published:** ${b.firstPublishYear || 'N/A'}\n- *Source: Open Library Public API*\n`
    if (editing) {
      setDraftMd((prev) => prev + snippet)
    } else {
      onUpdateNoteContent(currentNote.id, currentNote.contentMd + snippet)
    }
    setLookupFeedback(`Inserted book "${b.title}" into [[${currentNote.title}]]!`)
    setTimeout(() => setLookupFeedback(null), 3000)
  }

  const allTags = useMemo(() => {
    const set = new Set<string>()
    notes.forEach((n) => n.tags.forEach((t) => set.add(t)))
    return ['ALL', ...Array.from(set)]
  }, [notes])

  const visibleNotes = useMemo(() => {
    if (activeTag === 'ALL') return notes
    return notes.filter((n) => n.tags.includes(activeTag))
  }, [activeTag, notes])

  const currentNote =
    notes.find((n) => n.title === selectedNoteTitle) ?? visibleNotes[0] ?? notes[0]

  const edges = useMemo(() => {
    const pairs: Array<{ from: VaultNote; to: VaultNote; key: string }> = []
    const seen = new Set<string>()
    for (const source of notes) {
      for (const targetTitle of source.backlinks) {
        const target = notes.find((n) => n.title === targetTitle)
        if (!target) continue
        const pairKey = [source.id, target.id].sort().join('::')
        if (!seen.has(pairKey)) {
          seen.add(pairKey)
          pairs.push({ from: source, to: target, key: pairKey })
        }
      }
    }
    return pairs
  }, [notes])

  const startEdit = () => {
    if (!currentNote) return
    setDraftMd(currentNote.contentMd)
    setEditing(true)
  }

  const saveEdit = () => {
    if (!currentNote) return
    onUpdateNoteContent(currentNote.id, draftMd)
    setEditing(false)
  }

  return (
    <div className="space-y-3.5 pb-6">
      {/* Interactive Obsidian SVG Knowledge Graph in Frosted Glass */}
      <div
        className={`rounded-3xl border p-4 shadow-lg shadow-purple-500/5 backdrop-blur-xl ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-white/90 bg-white/85'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-hand text-2xl font-bold tracking-wide text-purple-600">
              second brain knowledge graph
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-teal-600 uppercase -mt-0.5">
              <GitBranch className="h-3 w-3" />
              OBSIDIAN-STYLE LINKED VAULT · SQLITE-VEC RAG
            </div>
          </div>
          <span className="font-mono text-[10px] font-bold text-purple-700 bg-purple-100 rounded-full px-2.5 py-0.5">{notes.length} .md nodes</span>
        </div>

        {/* Tag Filter Chips */}
        <div className="mt-2 flex flex-wrap gap-1">
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(tag)}
              className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 font-mono text-[10px] font-semibold transition ${
                activeTag === tag
                  ? 'bg-blue-600 text-white'
                  : isDark
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              {tag !== 'ALL' && <Hash className="h-2.5 w-2.5 opacity-70" />}
              {tag.replace(/^#/, '')}
            </button>
          ))}
        </div>

        {/* SVG Force-Style Node Canvas */}
        <div
          className={`mt-2.5 rounded-xl border p-1 ${
            isDark ? 'border-slate-800 bg-slate-950/85' : 'border-slate-200 bg-white'
          }`}
        >
          <svg viewBox="0 0 340 265" className="w-full h-auto">
            {/* Backlink Edges */}
            {edges.map((edge) => {
              const highlighted =
                currentNote &&
                (edge.from.id === currentNote.id || edge.to.id === currentNote.id)
              return (
                <line
                  key={edge.key}
                  x1={edge.from.graphX}
                  y1={edge.from.graphY}
                  x2={edge.to.graphX}
                  y2={edge.to.graphY}
                  stroke={
                    highlighted
                      ? '#14B8A6'
                      : isDark
                        ? 'rgba(100,116,139,0.35)'
                        : 'rgba(148,163,184,0.55)'
                  }
                  strokeWidth={highlighted ? 2.2 : 1.2}
                  strokeDasharray={highlighted ? undefined : '4 3'}
                />
              )
            })}

            {/* Vault Nodes */}
            {notes.map((node) => {
              const isSelected = currentNote?.id === node.id
              const isDimmed = activeTag !== 'ALL' && !node.tags.includes(activeTag)
              return (
                <g
                  key={node.id}
                  onClick={() => {
                    setEditing(false)
                    onSelectNoteTitle(node.title)
                  }}
                  className="cursor-pointer"
                  opacity={isDimmed ? 0.3 : 1}
                >
                  {isSelected && (
                    <motion.circle
                      cx={node.graphX}
                      cy={node.graphY}
                      r="20"
                      fill="rgba(20,184,166,0.18)"
                      animate={{ r: [17, 23, 17] }}
                      transition={{ duration: 2.4, repeat: Infinity }}
                    />
                  )}
                  <circle
                    cx={node.graphX}
                    cy={node.graphY}
                    r={isSelected ? 11 : 8.5}
                    fill={isSelected ? '#14B8A6' : '#2563EB'}
                    stroke={isDark ? '#0F172A' : '#FFFFFF'}
                    strokeWidth="2.5"
                  />
                  <text
                    x={node.graphX}
                    y={node.graphY + 24}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight={isSelected ? '700' : '600'}
                    fill={isDark ? '#E2E8F0' : '#0F172A'}
                  >
                    {languageMode === 'te' ? node.titleTe : node.title}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>

      {/* Public APIs Second Brain Enricher (Free Dictionary & Open Library) */}
      <div
        className={`rounded-2xl border p-3 ${
          isDark ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div className="flex items-center justify-between text-[10px] font-mono text-teal-400 mb-2">
          <span className="flex items-center gap-1 font-bold uppercase tracking-wider">
            <Sparkles className="h-3 w-3 text-teal-400" />
            PUBLIC API CONCEPT & BOOK RAG
          </span>
          <span className="text-[9px] text-slate-400">Dictionary + Open Library</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={conceptQuery}
              onChange={(e) => setConceptQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
              placeholder="Lookup word or book (e.g. discipline, habits, focus)..."
              className={`w-full rounded-xl border pl-8 pr-3 py-1.5 font-mono text-xs focus:border-teal-500 focus:outline-none ${
                isDark
                  ? 'border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500'
                  : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
              }`}
            />
          </div>
          <button
            type="button"
            onClick={() => handleLookup()}
            disabled={searchingPublicApis || !conceptQuery.trim()}
            className="rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-500 disabled:opacity-50 transition"
          >
            {searchingPublicApis ? '...' : 'Search'}
          </button>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="mt-2 flex flex-wrap items-center gap-1">
          <span className="text-[9px] text-slate-400 font-mono">Try:</span>
          {['discipline', 'habits', 'deep work', 'mindset'].map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setConceptQuery(term)
                handleLookup(term)
              }}
              className="rounded-md bg-teal-500/10 px-1.5 py-0.5 text-[9.5px] font-mono font-medium text-teal-300 hover:bg-teal-500/20"
            >
              +{term}
            </button>
          ))}
        </div>

        {/* Result Card: Concept Definition */}
        {conceptResult && (
          <div className="mt-2.5 rounded-xl border border-teal-500/30 bg-teal-950/40 p-2.5 text-xs text-left">
            <div className="flex items-center justify-between">
              <span className="font-bold text-teal-300 capitalize">
                📖 {conceptResult.word} ({conceptResult.partOfSpeech})
              </span>
              <button
                type="button"
                onClick={handleInsertDefinitionToNote}
                className="inline-flex items-center gap-1 rounded bg-teal-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-teal-500"
              >
                <Plus className="h-2.5 w-2.5" />
                Add to [[Note]]
              </button>
            </div>
            <p className="mt-1 text-slate-200 italic">&ldquo;{conceptResult.definition}&rdquo;</p>
            {conceptResult.phonetic && (
              <span className="text-[9px] text-slate-400 font-mono">Phonetic: {conceptResult.phonetic}</span>
            )}
          </div>
        )}

        {/* Result Card: Book References */}
        {bookResults.length > 0 && (
          <div className="mt-2 space-y-1.5">
            {bookResults.slice(0, 2).map((b, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-xl border border-slate-700/60 bg-slate-950/50 p-2 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <div className="font-semibold text-slate-200 truncate">📚 {b.title}</div>
                  <div className="text-[9px] text-slate-400">by {b.author} ({b.firstPublishYear || 'N/A'})</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleInsertBookToNote(b)}
                  className="shrink-0 inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-teal-300 hover:bg-slate-700 border border-teal-500/30"
                >
                  <Plus className="h-2.5 w-2.5" />
                  Cite Book
                </button>
              </div>
            ))}
          </div>
        )}

        {lookupFeedback && (
          <div className="mt-2 text-[10px] font-mono text-emerald-400">
            {lookupFeedback}
          </div>
        )}
      </div>

      {/* Selected Markdown Note Viewer / Editor */}
      {currentNote && (
        <div
          className={`rounded-2xl border p-3.5 ${
            isDark ? 'border-slate-800 bg-slate-900/85' : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-blue-500">
                <FileText className="h-3 w-3" />
                <span>{currentNote.slug}.md</span>
              </div>
              <h3 className="telugu-safe mt-0.5 text-sm font-bold">
                [[{languageMode === 'te' ? currentNote.titleTe : currentNote.title}]]
              </h3>
            </div>

            {editing ? (
              <button
                type="button"
                onClick={saveEdit}
                className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-500"
              >
                <Save className="h-3 w-3" />
                Save .md
              </button>
            ) : (
              <button
                type="button"
                onClick={startEdit}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                  isDark
                    ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Edit3 className="h-3 w-3" />
                Edit
              </button>
            )}
          </div>

          {editing ? (
            <textarea
              rows={7}
              value={draftMd}
              onChange={(e) => setDraftMd(e.target.value)}
              className={`telugu-safe mt-2.5 w-full rounded-xl border p-2.5 font-mono text-xs focus:border-teal-500 focus:outline-none ${
                isDark
                  ? 'border-slate-700 bg-slate-950 text-slate-100'
                  : 'border-slate-300 bg-slate-50 text-slate-900'
              }`}
            />
          ) : (
            <pre
              className={`telugu-safe mt-2.5 whitespace-pre-wrap break-words rounded-xl border p-3 font-sans text-xs ${
                isDark
                  ? 'border-slate-800 bg-slate-950/75 text-slate-200'
                  : 'border-slate-200 bg-slate-50 text-slate-800'
              }`}
            >
              {currentNote.contentMd}
            </pre>
          )}

          {/* Clickable [[Backlinks]] */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
              Backlinks:
            </span>
            {currentNote.backlinks.map((linkTitle) => (
              <button
                key={linkTitle}
                type="button"
                onClick={() => {
                  setEditing(false)
                  onSelectNoteTitle(linkTitle)
                }}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition ${
                  isDark
                    ? 'bg-teal-500/15 text-teal-300 hover:bg-teal-500/25'
                    : 'bg-teal-50 text-teal-800 hover:bg-teal-100'
                }`}
              >
                <Link2 className="h-2.5 w-2.5" />
                [[{linkTitle}]]
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
