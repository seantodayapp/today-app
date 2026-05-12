import { useRef } from 'react'
import type { Task, Note, Tag, Notebook, Project, PaletteColor } from '@today-app/core'
import { nbCardStyle, nbLabelStyle, tagPillStyle, fmtDate, isProjectTagId, parseDs } from '../lib/helpers'

interface Props {
  tasks: Task[]
  notes: Note[]
  tags: Tag[]
  notebooks: Notebook[]
  projects: Project[]
  colors: PaletteColor[]
  today: Date
  activeProject: string | null
  sortMode: 'chron' | 'custom'
  onSetActiveProject: (id: string) => void
  onFlipSort: () => void
  onTaskClick: (id: number) => void
  onTaskCheck: (id: number) => void
  onNoteClick: (id: number) => void
  onClose: () => void
  onOpenSettings: () => void
  onSetProjects: (projects: Project[]) => void
}

type FeedItem = {
  _type: 'task' | 'note'
  _key: string
  _sortDate: number
  _done: boolean
  _overdue: boolean
  data: Task | Note
}


export default function Projects({ tasks, notes, tags, notebooks, projects, colors, today, activeProject, sortMode, onSetActiveProject, onFlipSort, onTaskClick, onTaskCheck, onNoteClick, onClose, onOpenSettings, onSetProjects }: Props) {
  const dragSrcKey = useRef<string | null>(null)

  const getProjItems = (p: Project): FeedItem[] => {
    const projTasks = tasks.filter(t => t.tagIds.includes(p.tagId))
    const projNotes = notes.filter(n => n.tagIds.includes(p.tagId))
    const taskItems: FeedItem[] = projTasks.map(t => ({
      _type: 'task', _key: 't' + t.id, _sortDate: t.editedAt || Date.now(),
      _done: t.done, _overdue: !t.done && !!t.date && parseDs(t.date) < today, data: t,
    }))
    const noteItems: FeedItem[] = projNotes.map(n => ({
      _type: 'note', _key: 'n' + n.id, _sortDate: n.editedAt || n.createdAt || Date.now(),
      _done: false, _overdue: false, data: n,
    }))
    return [...taskItems, ...noteItems]
  }

  const p = projects.find(pr => pr.id === activeProject)
  let items = p ? getProjItems(p) : []

  if (sortMode === 'chron') {
    const overdue = items.filter(i => i._overdue).sort((a, b) => a._sortDate - b._sortDate)
    const active = items.filter(i => !i._overdue && !i._done).sort((a, b) => b._sortDate - a._sortDate)
    const done = items.filter(i => i._done).sort((a, b) => b._sortDate - a._sortDate)
    items = [...overdue, ...active, ...done]
  } else if (p?.customOrder) {
    items.sort((a, b) => {
      const oi = p.customOrder!.indexOf(a._key)
      const oj = p.customOrder!.indexOf(b._key)
      if (oi === -1 && oj === -1) return 0
      if (oi === -1) return 1
      if (oj === -1) return -1
      return oi - oj
    })
  }

  const isCustom = sortMode === 'custom'

  const handleDragStart = (e: React.DragEvent, key: string, el: HTMLElement) => {
    dragSrcKey.current = key
    el.classList.add('drag-src')
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragEnd = (el: HTMLElement) => {
    el.classList.remove('drag-src')
    document.querySelectorAll('.proj-feed-item').forEach(c => c.classList.remove('drag-over-top', 'drag-over-bot'))
  }

  const handleDragOver = (e: React.DragEvent, key: string, el: HTMLElement) => {
    e.preventDefault()
    if (!dragSrcKey.current || key === dragSrcKey.current) return
    const rect = el.getBoundingClientRect()
    const mid = rect.top + rect.height / 2
    el.classList.toggle('drag-over-top', e.clientY < mid)
    el.classList.toggle('drag-over-bot', e.clientY >= mid)
  }

  const handleDrop = (e: React.DragEvent, dstKey: string, el: HTMLElement) => {
    e.preventDefault()
    if (!dragSrcKey.current || dstKey === dragSrcKey.current) return
    el.classList.remove('drag-over-top', 'drag-over-bot')
    const rect = el.getBoundingClientRect()
    const before = e.clientY < rect.top + rect.height / 2
    const srcKey = dragSrcKey.current
    dragSrcKey.current = null
    if (!p) return
    const order = p.customOrder ? [...p.customOrder] : items.map(i => i._key)
    const arr = order.filter(x => x !== srcKey)
    const di = arr.indexOf(dstKey)
    arr.splice(before ? di : di + 1, 0, srcKey)
    onSetProjects(projects.map(pr => pr.id === p.id ? { ...pr, customOrder: arr } : pr))
  }

  const taskCount = items.filter(i => i._type === 'task').length
  const noteCount = items.filter(i => i._type === 'note').length

  return (
    <div className="overlay" style={{ zIndex: 10 }}>
      <div className="ubar ubar-divider">
        <div className="ubar-left">
          <button className="ibtn-sm" onClick={onClose} style={{ fontSize: 18 }}>←</button>
          <span className="ubar-title">Projects</span>
        </div>
        <div className="ubar-right">
          <button className="tog-btn" onClick={onFlipSort}>{sortMode === 'chron' ? 'By date' : 'Custom'}</button>
          <button className="ibtn" onClick={onOpenSettings} style={{ fontSize: 16 }}>⚙</button>
        </div>
      </div>
      <div className="proj-rail">
        {projects.map(pr => (
          <div key={pr.id} className={`proj-tab${activeProject === pr.id ? ' active' : ''}`} style={{ color: activeProject === pr.id ? pr.color : 'var(--color-text-tertiary)' }} onClick={() => onSetActiveProject(pr.id)}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: pr.color, flexShrink: 0 }} />
            {pr.name}
          </div>
        ))}
      </div>
      <div style={{ padding: '6px 20px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <span style={{ fontSize: 12, color: 'var(--color-text-tertiary)' }}>
          {p ? `${taskCount} task${taskCount !== 1 ? 's' : ''}  ·  ${noteCount} note${noteCount !== 1 ? 's' : ''}` : ''}
        </span>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none', padding: '4px 16px 20px' }}>
        {!p ? (
          <div className="empty-state">No projects. Tap ⚙ to create one.</div>
        ) : items.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 40 }}>No items yet.<br /><span style={{ fontSize: 11, opacity: 0.6 }}>Tag tasks or notes with <b style={{ fontWeight: 500 }}>{p.name}</b>.</span></div>
        ) : items.map(item => {
          if (item._type === 'task') {
            const t = item.data as Task
            const regTagIds = t.tagIds.filter(id => !isProjectTagId(projects, id))
            const metaStr = [t.date ? fmtDate(t.date) : '', t.time || ''].filter(Boolean).join(' · ')
            const linkedNotes = t.linkedNoteIds.map(nid => notes.find(n => n.id === nid)).filter(Boolean) as Note[]
            return (
              <div
                key={item._key}
                className={`proj-feed-item${item._overdue ? ' overdue' : ''}${item._done ? ' completed-task' : ''}`}
                data-key={item._key}
                draggable={isCustom}
                onDragStart={isCustom ? (e) => handleDragStart(e, item._key, e.currentTarget as HTMLElement) : undefined}
                onDragEnd={isCustom ? (e) => handleDragEnd(e.currentTarget as HTMLElement) : undefined}
                onDragOver={isCustom ? (e) => handleDragOver(e, item._key, e.currentTarget as HTMLElement) : undefined}
                onDragLeave={isCustom ? (e) => (e.currentTarget as HTMLElement).classList.remove('drag-over-top', 'drag-over-bot') : undefined}
                onDrop={isCustom ? (e) => handleDrop(e, item._key, e.currentTarget as HTMLElement) : undefined}
              >
                <div className="pfi-header" onClick={() => onTaskClick(t.id)}>
                  <div className={`chk${t.done ? ' done' : ''}`} onClick={e => { e.stopPropagation(); onTaskCheck(t.id) }}>{t.done ? '✓' : ''}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span className="pfi-type">Task</span>
                      {item._overdue && <span style={{ fontSize: 10, color: '#DC2626', fontWeight: 600, marginLeft: 6 }}>OVERDUE</span>}
                    </div>
                    <div className="pfi-title" style={t.done ? { textDecoration: 'line-through', opacity: 0.5 } : {}}>{t.title}</div>
                    {metaStr && <div className="pfi-meta">{metaStr}</div>}
                    {regTagIds.length > 0 && (
                      <div className="pfi-tags">
                        {regTagIds.map(id => { const tag = tags.find(tg => tg.id === id); return tag ? <span key={id} className="ntag" style={tagPillStyle(tag, colors)}>{tag.name}</span> : null })}
                      </div>
                    )}
                  </div>
                  {isCustom && <span className="drag-handle" data-key={item._key}>⠿</span>}
                </div>
                {linkedNotes.length > 0 && (
                  <div className="proj-linked-notes">
                    {linkedNotes.map(n => {
                      const col = n.notebookName ? (notebooks.find(nb => nb.name === n.notebookName)?.color ?? '#ccc') : '#ccc'
                      return (
                        <div key={n.id} className="proj-note-row" onClick={() => onNoteClick(n.id)}>
                          <span className="proj-note-dot" style={{ background: col }} />
                          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.title}</span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          } else {
            const n = item.data as Note
            const cs = nbCardStyle(notebooks, n.notebookName)
            const ls = nbLabelStyle(notebooks, n.notebookName)
            const regTids = n.tagIds.filter(id => !isProjectTagId(projects, id))
            return (
              <div
                key={item._key}
                className="proj-feed-item"
                style={cs}
                data-key={item._key}
                draggable={isCustom}
                onDragStart={isCustom ? (e) => handleDragStart(e, item._key, e.currentTarget as HTMLElement) : undefined}
                onDragEnd={isCustom ? (e) => handleDragEnd(e.currentTarget as HTMLElement) : undefined}
                onDragOver={isCustom ? (e) => handleDragOver(e, item._key, e.currentTarget as HTMLElement) : undefined}
                onDragLeave={isCustom ? (e) => (e.currentTarget as HTMLElement).classList.remove('drag-over-top', 'drag-over-bot') : undefined}
                onDrop={isCustom ? (e) => handleDrop(e, item._key, e.currentTarget as HTMLElement) : undefined}
              >
                <div className="pfi-header" onClick={() => onNoteClick(n.id)}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="pfi-type" style={ls}>Note{n.notebookName ? ' · ' + n.notebookName : ''}</div>
                    <div className="pfi-title">{n.title}</div>
                    <div className="pfi-body">{n.body}</div>
                    {regTids.length > 0 && (
                      <div className="pfi-tags">
                        {regTids.map(id => { const tag = tags.find(tg => tg.id === id); return tag ? <span key={id} className="ntag" style={tagPillStyle(tag, colors)}>{tag.name}</span> : null })}
                      </div>
                    )}
                  </div>
                  {isCustom && <span className="drag-handle">⠿</span>}
                </div>
              </div>
            )
          }
        })}
      </div>
    </div>
  )
}
