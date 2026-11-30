import React, { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { Edit3, FileText, GitBranch, Hash, Link2, Save } from 'lucide-react'
import type { LanguageMode, ThemeMode, VaultNote } from '../../types/personalOs'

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
      {/* Interactive Obsidian SVG Knowledge Graph */}
      <div
        className={`rounded-2xl border p-3 ${
          isDark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-teal-500 uppercase">
            <GitBranch className="h-3.5 w-3.5" />
            OBSIDIAN MIND GRAPH · SQLITE-VEC RAG
          </div>
          <span className="font-mono text-[10px] text-slate-400">{notes.length} .md nodes</span>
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
