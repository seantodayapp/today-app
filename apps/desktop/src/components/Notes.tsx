import { useState, useRef } from 'react'
import type { Note, ArchivedNote, Tag, Notebook, Project, PaletteColor } from '@today-app/core'
import { nbCardStyle, nbLabelStyle, tagPillStyle, isProjectTagId, getProjectByTagId } from '../lib/helpers'

interface Props {
  notes: Note[]
  archivedNotes: ArchivedNote[]
  tags: Tag[]
  notebooks: Notebook[]
  projects: Project[]
  colors: PaletteColor[]
  showArchive: boolean
  onNoteClick: (id: number) => void
  onNewNote: () => void
  onShowArchive: (show: boolean) => void
  onRestoreNote: (id: number) => void
  onDeleteFromArchive: (id: number) => void
  onEmptyArchive: () => void
  onOpenArchivedNote: (id: number) => void
  onOpenSettings: () => void
}

function ProjTag({ project, small }: { project: Project; small: boolean }) {
  return (
    <span style={{ fontSize: small ? 10 : 11, padding: small ? '2px 7px 2px 5px' : '3px 9px 3px 7px', borderRadius: 4, background: project.color, color: '#fff', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
      <span style={{ fontSize: small ? 7 : 9, opacity: 0.85 }}>◆</span>
      {project.name}
    </span>
  )
}

function NoteCard({ note, tags, notebooks, projects, colors, onClick }: {
  note: Note; tags: Tag[]; notebooks: Notebook[]; projects: Project[]; colors: PaletteColor[]; onClick: () => void
}) {
  const regTids = note.tagIds.filter(id => !isProjectTagId(projects, id))
  const projTids = note.tagIds.filter(id => isProjectTagId(projects, id))
  const cs = nbCardStyle(notebooks, note.notebookName)
  const ls = nbLabelStyle(notebooks, note.notebookName)
  return (
    <div className="ncard" style={cs} onClick={onClick}>
      {note.pinned && <div className="pin-badge">📌</div>}
      {note.notebookName && <div className="ncard-nb" style={ls}>{note.notebookName}</div>}
      <div className="ncard-title">{note.title}</div>
      <div className="ncard-body">{note.body}</div>
      <div className="tags-row">
        {projTids.map(id => { const p = getProjectByTagId(projects, id); return p ? <ProjTag key={id} project={p} small /> : null })}
        {regTids.map(id => { const tag = tags.find(t => t.id === id); return tag ? <span key={id} className="ntag" style={tagPillStyle(tag, colors)}>{tag.name}</span> : null })}
      </div>
    </div>
  )
}

export default function Notes({ notes, archivedNotes, tags, notebooks, projects, colors, showArchive, onNoteClick, onNewNote, onShowArchive, onRestoreNote, onDeleteFromArchive, onEmptyArchive, onOpenArchivedNote }: Props) {
  const [activeNB, setActiveNB] = useState<string>('All')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  const [searchNBs, setSearchNBs] = useState<Set<string>>(new Set())
  const [searchTags, setSearchTags] = useState<Set<number>>(new Set())
  const searchRef = useRef<HTMLInputElement>(null)

  const nbTabs = ['All', ...notebooks.map(n => n.name), 'Other']

  let filtered = notes
  if (activeNB === 'All') filtered = notes.filter(n => !!n.notebookName)
  else if (activeNB === 'Other') filtered = notes.filter(n => !n.notebookName)
  else filtered = notes.filter(n => n.notebookName === activeNB)

  const pinned = filtered.filter(n => n.pinned)
  const unpinned = filtered.filter(n => !n.pinned)
  const ordered = [...pinned, ...unpinned]
  const col0 = ordered.filter((_, i) => i % 2 === 0)
  const col1 = ordered.filter((_, i) => i % 2 !== 0)

  // Search results
  let searchResults = notes
  if (searchNBs.size) searchResults = searchResults.filter(n => (searchNBs.has('__other__') && !n.notebookName) || searchNBs.has(n.notebookName))
  if (searchTags.size) searchResults = searchResults.filter(n => n.tagIds.some(id => searchTags.has(id)))
  if (searchQ) { const q = searchQ.toLowerCase(); searchResults = searchResults.filter(n => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)) }

  const toggleSearchNB = (nb: string) => setSearchNBs(prev => { const s = new Set(prev); s.has(nb) ? s.delete(nb) : s.add(nb); return s })
  const toggleSearchTag = (id: number) => setSearchTags(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })

  if (showArchive) {
    return (
      <div className="view">
        <div className="ubar ubar-divider">
          <div className="ubar-left">
            <button className="back-btn" onClick={() => onShowArchive(false)}>← </button>
            <span className="ubar-title-sm">Archive</span>
          </div>
          <div className="ubar-right">
            <button style={{ fontSize: 13, color: 'var(--color-text-secondary)', border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit' }} onClick={onEmptyArchive}>Empty</button>
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none', padding: '12px 16px 16px' }}>
          {archivedNotes.length === 0 ? (
            <div className="archive-empty"><div>🗑</div>Archive is empty</div>
          ) : (
            archivedNotes.map(n => {
              const cs = nbCardStyle(notebooks, n.notebookName)
              const ls = nbLabelStyle(notebooks, n.notebookName)
              return (
                <div key={n.id} className="arch-card" style={cs}>
                  <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => onOpenArchivedNote(n.id)}>
                    <div style={{ fontSize: 10, ...ls, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600, marginBottom: 3 }}>{n.notebookName || 'No Notebook'}</div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: 3 }}>{n.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>Archived {n.archivedAt}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                    <button style={{ padding: '5px 10px', borderRadius: 'var(--border-radius-md)', border: '0.5px solid var(--color-border-secondary)', background: 'transparent', fontSize: 12, color: 'var(--color-text-primary)', cursor: 'pointer', fontFamily: 'inherit' }} onClick={() => onRestoreNote(n.id)}>Restore</button>
                    <button style={{ padding: '5px 10px', borderRadius: 'var(--border-radius-md)', border: '0.5px solid #fca5a5', background: '#fee2e2', fontSize: 12, color: '#b91c1c', cursor: 'pointer', fontFamily: 'inherit' }} onClick={() => onDeleteFromArchive(n.id)}>Delete</button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="view">
      <div className="ubar">
        <div className="ubar-left"><span className="ubar-title">Notes</span></div>
        <div className="ubar-right">
          <button className="ibtn" onClick={() => onShowArchive(true)}>🗑</button>
          <button className="ibtn" onClick={() => { setSearchOpen(true); setTimeout(() => searchRef.current?.focus(), 50) }}>🔍</button>
          <button className="ibtn" onClick={onNewNote} style={{ fontSize: 22, fontWeight: 300 }}>+</button>
        </div>
      </div>
      <div className="nbrail">
        {nbTabs.map((n, i) => {
          const key = i === notebooks.length + 1 ? '__other__' : n
          return <div key={key} className={`nbtab${key === activeNB ? ' active' : ''}`} onClick={() => setActiveNB(key)}>{n}</div>
        })}
      </div>
      <div className="masonry-wrap">
        {ordered.length === 0 ? (
          <div className="empty-state">No notes here</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div className="masonry-col">
              {col0.map(n => <NoteCard key={n.id} note={n} tags={tags} notebooks={notebooks} projects={projects} colors={colors} onClick={() => onNoteClick(n.id)} />)}
            </div>
            <div className="masonry-col">
              {col1.map(n => <NoteCard key={n.id} note={n} tags={tags} notebooks={notebooks} projects={projects} colors={colors} onClick={() => onNoteClick(n.id)} />)}
            </div>
          </div>
        )}
      </div>

      {/* Search overlay */}
      {searchOpen && (
        <div className="sovl">
          <div style={{ padding: '14px 20px 12px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '0.5px solid var(--color-border-tertiary)' }}>
            <div style={{ flex: 1 }}>
              <input ref={searchRef} className="sinp" type="text" placeholder="Search notes…" value={searchQ} onChange={e => setSearchQ(e.target.value)} />
            </div>
            <button className="canc" onClick={() => { setSearchOpen(false); setSearchQ(''); setSearchNBs(new Set()); setSearchTags(new Set()) }}>Cancel</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none', padding: '14px 20px' }}>
            <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Notebook</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
              {[...notebooks.map(n => n.name), '__other__'].map(nb => {
                const label = nb === '__other__' ? 'No Notebook' : nb
                const active = searchNBs.has(nb)
                const nbObj = notebooks.find(n => n.name === nb)
                return (
                  <div key={nb} style={{ padding: '5px 12px', borderRadius: 20, fontSize: 12, cursor: 'pointer', fontWeight: 500, background: active ? 'var(--color-text-primary)' : 'transparent', color: active ? 'var(--color-background-primary)' : (nbObj?.color ?? 'var(--color-text-secondary)'), border: `1.5px solid ${active ? 'transparent' : (nbObj?.color ?? 'var(--color-border-secondary)')}` }} onClick={() => toggleSearchNB(nb)}>{label}</div>
                )
              })}
            </div>
            <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Tag</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
              {tags.map(t => {
                const active = searchTags.has(t.id)
                const c = t.colorIndex === -1 ? null : colors[t.colorIndex % colors.length]
                return (
                  <div key={t.id} className={`filter-chip${active ? ' active' : ''}`} style={!active && c ? { border: `1.5px solid ${c.accent}`, color: c.text } : {}} onClick={() => toggleSearchTag(t.id)}>{t.name}</div>
                )
              })}
            </div>
            {searchQ || searchNBs.size || searchTags.size ? (
              <div>
                <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>{searchResults.length} result{searchResults.length !== 1 ? 's' : ''}</div>
                {searchResults.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '32px 0', fontSize: 13, color: 'var(--color-text-tertiary)' }}>No results</div>
                ) : searchResults.map(n => {
                  const cs = nbCardStyle(notebooks, n.notebookName)
                  const ls = nbLabelStyle(notebooks, n.notebookName)
                  const regTids = n.tagIds.filter(id => !isProjectTagId(projects, id))
                  return (
                    <div key={n.id} className="ritem" style={cs} onClick={() => { setSearchOpen(false); onNoteClick(n.id) }}>
                      <div style={{ fontSize: 10, ...ls, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600, marginBottom: 3 }}>{n.notebookName || 'No Notebook'}{n.pinned ? ' 📌' : ''}</div>
                      <div className="rtitle">{n.title}</div>
                      <div className="rprev">{n.body}</div>
                      <div className="tags-row" style={{ marginTop: 4 }}>
                        {regTids.map(id => { const tag = tags.find(t => t.id === id); return tag ? <span key={id} className="ntag" style={tagPillStyle(tag, colors)}>{tag.name}</span> : null })}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
