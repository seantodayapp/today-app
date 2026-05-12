import { useState, useRef, useCallback } from 'react'
import type { Task, Note, ArchivedNote, Tag, Notebook, Project, NavTab, DayOfWeek } from '@today-app/core'
import { PALETTES, SOW_NAMES } from './lib/palettes'
import { dsOf, parseDs, fmtDate, fmtTs, getNbColor, nbCardStyle, tagPillStyle, isProjectTagId } from './lib/helpers'
import { INITIAL_TASKS, INITIAL_NOTES, INITIAL_NOTEBOOKS, INITIAL_TAGS, INITIAL_PROJECTS, today, todayDs } from './lib/sampleData'
import BottomNav from './components/layout/BottomNav'
import Today from './components/Today'
import Notes from './components/Notes'
import Calendar from './components/Calendar'
import Projects from './components/Projects'

type ConfirmState = { title: string; msg: string; okLabel: string; onOk: () => void } | null
type ColorPickState = { title: string; colors: string[]; selected: string; onApply: (c: string) => void } | null

export default function App() {
  // Data state
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS)
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES)
  const [notebooks, setNotebooks] = useState<Notebook[]>(INITIAL_NOTEBOOKS)
  const [tags, setTags] = useState<Tag[]>(INITIAL_TAGS)
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS)
  const [archivedNotes, setArchivedNotes] = useState<ArchivedNote[]>([])
  const nextProjTagId = useRef(1004)
  const nextTagId = useRef(10)

  // Nav + view state
  const [activeView, setActiveView] = useState<NavTab>('today')
  const [showArchive, setShowArchive] = useState(false)

  // Settings state
  const [activePaletteIdx, setActivePaletteIdx] = useState(0)
  const [startOfWeek, setStartOfWeek] = useState<DayOfWeek>(1)
  const [applySOWToWeek, setApplySOWToWeek] = useState(false)

  // Overlay visibility
  const [taskOpen, setTaskOpen] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  const [dayOpen, setDayOpen] = useState(false)
  const [projectsOpen, setProjectsOpen] = useState(false)
  const [notePickerOpen, setNotePickerOpen] = useState(false)
  const [settingsPage, setSettingsPage] = useState<string | null>(null)

  // Task editor state
  const [editTaskId, setEditTaskId] = useState<number | null>(null)
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDate, setTaskDate] = useState('')
  const [taskTime, setTaskTime] = useState('')
  const [taskTagIds, setTaskTagIds] = useState<Set<number>>(new Set())
  const [taskDone, setTaskDone] = useState(false)
  const [taskLinkedNoteIds, setTaskLinkedNoteIds] = useState<number[]>([])
  const [tagMgrOpen, setTagMgrOpen] = useState(false)
  const [newTagColorIdx, setNewTagColorIdx] = useState(0)
  const [newTagName, setNewTagName] = useState('')

  // Note editor state
  const [editNoteId, setEditNoteId] = useState<number | null>(null)
  const noteTitleRef = useRef<HTMLDivElement>(null)
  const noteBodyRef = useRef<HTMLDivElement>(null)
  const [noteNB, setNoteNB] = useState('')
  const [noteTagIds, setNoteTagIds] = useState<Set<number>>(new Set())
  const [noteLinkedTaskIds, setNoteLinkedTaskIds] = useState<Set<number>>(new Set())
  const [notePinned, setNotePinned] = useState(false)
  const [noteCreatedAt, setNoteCreatedAt] = useState<number | null>(null)
  const [noteEditedAt, setNoteEditedAt] = useState<number | null>(null)
  const [notePop, setNotePop] = useState<'nb' | 'tags' | 'tasks' | null>(null)
  const [noteFromTask, setNoteFromTask] = useState(false)
  const [noteReturnCallback, setNoteReturnCallback] = useState<(() => void) | null>(null)
  const [noteNewTagColorIdx, setNoteNewTagColorIdx] = useState(0)
  const [noteNewTagName, setNoteNewTagName] = useState('')
  const [noteNewNBName, setNoteNewNBName] = useState('')
  const [noteIsArchived, setNoteIsArchived] = useState(false)

  // Day view state
  const [currentDayDate, setCurrentDayDate] = useState<string>(todayDs)

  // Projects state
  const [activeProject, setActiveProject] = useState<string | null>(null)
  const [sortMode, setSortMode] = useState<'chron' | 'custom'>('chron')

  // Settings sub-page state
  const [newNBSettingsName, setNewNBSettingsName] = useState('')
  const [newTagSettingsName, setNewTagSettingsName] = useState('')
  const [newTagSettingsColorIdx, setNewTagSettingsColorIdx] = useState(0)
  const [newProjSettingsName, setNewProjSettingsName] = useState('')
  const [newProjSettingsColorIdx, setNewProjSettingsColorIdx] = useState(0)

  // Confirm + color picker modals
  const [confirmState, setConfirmState] = useState<ConfirmState>(null)
  const [colorPickState, setColorPickState] = useState<ColorPickState>(null)
  const [colorPickSelected, setColorPickSelected] = useState('')

  const colors = PALETTES[activePaletteIdx].colors
  const nbPalette = PALETTES[activePaletteIdx].notebookColors
  const projPalette = PALETTES[activePaletteIdx].projectColors


  const showConfirm = (title: string, msg: string, okLabel: string, onOk: () => void) => setConfirmState({ title, msg, okLabel, onOk })
  const openColorPicker = (title: string, cs: string[], selected: string, onApply: (c: string) => void) => {
    setColorPickSelected(selected)
    setColorPickState({ title, colors: cs, selected, onApply })
  }

  // ── TASK EDITOR ────────────────────────────────────────────────────────────
  const openNewTask = useCallback((ds?: string, inheritTagIds?: number[]) => {
    setEditTaskId(null)
    setTaskTitle('')
    setTaskDate(ds ?? todayDs)
    setTaskTime('')
    setTaskTagIds(new Set(inheritTagIds ?? []))
    setTaskDone(false)
    setTaskLinkedNoteIds([])
    setTaskOpen(true)
    setTimeout(() => document.getElementById('task-title-inp')?.focus(), 50)
  }, [])

  const openTask = useCallback((id: number) => {
    const t = tasks.find(t => t.id === id)
    if (!t) return
    setEditTaskId(id)
    setTaskTitle(t.title)
    setTaskDate(t.date)
    setTaskTime(t.time)
    setTaskTagIds(new Set(t.tagIds))
    setTaskDone(t.done)
    setTaskLinkedNoteIds(t.linkedNoteIds)
    setTaskOpen(true)
  }, [tasks])

  const checkTask = useCallback((id: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done, editedAt: Date.now() } : t))
  }, [])

  const saveTask = () => {
    const title = taskTitle.trim() || 'Untitled'
    const ts = Date.now()
    if (editTaskId) {
      setTasks(prev => prev.map(t => t.id === editTaskId ? { ...t, title, tagIds: [...taskTagIds], date: taskDate, time: taskTime, linkedNoteIds: taskLinkedNoteIds, done: taskDone, editedAt: ts } : t))
    } else {
      setTasks(prev => [...prev, { id: ts, title, done: taskDone, tagIds: [...taskTagIds], date: taskDate, time: taskTime, linkedNoteIds: taskLinkedNoteIds, editedAt: ts }])
    }
    setTaskOpen(false)
    setTagMgrOpen(false)
  }

  const deleteTask = () => {
    if (editTaskId) setTasks(prev => prev.filter(t => t.id !== editTaskId))
    setTaskOpen(false)
  }

  const toggleTaskTag = (id: number) => setTaskTagIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })

  // ── NOTE EDITOR ────────────────────────────────────────────────────────────
  const openNoteInternal = (note: Note | null, isArchived = false, returnCb?: () => void) => {
    setEditNoteId(note?.id ?? null)
    setNoteNB(note?.notebookName ?? '')
    setNoteTagIds(new Set(note?.tagIds ?? []))
    setNoteLinkedTaskIds(new Set(note?.linkedTaskIds ?? []))
    setNotePinned(note?.pinned ?? false)
    setNoteCreatedAt(note?.createdAt ?? null)
    setNoteEditedAt(note?.editedAt ?? null)
    setNoteIsArchived(isArchived)
    setNotePop(null)
    setNoteFromTask(returnCb != null)
    setNoteReturnCallback(returnCb ? () => returnCb : null)
    setNoteOpen(true)
    setTimeout(() => {
      if (noteTitleRef.current) noteTitleRef.current.textContent = note?.title ?? ''
      if (noteBodyRef.current) noteBodyRef.current.textContent = note?.body ?? ''
      if (!note) noteTitleRef.current?.focus()
    }, 30)
  }

  const openNote = useCallback((id: number) => {
    const n = notes.find(n => n.id === id)
    if (!n) return
    openNoteInternal(n)
  }, [notes])

  const openNewNote = useCallback((returnCb?: () => void, inheritTagIds?: number[]) => {
    openNoteInternal(null, false, returnCb)
    if (inheritTagIds) setNoteTagIds(new Set(inheritTagIds))
  }, [])

  const openArchivedNote = (id: number) => {
    const n = archivedNotes.find(n => n.id === id)
    if (!n) return
    openNoteInternal(n as Note, true)
  }

  const openNoteFromTask = (nid: number) => {
    const n = notes.find(n => n.id === nid)
    if (!n) return
    const returnCb = () => {
      setTaskLinkedNoteIds(prev => prev.includes(nid) ? prev : [...prev, nid])
    }
    openNoteInternal(n, false, returnCb)
  }

  const getNoteContent = () => ({
    title: (noteTitleRef.current?.textContent || '').trim() || 'Untitled',
    body: (noteBodyRef.current?.textContent || '').trim(),
  })

  const saveNoteAndClose = () => {
    const { title, body } = getNoteContent()
    const ts = Date.now()
    if (editNoteId) {
      if (noteIsArchived) {
        setArchivedNotes(prev => prev.map(n => n.id === editNoteId ? { ...n, title, body, notebookName: noteNB, tagIds: [...noteTagIds], linkedTaskIds: [...noteLinkedTaskIds], pinned: notePinned, editedAt: ts } : n))
      } else {
        setNotes(prev => prev.map(n => n.id === editNoteId ? { ...n, title, body, notebookName: noteNB, tagIds: [...noteTagIds], linkedTaskIds: [...noteLinkedTaskIds], pinned: notePinned, editedAt: ts } : n))
      }
    } else if (title !== 'Untitled' || body) {
      const newNote: Note = { id: ts, notebookName: noteNB, title, body, tagIds: [...noteTagIds], linkedTaskIds: [...noteLinkedTaskIds], pinned: notePinned, createdAt: ts, editedAt: ts }
      setNotes(prev => [...prev, newNote])
    }
    setNotePop(null)
    setNoteOpen(false)
    if (noteReturnCallback) noteReturnCallback()
  }

  const archiveNote = () => {
    const { title, body } = getNoteContent()
    const ts = Date.now()
    if (editNoteId) {
      const n = notes.find(n => n.id === editNoteId)
      if (n) {
        const archived: ArchivedNote = { ...n, title, body, notebookName: noteNB, tagIds: [...noteTagIds], linkedTaskIds: [...noteLinkedTaskIds], pinned: notePinned, editedAt: ts, archivedAt: new Date().toLocaleDateString() }
        setArchivedNotes(prev => [archived, ...prev])
        setNotes(prev => prev.filter(n => n.id !== editNoteId))
      }
    } else if (title !== 'Untitled' || body) {
      setArchivedNotes(prev => [{ id: ts, notebookName: noteNB, title, body, tagIds: [...noteTagIds], linkedTaskIds: [...noteLinkedTaskIds], pinned: notePinned, createdAt: ts, editedAt: ts, archivedAt: new Date().toLocaleDateString() }, ...prev])
    }
    setNotePop(null)
    setNoteOpen(false)
  }

  const restoreNote = (id: number) => {
    const n = archivedNotes.find(n => n.id === id)
    if (!n) return
    setArchivedNotes(prev => prev.filter(n => n.id !== id))
    setNotes(prev => [...prev, n as Note])
    setShowArchive(true)
  }

  const createTaskFromNote = () => {
    saveNoteAndClose()
    const nid = editNoteId
    setNoteOpen(false)
    openNewTask(todayDs, [...noteTagIds])
    if (nid) setTaskLinkedNoteIds([nid])
  }

  const toggleNoteTag = (id: number) => setNoteTagIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  const toggleNoteTask = (id: number) => setNoteLinkedTaskIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })

  // ── DAY VIEW ───────────────────────────────────────────────────────────────
  const openDay = useCallback((ds: string) => {
    setCurrentDayDate(ds)
    setDayOpen(true)
  }, [])

  // ── PROJECTS ───────────────────────────────────────────────────────────────
  const openProjects = useCallback(() => {
    if (projects.length && !activeProject) setActiveProject(projects[0].id)
    setProjectsOpen(true)
  }, [projects, activeProject])

  const flipSort = () => {
    if (sortMode === 'chron') {
      const p = projects.find(pr => pr.id === activeProject)
      if (p && !p.customOrder) {
        const items = getProjectItems(p)
        setProjects(prev => prev.map(pr => pr.id === activeProject ? { ...pr, customOrder: items.map(i => i._key) } : pr))
      }
      setSortMode('custom')
    } else {
      setSortMode('chron')
    }
  }

  const getProjectItems = (p: Project) => {
    const projTasks = tasks.filter(t => t.tagIds.includes(p.tagId))
    const projNotes = notes.filter(n => n.tagIds.includes(p.tagId))
    return [
      ...projTasks.map(t => ({ _key: 't' + t.id })),
      ...projNotes.map(n => ({ _key: 'n' + n.id })),
    ]
  }

  // ── SETTINGS ───────────────────────────────────────────────────────────────
  const applyPaletteToAll = (idx: number) => {
    const pal = PALETTES[idx]
    setNotebooks(prev => prev.map((nb, i) => ({ ...nb, color: pal.notebookColors[i % pal.notebookColors.length] })))
    setProjects(prev => prev.map((p, i) => ({ ...p, color: pal.projectColors[i % pal.projectColors.length] })))
  }

  const selectPalette = (i: number) => {
    setActivePaletteIdx(i)
    applyPaletteToAll(i)
  }

  const addNotebook = (name: string) => {
    if (!name || notebooks.find(nb => nb.name === name)) return
    setNotebooks(prev => [...prev, { name, color: nbPalette[prev.length % nbPalette.length], deletable: true }])
  }

  const deleteNotebook = (name: string) => {
    if (notebooks.length <= 1) { showConfirm('Cannot delete', 'You need at least one notebook.', 'OK', () => {}); return }
    showConfirm('Delete Notebook', `Delete "${name}"?`, 'Delete', () => {
      setNotebooks(prev => prev.filter(nb => nb.name !== name))
      setNotes(prev => prev.map(n => n.notebookName === name ? { ...n, notebookName: '' } : n))
      if (noteNB === name) setNoteNB('')
    })
  }

  const addTag = (name: string, colorIdx: number) => {
    if (!name) return
    setTags(prev => [...prev, { id: nextTagId.current++, name, colorIndex: colorIdx }])
  }

  const deleteTag = (id: number) => {
    const t = tags.find(t => t.id === id)
    if (!t) return
    showConfirm('Delete Tag', `Delete "${t.name}"?`, 'Delete', () => {
      setTags(prev => prev.filter(t => t.id !== id))
      setNotes(prev => prev.map(n => ({ ...n, tagIds: n.tagIds.filter(tid => tid !== id) })))
      setTasks(prev => prev.map(t => ({ ...t, tagIds: t.tagIds.filter(tid => tid !== id) })))
    })
  }

  const addProject = (name: string, colorIdx: number) => {
    if (!name) return
    const tid = nextProjTagId.current++
    const pid = 'p' + Date.now()
    setProjects(prev => [...prev, { id: pid, name, color: projPalette[colorIdx % projPalette.length], tagId: tid, customOrder: null }])
  }

  const deleteProject = (pid: string) => {
    const p = projects.find(pr => pr.id === pid)
    if (!p) return
    showConfirm('Delete Project', `Delete "${p.name}"?`, 'Delete', () => {
      setProjects(prev => prev.filter(pr => pr.id !== pid))
      if (activeProject === pid) setActiveProject(projects.find(pr => pr.id !== pid)?.id ?? null)
    })
  }

  const todayLabel = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  // ── RENDER HELPERS ─────────────────────────────────────────────────────────

  const renderTagBubbles = (selectedIds: Set<number>, onToggle: (id: number) => void) => (
    <div>
      <div className="tag-bubble-area">
        {tags.map(t => {
          const s = selectedIds.has(t.id)
          let style: React.CSSProperties
          if (t.colorIndex === -1) {
            style = s ? { background: 'var(--color-border-secondary)', borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-primary)' } : { borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-tertiary)', opacity: 0.6 }
          } else {
            const c = colors[t.colorIndex % colors.length]
            style = s ? { background: c.background, borderColor: c.accent, color: c.text } : { borderColor: c.accent, color: c.text, opacity: 0.6 }
          }
          return <div key={t.id} className="tbub" style={style} onClick={() => onToggle(t.id)}>{t.name}</div>
        })}
        {projects.map(p => {
          const s = selectedIds.has(p.tagId)
          return (
            <div key={p.tagId} style={{ display: 'inline-flex', alignItems: 'center', padding: '5px 9px 5px 7px', borderRadius: 5, fontSize: 12, fontWeight: 700, cursor: 'pointer', background: s ? p.color : p.color + '33', color: s ? '#fff' : p.color, border: `2px solid ${p.color}`, margin: 2 }} onClick={() => onToggle(p.tagId)}>
              <span style={{ fontSize: 8, marginRight: 3 }}>◆</span>{p.name}
            </div>
          )
        })}
      </div>
    </div>
  )

  const renderLinkedNotes = (nids: number[], onUnlink: (id: number) => void, onOpenNote: (id: number) => void) => (
    <div className="linked-tasks-wrap">
      {nids.length === 0 ? <span style={{ fontSize: 13, color: 'var(--color-text-tertiary)' }}>None</span> : nids.map(nid => {
        const n = notes.find(n => n.id === nid)
        if (!n) return null
        const col = n.notebookName ? getNbColor(notebooks, n.notebookName) : '#ccc'
        return (
          <div key={nid} className="lnchip" onClick={() => onOpenNote(nid)}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: col, flexShrink: 0, display: 'inline-block' }} />
            <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 140 }}>{n.title}</span>
            <button className="lnx" onClick={e => { e.stopPropagation(); onUnlink(nid) }}>×</button>
          </div>
        )
      })}
    </div>
  )

  // ── TASK EDITOR OVERLAY ────────────────────────────────────────────────────
  const renderTaskEditor = () => (
    <div className="overlay" style={{ zIndex: 20 }}>
      <div className="ubar ubar-divider">
        <div className="ubar-left">
          <button className="back-btn" onClick={() => { setTaskOpen(false); setTagMgrOpen(false) }}>← </button>
          <span className="ubar-title-sm">Task</span>
        </div>
        <div className="ubar-right">
          <button className="ibtn" onClick={deleteTask} style={{ borderColor: 'transparent', fontSize: 18 }}>🗑</button>
          <button className="ibtn ibtn-dark" onClick={saveTask} style={{ fontSize: 13 }}>✓</button>
        </div>
      </div>
      <div className="scroll-area">
        <div className={`done-row${taskDone ? ' is-done' : ''}`} onClick={() => setTaskDone(d => !d)}>
          <div className={`dr-chk`} style={taskDone ? { background: 'var(--color-text-success)', borderColor: 'var(--color-border-success)', color: 'var(--color-background-primary)' } : {}}>✓</div>
          <span className="dr-label">{taskDone ? 'Completed' : 'Mark complete'}</span>
        </div>
        <div className="fgrp" style={{ marginBottom: 24 }}>
          <input id="task-title-inp" className="finp" type="text" placeholder="Task name…" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} style={{ fontSize: 17, fontWeight: 500, background: 'transparent', borderColor: 'transparent', padding: 0, borderRadius: 0, borderBottom: '0.5px solid var(--color-border-secondary)' }} />
        </div>
        <div className="fgrp"><div className="flbl">Date</div><input className="finp" type="date" value={taskDate} onChange={e => setTaskDate(e.target.value)} /></div>
        <div className="fgrp"><div className="flbl">Time</div><input className="finp" type="time" value={taskTime} onChange={e => setTaskTime(e.target.value)} /></div>
        <div className="fgrp">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span className="flbl" style={{ marginBottom: 0 }}>Tags</span>
            <span style={{ fontSize: 10, color: 'var(--color-text-tertiary)' }}>Hold to manage</span>
          </div>
          {renderTagBubbles(taskTagIds, toggleTaskTag)}
        </div>
        <div className="hdiv" />
        <div className="fgrp">
          <div className="flbl" style={{ marginBottom: 8 }}>Linked notes</div>
          {renderLinkedNotes(taskLinkedNoteIds, id => setTaskLinkedNoteIds(prev => prev.filter(x => x !== id)), id => openNoteFromTask(id))}
          <button className="abtn" onClick={() => setNotePickerOpen(true)} style={{ marginTop: 8 }}>Link a note…</button>
        </div>
      </div>
      {/* Tag manager page */}
      {tagMgrOpen && (
        <div className="settings-page" style={{ zIndex: 40 }}>
          <div className="ubar ubar-divider">
            <div className="ubar-left"><button className="back-btn" onClick={() => setTagMgrOpen(false)}>← </button><span className="ubar-title-sm">Manage Tags</span></div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none' }}>
            <div style={{ borderTop: '0.5px solid var(--color-border-tertiary)' }}>
              {tags.map(t => {
                const c = t.colorIndex === -1 ? null : colors[t.colorIndex % colors.length]
                return (
                  <div key={t.id} className="mgr-row">
                    {t.colorIndex === -1 ? <span style={{ fontSize: 10, color: 'var(--color-text-tertiary)', border: '1px solid var(--color-border-secondary)', padding: '1px 5px', borderRadius: 20 }}>none</span> : <div style={{ width: 16, height: 16, borderRadius: '50%', background: c!.accent, cursor: 'pointer' }} onClick={() => { const n = colors.length; setTags(prev => prev.map(tg => tg.id === t.id ? { ...tg, colorIndex: tg.colorIndex === -1 ? 0 : (tg.colorIndex + 1 >= n ? -1 : tg.colorIndex + 1) } : tg)) }} />}
                    <span className="mgr-name">{t.name}</span>
                    <button className="mgr-del" onClick={() => { showConfirm('Delete Tag', `Delete "${t.name}"?`, 'Delete', () => deleteTag(t.id)); setTagMgrOpen(false) }}>×</button>
                  </div>
                )
              })}
            </div>
            <div style={{ display: 'flex', gap: 6, padding: '8px 20px 4px', alignItems: 'center', flexWrap: 'wrap', borderTop: '0.5px solid var(--color-border-tertiary)' }}>
              {renderColorDots(newTagColorIdx, setNewTagColorIdx)}
            </div>
            <div style={{ display: 'flex', gap: 8, padding: '8px 20px 12px' }}>
              <input placeholder="New tag…" value={newTagName} onChange={e => setNewTagName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { addTag(newTagName, newTagColorIdx); setNewTagName('') } }} style={{ flex: 1, padding: '7px 10px', borderRadius: 'var(--border-radius-md)', border: '0.5px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', fontSize: 13, color: 'var(--color-text-primary)', fontFamily: 'inherit' }} />
              <button onClick={() => { addTag(newTagName, newTagColorIdx); setNewTagName('') }} style={{ padding: '7px 14px', borderRadius: 'var(--border-radius-md)', border: '0.5px solid var(--color-border-secondary)', background: 'transparent', fontSize: 13, color: 'var(--color-text-primary)', cursor: 'pointer', fontFamily: 'inherit' }}>Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  // ── NOTE EDITOR OVERLAY ────────────────────────────────────────────────────
  const renderNBPop = () => {
    return (
      <div className="ne-pop" style={{ top: 56 + 44, bottom: 'auto', maxHeight: 280, borderTop: 'none', borderBottom: '1px solid var(--color-border-secondary)', boxShadow: '0 8px 32px rgba(0,0,0,0.14)', flexDirection: 'column' }}>
        <div className="ne-pop-scroll">
          <div className="nb-item">
            <div className="nb-item-left" onClick={() => setNoteNB('')}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'transparent', border: '1.5px solid var(--color-border-secondary)', flexShrink: 0 }} />
              <span style={{ fontSize: 15, color: 'var(--color-text-primary)' }}>No Notebook</span>
            </div>
            <div className="nb-item-right">
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)', width: 18, textAlign: 'center' }}>{!noteNB ? '✓' : ''}</span>
            </div>
          </div>
          {notebooks.map(nb => (
            <div key={nb.name} className="nb-item">
              <div className="nb-item-left" onClick={() => setNoteNB(nb.name)}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: nb.color, flexShrink: 0 }} />
                <span style={{ fontSize: 15, color: 'var(--color-text-primary)' }}>{nb.name}</span>
              </div>
              <div className="nb-item-right">
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)', width: 18, textAlign: 'center' }}>{nb.name === noteNB ? '✓' : ''}</span>
                <span style={{ width: 20, height: 20, borderRadius: '50%', border: `1.5px solid ${nb.color}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} onClick={() => openColorPicker('Notebook Color', nbPalette, nb.color, c => setNotebooks(prev => prev.map(n => n.name === nb.name ? { ...n, color: c } : n)))} />
                {nb.deletable && <button className="mgr-del" onClick={() => deleteNotebook(nb.name)}>×</button>}
              </div>
            </div>
          ))}
        </div>
        <div className="ne-pop-footer" style={{ display: 'flex', gap: 6, padding: '8px 14px', borderTop: '0.5px solid var(--color-border-tertiary)' }}>
          <input placeholder="New notebook…" value={noteNewNBName} onChange={e => setNoteNewNBName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { addNotebook(noteNewNBName); setNoteNewNBName('') } }} style={{ flex: 1, padding: '7px 10px', borderRadius: 'var(--border-radius-md)', border: '0.5px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', fontSize: 13, color: 'var(--color-text-primary)', fontFamily: 'inherit' }} />
          <button onClick={() => { addNotebook(noteNewNBName); setNoteNewNBName('') }} style={{ padding: '7px 12px', borderRadius: 'var(--border-radius-md)', border: '0.5px solid var(--color-border-secondary)', background: 'transparent', fontSize: 13, color: 'var(--color-text-primary)', cursor: 'pointer', fontFamily: 'inherit' }}>Add</button>
        </div>
      </div>
    )
  }

  const renderTagsPop = () => (
    <div className="ne-pop" style={{ bottom: 0, top: 'auto', maxHeight: 260, flexDirection: 'column-reverse' }}>
      <div className="ne-pop-footer" style={{ display: 'flex', gap: 6, padding: '8px 12px', alignItems: 'center', borderTop: 'none', borderBottom: '0.5px solid var(--color-border-tertiary)' }}>
        <div className="color-dots">{renderColorDots(noteNewTagColorIdx, setNoteNewTagColorIdx)}</div>
        <input placeholder="New tag…" value={noteNewTagName} onChange={e => setNoteNewTagName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { addTag(noteNewTagName, noteNewTagColorIdx); setNoteNewTagName('') } }} style={{ flex: 1, padding: '7px 10px', borderRadius: 'var(--border-radius-md)', border: '0.5px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', fontSize: 13, color: 'var(--color-text-primary)', fontFamily: 'inherit' }} />
        <button onClick={() => { addTag(noteNewTagName, noteNewTagColorIdx); setNoteNewTagName('') }} style={{ padding: '7px 12px', borderRadius: 'var(--border-radius-md)', border: '0.5px solid var(--color-border-secondary)', background: 'transparent', fontSize: 13, color: 'var(--color-text-primary)', cursor: 'pointer', fontFamily: 'inherit' }}>Add</button>
      </div>
      <div className="ne-pop-scroll">
        <div style={{ padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {tags.map(t => {
            const s = noteTagIds.has(t.id)
            let style: React.CSSProperties
            if (t.colorIndex === -1) { style = s ? { background: 'var(--color-border-secondary)', border: '1.5px solid var(--color-border-secondary)', color: 'var(--color-text-primary)' } : { background: 'transparent', border: '1.5px solid var(--color-border-secondary)', color: 'var(--color-text-tertiary)', opacity: 0.7 } }
            else { const c = colors[t.colorIndex % colors.length]; style = s ? { background: c.background, border: `1.5px solid ${c.accent}`, color: c.text } : { background: 'transparent', border: `1.5px solid ${c.accent}`, color: c.text, opacity: 0.6 } }
            return (
              <div key={t.id} style={{ display: 'inline-flex', alignItems: 'center', padding: '5px 10px 5px 12px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer', ...style }} onClick={() => toggleNoteTag(t.id)}>
                {t.name}
                <span style={{ marginLeft: 6, opacity: 0.5, cursor: 'pointer', fontSize: 13 }} onClick={e => { e.stopPropagation(); showConfirm('Delete Tag', `Delete "${t.name}"?`, 'Delete', () => deleteTag(t.id)) }}>×</span>
              </div>
            )
          })}
          {projects.length > 0 && <div style={{ width: '100%', height: 0.5, background: 'var(--color-border-tertiary)', margin: '6px 0' }} />}
          {projects.map(p => {
            const s = noteTagIds.has(p.tagId)
            return (
              <div key={p.tagId} style={{ display: 'inline-flex', alignItems: 'center', padding: '5px 9px 5px 7px', borderRadius: 5, fontSize: 13, fontWeight: 700, cursor: 'pointer', background: s ? p.color : p.color + '33', color: s ? '#fff' : p.color, border: `2px solid ${p.color}` }} onClick={() => toggleNoteTag(p.tagId)}>
                <span style={{ fontSize: 9, marginRight: 3 }}>◆</span>{p.name}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )

  const renderTasksPop = () => (
    <div className="ne-pop" style={{ bottom: 0, top: 'auto', maxHeight: 300 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderBottom: '1px solid var(--color-border-secondary)', cursor: 'pointer', background: 'var(--color-background-secondary)' }} onClick={() => { setNotePop(null); createTaskFromNote() }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: 'var(--color-background-primary)', flexShrink: 0 }}>📋</div>
        <div><div style={{ fontSize: 14, fontWeight: 500, color: 'var(--color-text-primary)' }}>New task from note</div><div style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>Create a task linked to this note</div></div>
      </div>
      <div className="ne-pop-scroll">
        {tasks.map(t => {
          const s = noteLinkedTaskIds.has(t.id)
          const regTids = t.tagIds.filter(id => !isProjectTagId(projects, id))
          const meta = [t.date ? fmtDate(t.date) : '', t.time || ''].filter(Boolean).join(' · ')
          return (
            <div key={t.id} style={{ display: 'flex', alignItems: 'flex-start', padding: '11px 20px', gap: 10, cursor: 'pointer', borderBottom: '0.5px solid var(--color-border-tertiary)' }} onClick={() => toggleNoteTask(t.id)}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, color: 'var(--color-text-primary)', ...(t.done ? { textDecoration: 'line-through', opacity: 0.5 } : {}) }}>{t.title}</div>
                {(meta || regTids.length > 0) && <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--color-text-tertiary)', marginTop: 2 }}>{meta && <span>{meta}</span>}{regTids.slice(0, 2).map(id => { const tag = tags.find(tg => tg.id === id); return tag ? <span key={id} className="ntag" style={tagPillStyle(tag, colors)}>{tag.name}</span> : null })}</div>}
              </div>
              {s ? <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: 'var(--color-background-primary)', flexShrink: 0 }}>✓</div> : <div style={{ width: 18, height: 18, flexShrink: 0 }} />}
            </div>
          )
        })}
      </div>
    </div>
  )

  const renderNoteEditor = () => {
    const nbColor = noteNB ? getNbColor(notebooks, noteNB) : null
    const regTagsActive = tags.filter(t => noteTagIds.has(t.id))
    const projTagsActive = projects.filter(p => noteTagIds.has(p.tagId))
    const linkedTasksActive = tasks.filter(t => noteLinkedTaskIds.has(t.id))
    return (
      <div className="overlay" style={{ zIndex: noteFromTask ? 25 : 10 }}>
        <div className="ubar">
          <div className="ubar-left">
            <button className="back-btn" onClick={() => { setNotePop(null); if (noteReturnCallback) { const cb = noteReturnCallback; saveNoteAndClose(); cb() } else saveNoteAndClose() }}>← </button>
          </div>
          <div className="ubar-right">
            <button className="ibtn" onClick={() => setNotePinned(p => !p)} style={{ fontSize: 16, opacity: notePinned ? 1 : 0.45 }}>📌</button>
            {noteIsArchived ? (
              <button className="ibtn" onClick={() => { if (editNoteId) { restoreNote(editNoteId); setNoteOpen(false) } }} style={{ fontSize: 18 }}>↩</button>
            ) : (
              <button className="ibtn" onClick={archiveNote} style={{ fontSize: 18 }}>🗑</button>
            )}
            <button className="ibtn" onClick={() => { setNotePop(null); createTaskFromNote() }} style={{ fontSize: 14 }}>📋</button>
          </div>
        </div>
        <div className="ne-nb-row" onClick={() => setNotePop(notePop === 'nb' ? null : 'nb')}>
          <div className="ne-nb-dot" style={{ background: nbColor ?? 'transparent', border: nbColor ? 'none' : '1.5px solid var(--color-border-secondary)' }} />
          <span className="ne-nb-label" style={{ color: nbColor ? 'var(--color-text-secondary)' : 'var(--color-text-tertiary)' }}>{noteNB || 'No Notebook'}</span>
          <span className={`ne-chev${notePop === 'nb' ? ' open' : ''}`}>›</span>
        </div>
        <div className="ne-date-stack">
          <span className="ne-date-line">{noteCreatedAt ? `Created ${fmtTs(noteCreatedAt)}` : 'Created just now'}</span>
          {noteEditedAt && noteEditedAt !== noteCreatedAt && <span className="ne-date-line">{`Edited ${fmtTs(noteEditedAt)}`}</span>}
        </div>
        <div className="ne-inner">
          <div className="ne-scroll">
            <div ref={noteTitleRef} className="ne-title" contentEditable suppressContentEditableWarning data-p="Title" />
            <div ref={noteBodyRef} className="ne-body" contentEditable suppressContentEditableWarning data-p="Start writing…" />
          </div>
          <div className="ne-meta">
            <div className="mrow" onClick={() => setNotePop(notePop === 'tags' ? null : 'tags')}>
              <span className="mlbl">Tags</span>
              <span className={`mval${regTagsActive.length === 0 && projTagsActive.length === 0 ? ' muted' : ''}`}>
                {regTagsActive.length === 0 && projTagsActive.length === 0 ? 'None' : (
                  <>{regTagsActive.map(t => <span key={t.id} className="ntag" style={{ ...tagPillStyle(t, colors), marginRight: 4 }}>{t.name}</span>)}{projTagsActive.map(p => <span key={p.tagId} style={{ fontSize: 10, padding: '2px 7px 2px 5px', borderRadius: 4, background: p.color, color: '#fff', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}><span style={{ fontSize: 7 }}>◆</span>{p.name}</span>)}</>
                )}
              </span>
              <span className={`mchev${notePop === 'tags' ? ' open' : ''}`}>›</span>
            </div>
            <div>
              <div className="mrow" style={{ borderBottom: 'none' }} onClick={() => setNotePop(notePop === 'tasks' ? null : 'tasks')}>
                <span className="mlbl">Tasks</span>
                <span className={`mval${linkedTasksActive.length === 0 ? ' muted' : ''}`}>{linkedTasksActive.length === 0 ? 'None' : `${linkedTasksActive.length} linked`}</span>
                <span className={`mchev${notePop === 'tasks' ? ' open' : ''}`}>›</span>
              </div>
              {linkedTasksActive.length > 0 && (
                <div style={{ display: 'flex', padding: '0 16px 10px', flexWrap: 'wrap', gap: 4 }}>
                  {linkedTasksActive.map(t => (
                    <div key={t.id} className="lt-chip">
                      <span style={{ fontSize: 10 }}>✓</span>{t.title}
                      <button className="lt-chip-x" onClick={() => toggleNoteTask(t.id)}>×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        {notePop && <div className="ne-pop-back" onClick={() => setNotePop(null)} />}
        {notePop === 'nb' && renderNBPop()}
        {notePop === 'tags' && renderTagsPop()}
        {notePop === 'tasks' && renderTasksPop()}
      </div>
    )
  }

  // ── DAY VIEW OVERLAY ───────────────────────────────────────────────────────
  const renderDayView = () => {
    const d = parseDs(currentDayDate)
    const isT = d.getTime() === today.getTime()
    const dt = tasks.filter(t => t.date === currentDayDate)
    const shiftDay = (dir: number) => setCurrentDayDate(ds => { const [y, m, dd] = ds.split('-').map(Number); const dt2 = new Date(y, m - 1, dd); dt2.setDate(dt2.getDate() + dir); return dsOf(dt2) })
    return (
      <div className="overlay" style={{ zIndex: 10 }}>
        <div className="ubar">
          <div className="ubar-left" style={{ alignItems: 'flex-end' }}>
            <button className="ibtn-sm" onClick={() => setDayOpen(false)} style={{ fontSize: 18, alignSelf: 'flex-start', marginTop: 4 }}>←</button>
            <div style={{ paddingLeft: 4 }}>
              <div className="day-big-title">{isT ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'long' })}</div>
              <div className="day-date-sub">{d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
            </div>
          </div>
          <div className="ubar-right" style={{ alignSelf: 'flex-start', paddingTop: 4 }}>
            <button className="ibtn-sm" onClick={() => shiftDay(-1)} style={{ fontSize: 16 }}>‹</button>
            <button className="ibtn-sm" onClick={() => shiftDay(1)} style={{ fontSize: 16 }}>›</button>
            <button className="ibtn" onClick={() => openNewTask(currentDayDate)} style={{ fontSize: 22, fontWeight: 300 }}>+</button>
          </div>
        </div>
        <div className="scroll-area">
          {dt.length === 0 ? (
            <div className="day-empty">No tasks – swipe or tap + to add</div>
          ) : dt.map(t => (
            <div key={t.id} className="trow" onClick={() => openTask(t.id)}>
              <div className={`chk${t.done ? ' done' : ''}`} onClick={e => { e.stopPropagation(); checkTask(t.id) }}>{t.done ? '✓' : ''}</div>
              <span className={`tlabel${t.done ? ' done' : ''}`}>{t.title}</span>
              <div className="tmeta">{t.time && <span className="ttime">{t.time}</span>}</div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ── NOTE PICKER OVERLAY ────────────────────────────────────────────────────
  const renderNotePicker = () => (
    <div className="overlay" style={{ zIndex: 22 }}>
      <div className="ubar ubar-divider">
        <div className="ubar-left"><button className="back-btn" onClick={() => setNotePickerOpen(false)}>← </button><span className="ubar-title-sm">Link note</span></div>
      </div>
      <div className="scroll-area">
        <div className="npi" style={{ background: 'var(--color-background-secondary)' }} onClick={() => { setNotePickerOpen(false); openNewNote(() => { /* will be handled by saveNoteAndClose */ }) }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: 'var(--color-background-primary)', flexShrink: 0 }}>+</div>
          <div><div style={{ fontSize: 14, fontWeight: 500, color: 'var(--color-text-primary)' }}>New note</div><div style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>Create and link a new note</div></div>
        </div>
        {notes.map(n => {
          const linked = taskLinkedNoteIds.includes(n.id)
          const cs = nbCardStyle(notebooks, n.notebookName)
          return (
            <div key={n.id} className="npi" style={{ ...cs, borderRadius: 'var(--border-radius-md)', marginBottom: 4 }} onClick={() => {
              setTaskLinkedNoteIds(prev => linked ? prev.filter(id => id !== n.id) : [...prev, n.id])
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, color: 'var(--color-text-primary)' }}>{n.title}</div>
                <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>{n.notebookName || 'No Notebook'}</div>
              </div>
              {linked && <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: 'var(--color-background-primary)' }}>✓</div>}
            </div>
          )
        })}
      </div>
    </div>
  )

  // ── SETTINGS OVERLAY ───────────────────────────────────────────────────────
  const renderColorDots = (selected: number, onSelect: (i: number) => void) => (
    <>
      <div style={{ width: 16, height: 16, borderRadius: '50%', border: `2px solid ${selected === -1 ? 'var(--color-text-primary)' : 'var(--color-border-secondary)'}`, background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8, color: 'var(--color-text-tertiary)' }} onClick={() => onSelect(-1)}>∅</div>
      {colors.map((c, i) => <div key={i} className={`cdot${i === selected ? ' active' : ''}`} style={{ background: c.accent }} onClick={() => onSelect(i)} />)}
    </>
  )

  const renderSettings = () => {
    if (settingsPage === 'notebooks') return (
      <div className="settings-page">
        <div className="ubar ubar-divider"><div className="ubar-left"><button className="back-btn" onClick={() => setSettingsPage('main')}>← </button><span className="ubar-title-sm">Notebooks</span></div></div>
        <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none' }}>
          <div className="settings-section-hdr">Your Notebooks</div>
          <div className="settings-group">
            {notebooks.map(nb => (
              <div key={nb.name} className="mgr-row">
                <div className="mgr-swatch" style={{ background: nb.color }} onClick={() => openColorPicker('Notebook Color', nbPalette, nb.color, c => setNotebooks(prev => prev.map(n => n.name === nb.name ? { ...n, color: c } : n)))} />
                <span className="mgr-name">{nb.name}</span>
                {nb.deletable && <button className="mgr-del" onClick={() => deleteNotebook(nb.name)}>×</button>}
              </div>
            ))}
          </div>
          <div className="mgr-add-row">
            <input placeholder="New notebook…" value={newNBSettingsName} onChange={e => setNewNBSettingsName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { addNotebook(newNBSettingsName); setNewNBSettingsName('') } }} />
            <button onClick={() => { addNotebook(newNBSettingsName); setNewNBSettingsName('') }}>Add</button>
          </div>
        </div>
      </div>
    )
    if (settingsPage === 'tags') return (
      <div className="settings-page">
        <div className="ubar ubar-divider"><div className="ubar-left"><button className="back-btn" onClick={() => setSettingsPage('main')}>← </button><span className="ubar-title-sm">Tags</span></div></div>
        <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none' }}>
          <div className="settings-section-hdr">Your Tags</div>
          <div className="settings-group">
            {tags.map(t => {
              const c = t.colorIndex === -1 ? null : colors[t.colorIndex % colors.length]
              return (
                <div key={t.id} className="mgr-row">
                  {t.colorIndex === -1 ? <span style={{ fontSize: 10, color: 'var(--color-text-tertiary)', border: '1px solid var(--color-border-secondary)', padding: '1px 5px', borderRadius: 20 }}>none</span> : <div style={{ width: 16, height: 16, borderRadius: '50%', background: c!.accent, cursor: 'pointer' }} onClick={() => openColorPicker('Tag Color', nbPalette, c!.accent, () => {})} />}
                  <span className="mgr-name">{t.name}</span>
                  <button className="mgr-del" onClick={() => deleteTag(t.id)}>×</button>
                </div>
              )
            })}
          </div>
          <div style={{ padding: '8px 20px 4px', fontSize: 11, fontWeight: 600, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Color for new tag</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 20px 12px', flexWrap: 'wrap' }}>{renderColorDots(newTagSettingsColorIdx, setNewTagSettingsColorIdx)}</div>
          <div className="mgr-add-row">
            <input placeholder="New tag name…" value={newTagSettingsName} onChange={e => setNewTagSettingsName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { addTag(newTagSettingsName, newTagSettingsColorIdx); setNewTagSettingsName('') } }} />
            <button onClick={() => { addTag(newTagSettingsName, newTagSettingsColorIdx); setNewTagSettingsName('') }}>Add</button>
          </div>
        </div>
      </div>
    )
    if (settingsPage === 'projects') return (
      <div className="settings-page">
        <div className="ubar ubar-divider"><div className="ubar-left"><button className="back-btn" onClick={() => setSettingsPage('main')}>← </button><span className="ubar-title-sm">Projects</span></div></div>
        <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none' }}>
          <div className="settings-section-hdr">Your Projects</div>
          <div className="settings-group">
            {projects.map(p => (
              <div key={p.id} className="mgr-row">
                <div className="mgr-swatch-sq" style={{ background: p.color, cursor: 'pointer' }} onClick={() => openColorPicker('Project Color', projPalette, p.color, c => setProjects(prev => prev.map(pr => pr.id === p.id ? { ...pr, color: c } : pr)))} />
                <span className="mgr-name">{p.name}</span>
                <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: p.color, color: '#fff', fontWeight: 700, flexShrink: 0 }}>◆</span>
                <button className="mgr-del" onClick={() => deleteProject(p.id)}>×</button>
              </div>
            ))}
          </div>
          <div style={{ padding: '8px 20px 4px', fontSize: 11, fontWeight: 600, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Color for new project</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '8px 20px 12px' }}>
            {projPalette.map((c, i) => <div key={i} style={{ width: 22, height: 22, borderRadius: 4, background: c, cursor: 'pointer', border: `2px solid ${i === newProjSettingsColorIdx ? 'var(--color-text-primary)' : 'transparent'}` }} onClick={() => setNewProjSettingsColorIdx(i)} />)}
          </div>
          <div className="mgr-add-row">
            <input placeholder="New project name…" value={newProjSettingsName} onChange={e => setNewProjSettingsName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { addProject(newProjSettingsName, newProjSettingsColorIdx); setNewProjSettingsName('') } }} />
            <button onClick={() => { addProject(newProjSettingsName, newProjSettingsColorIdx); setNewProjSettingsName('') }}>Add</button>
          </div>
        </div>
      </div>
    )
    if (settingsPage === 'palette') return (
      <div className="settings-page">
        <div className="ubar ubar-divider"><div className="ubar-left"><button className="back-btn" onClick={() => setSettingsPage('main')}>← </button><span className="ubar-title-sm">Color Palette</span></div></div>
        <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none', padding: '16px 0' }}>
          {PALETTES.map((pal, i) => (
            <div key={i} className={`palette-card${i === activePaletteIdx ? ' active' : ''}`} onClick={() => selectPalette(i)}>
              <div className="palette-card-name">{pal.name}{i === activePaletteIdx ? ' ✓' : ''}</div>
              <div className="palette-preview">{pal.colors.map((c, j) => <div key={j} className="palette-swatch" style={{ background: c.accent }} />)}</div>
            </div>
          ))}
        </div>
      </div>
    )
    if (settingsPage === 'integrations') return (
      <div className="settings-page">
        <div className="ubar ubar-divider"><div className="ubar-left"><button className="back-btn" onClick={() => setSettingsPage('main')}>← </button><span className="ubar-title-sm">Integrations</span></div></div>
        <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none' }}>
          {[
            { section: 'Calendar', items: [{ icon: '📅', name: 'Google Calendar', desc: 'Sync tasks and events with Google Calendar' }, { icon: '🍎', name: 'Apple Calendar', desc: 'Read and write events via EventKit' }, { icon: '📧', name: 'Outlook Calendar', desc: 'Sync with Microsoft Outlook and Teams' }] },
            { section: 'Productivity', items: [{ icon: '📋', name: 'Notion', desc: 'Import and export pages and databases' }, { icon: '☑', name: 'Todoist', desc: 'Sync tasks bidirectionally with Todoist' }, { icon: '⚡', name: 'Linear', desc: 'Link issues and cycles to projects' }] },
          ].map(({ section, items }) => (
            <div key={section}>
              <div className="settings-section-hdr">{section}</div>
              <div className="settings-group">
                {items.map(item => (
                  <IntegCard key={item.name} icon={item.icon} name={item.name} desc={item.desc} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
    // Main settings
    return (
      <div className="settings-page">
        <div className="ubar ubar-divider"><div className="ubar-left"><button className="back-btn" onClick={() => setSettingsPage(null)}>← </button><span className="ubar-title-sm">Settings</span></div></div>
        <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none' }}>
          <div className="settings-section-hdr">General</div>
          <div className="settings-group">
            {[['📓', 'Notebooks', 'notebooks'], ['🏷', 'Tags', 'tags'], ['◆', 'Projects', 'projects']].map(([icon, label, page]) => (
              <div key={page} className="settings-row" style={{ cursor: 'pointer' }} onClick={() => setSettingsPage(page)}>
                <span className="settings-row-icon">{icon}</span><span className="settings-row-label">{label}</span><span className="settings-row-val">›</span>
              </div>
            ))}
          </div>
          <div className="settings-section-hdr">Appearance</div>
          <div className="settings-group">
            <div className="settings-row" style={{ cursor: 'pointer' }} onClick={() => setSettingsPage('palette')}>
              <span className="settings-row-icon">🎨</span><span className="settings-row-label">Color Palette</span><span className="settings-row-val">{PALETTES[activePaletteIdx].name}</span>
            </div>
          </div>
          <div className="settings-section-hdr">Calendar</div>
          <div className="settings-group">
            <div className="settings-row" style={{ cursor: 'pointer' }} onClick={() => setStartOfWeek(d => ((d + 1) % 7) as DayOfWeek)}>
              <span className="settings-row-icon">📆</span><span className="settings-row-label">Start of week</span><span className="settings-row-val">{SOW_NAMES[startOfWeek]}</span>
            </div>
            <div className="settings-row">
              <span className="settings-row-icon">🔄</span><span className="settings-row-label" style={{ flex: 1 }}>Apply to week view</span>
              <div className={`tog-sw${applySOWToWeek ? ' on' : ''}`} onClick={() => setApplySOWToWeek(v => !v)}><div className="tog-sw-thumb" /></div>
            </div>
          </div>
          <div className="settings-section-hdr">Integrations</div>
          <div className="settings-group">
            <div className="settings-row" style={{ cursor: 'pointer' }} onClick={() => setSettingsPage('integrations')}>
              <span className="settings-row-icon">🔌</span><span className="settings-row-label">Integrations</span><span className="settings-row-val">›</span>
            </div>
          </div>
          <div className="settings-section-hdr">About</div>
          <div className="settings-group"><div className="settings-row"><span className="settings-row-icon">ℹ</span><span className="settings-row-label">Version</span><span className="settings-row-val">1.0.0</span></div></div>
        </div>
      </div>
    )
  }

  // ── ROOT RENDER ────────────────────────────────────────────────────────────
  return (
    <div className="app-shell">
      <div className="screen">
        <div className="content-area">
          {/* Main views */}
          {activeView === 'notes' && (
            <Notes
              notes={notes} archivedNotes={archivedNotes} tags={tags} notebooks={notebooks} projects={projects} colors={colors}
              showArchive={showArchive}
              onNoteClick={openNote} onNewNote={() => openNewNote()} onShowArchive={setShowArchive}
              onRestoreNote={id => { restoreNote(id); setShowArchive(false) }}
              onDeleteFromArchive={id => showConfirm('Delete permanently', 'This note will be deleted forever.', 'Delete', () => setArchivedNotes(prev => prev.filter(n => n.id !== id)))}
              onEmptyArchive={() => { if (archivedNotes.length) showConfirm('Empty Archive', `Permanently delete all ${archivedNotes.length} archived notes?`, 'Empty', () => setArchivedNotes([])) }}
              onOpenArchivedNote={openArchivedNote}
              onOpenSettings={() => setSettingsPage('main')}
            />
          )}
          {activeView === 'today' && (
            <Today
              tasks={tasks} tags={tags} projects={projects} colors={colors}
              todayDs={todayDs} todayLabel={todayLabel}
              onTaskClick={openTask} onTaskCheck={checkTask} onNewTask={() => openNewTask()}
            />
          )}
          {activeView === 'calendar' && (
            <Calendar
              tasks={tasks} tags={tags} projects={projects} colors={colors}
              today={today} todayDs={todayDs}
              startOfWeek={startOfWeek} applySOWToWeek={applySOWToWeek}
              onTaskClick={openTask} onTaskCheck={checkTask}
              onOpenDay={openDay} onOpenProjects={openProjects}
              onOpenSettings={() => setSettingsPage('main')}
            />
          )}

          {/* Overlays — rendered on top */}
          {dayOpen && renderDayView()}
          {projectsOpen && (
            <Projects
              tasks={tasks} notes={notes} tags={tags} notebooks={notebooks} projects={projects} colors={colors} today={today}
              activeProject={activeProject} sortMode={sortMode}
              onSetActiveProject={id => { setActiveProject(id); if (!projects.find(p => p.id === id)?.customOrder) setSortMode('chron') }}
              onFlipSort={flipSort}
              onTaskClick={openTask} onTaskCheck={checkTask} onNoteClick={openNote}
              onClose={() => setProjectsOpen(false)}
              onOpenSettings={() => setSettingsPage('projects')}
              onSetProjects={setProjects}
            />
          )}
          {taskOpen && renderTaskEditor()}
          {noteOpen && renderNoteEditor()}
          {notePickerOpen && renderNotePicker()}
          {settingsPage && renderSettings()}

          {/* Modal overlays */}
          {confirmState && (
            <div className="confirm-ovl">
              <div className="confirm-box">
                <div className="confirm-title">{confirmState.title}</div>
                <div className="confirm-msg">{confirmState.msg}</div>
                <div className="confirm-btns">
                  <button className="confirm-delete" onClick={() => { confirmState.onOk(); setConfirmState(null) }}>{confirmState.okLabel}</button>
                  <button className="confirm-cancel" onClick={() => setConfirmState(null)}>Cancel</button>
                </div>
              </div>
            </div>
          )}
          {colorPickState && (
            <div className="color-pick-ovl">
              <div className="color-pick-box">
                <div className="color-pick-title-text">{colorPickState.title}</div>
                <div className="color-pick-grid">
                  {colorPickState.colors.map(c => (
                    <div key={c} className={`color-swatch${colorPickSelected === c ? ' selected' : ''}`} style={{ background: c }} onClick={() => setColorPickSelected(c)} />
                  ))}
                </div>
                <div className="color-pick-btns">
                  <button onClick={() => setColorPickState(null)}>Cancel</button>
                  <button onClick={() => { colorPickState.onApply(colorPickSelected); setColorPickState(null) }} style={{ fontWeight: 500 }}>Apply</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <BottomNav active={activeView} onChange={v => { setActiveView(v); setShowArchive(false) }} />
    </div>
  )
}

function IntegCard({ icon, name, desc }: { icon: string; name: string; desc: string }) {
  const [connected, setConnected] = useState(false)
  return (
    <div className="integ-card">
      <div className="integ-icon">{icon}</div>
      <div className="integ-label"><div className="integ-name">{name}</div><div className="integ-desc">{desc}</div></div>
      <button className={`integ-btn${connected ? ' connected' : ''}`} onClick={() => setConnected(c => !c)}>{connected ? 'Connected' : 'Connect'}</button>
    </div>
  )
}
