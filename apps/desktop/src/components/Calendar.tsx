import { useState, useRef } from 'react'
import type { Task, Tag, Project, PaletteColor } from '@today-app/core'
import { dsOf, parseDs, fmtDate, tagCalStyle } from '../lib/helpers'
import { MONTHS, DNAMES_ALL } from '../lib/palettes'

interface Props {
  tasks: Task[]
  tags: Tag[]
  projects: Project[]
  colors: PaletteColor[]
  today: Date
  todayDs: string
  startOfWeek: number
  applySOWToWeek: boolean
  onTaskClick: (id: number) => void
  onTaskCheck: (id: number) => void
  onOpenDay: (ds: string) => void
  onOpenProjects: () => void
  onOpenSettings: () => void
}

export default function Calendar({ tasks, tags, projects, colors, today, startOfWeek, applySOWToWeek, onTaskClick, onOpenDay, onOpenProjects, onOpenSettings }: Props) {
  const [calView, setCalView] = useState<'week' | 'month'>('week')
  const [weekOffset, setWeekOffset] = useState(0)
  const [monthOffset, setMonthOffset] = useState(0)
  const swipeRef = useRef<HTMLDivElement>(null)

  // Swipe handling
  const swipeStart = useRef<{ x: number; y: number } | null>(null)

  const handlePointerDown = (e: React.PointerEvent) => {
    swipeStart.current = { x: e.clientX, y: e.clientY }
  }
  const handlePointerUp = (e: React.PointerEvent) => {
    if (!swipeStart.current) return
    const dx = e.clientX - swipeStart.current.x
    const dy = Math.abs(e.clientY - swipeStart.current.y)
    swipeStart.current = null
    if (Math.abs(dx) > 50 && dy < 60) {
      if (calView === 'week') setWeekOffset(w => w + (dx < 0 ? 1 : -1))
      else setMonthOffset(m => m + (dx < 0 ? 1 : -1))
    }
  }

  const sow = applySOWToWeek ? startOfWeek : 1

  const getWeekStart = (offset: number): Date => {
    const n = new Date(today)
    const day = n.getDay()
    const diff = ((day - sow) + 7) % 7
    n.setDate(n.getDate() - diff + offset * 7)
    n.setHours(0, 0, 0, 0)
    return n
  }

  const getDayDs = (base: Date, i: number): string => {
    const d = new Date(base)
    d.setDate(base.getDate() + i)
    return dsOf(d)
  }

  const goToWeekOf = (ds: string) => {
    const d = parseDs(ds)
    const day = d.getDay()
    const diff = ((day - sow) + 7) % 7
    const mon = new Date(d)
    mon.setDate(d.getDate() - diff)
    const weekStart0 = getWeekStart(0)
    const newOffset = Math.round((mon.getTime() - weekStart0.getTime()) / (7 * 24 * 3600 * 1000))
    setWeekOffset(newOffset)
    setCalView('week')
  }

  const renderWeek = () => {
    const wstart = getWeekStart(weekOffset)
    const days: string[] = []
    for (let i = 0; i < 7; i++) days.push(getDayDs(wstart, i))
    const DNAMES_WEEK: string[] = []
    for (let i = 0; i < 7; i++) DNAMES_WEEK.push(DNAMES_ALL[(sow + i) % 7])
    const range = `${fmtDate(days[0])} – ${fmtDate(days[6])}, ${days[6].slice(0, 4)}`

    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div className="cal-sub">{range}</div>
        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', scrollbarWidth: 'none', width: '100%' }}>
          {days.slice(0, 5).map((ds, i) => {
            const d = parseDs(ds)
            const isT = d.getTime() === today.getTime()
            const dt = tasks.filter(t => t.date === ds)
            return (
              <div key={ds} className="drow">
                <div className="dlbl" onClick={() => onOpenDay(ds)}>
                  <span className="dname">{DNAMES_WEEK[i]}</span>
                  <span className={`dnum${isT ? ' today' : ''}`}>{d.getDate()}</span>
                  {isT && <div className="tdot" />}
                </div>
                <div className="devs" onClick={() => onOpenDay(ds)}>
                  {dt.length === 0 ? <span style={{ fontSize: 9, color: 'var(--color-text-tertiary)' }}>–</span> : dt.map(t => (
                    <button key={t.id} className={`ctask${t.done ? ' done' : ''}`} style={tagCalStyle(t.tagIds, tags, projects, colors)} onClick={e => { e.stopPropagation(); onTaskClick(t.id) }}>
                      {t.time ? t.time + ' ' : ''}{t.title}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
          <div style={{ borderTop: '0.5px solid var(--color-border-tertiary)', width: '100%' }}>
            <div className="wsplit">
              {[5, 6].map(i => {
                const ds = days[i]
                const d = parseDs(ds).getDate()
                const dt = tasks.filter(t => t.date === ds)
                return (
                  <div key={i} className="wday" onClick={() => onOpenDay(ds)}>
                    <div className="wlbl">{DNAMES_WEEK[i]} {d}</div>
                    {dt.length === 0 ? <span style={{ fontSize: 9, color: 'var(--color-text-tertiary)' }}>Free</span> : dt.map(t => (
                      <button key={t.id} className={`ctask${t.done ? ' done' : ''}`} style={{ ...tagCalStyle(t.tagIds, tags, projects, colors), marginBottom: 2 }} onClick={e => { e.stopPropagation(); onTaskClick(t.id) }}>{t.title}</button>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const renderMonth = () => {
    const yr = today.getFullYear()
    const m = today.getMonth() + monthOffset
    const first = new Date(yr, m, 1)
    const last = new Date(yr, m + 1, 0)
    const monthName = MONTHS[((m % 12) + 12) % 12] + ' ' + first.getFullYear()
    let sd = first.getDay()
    let prepend = ((sd - startOfWeek) + 7) % 7
    const all: { d: Date; o: boolean }[] = []
    for (let i = 0; i < prepend; i++) { const d = new Date(first); d.setDate(d.getDate() - prepend + i); all.push({ d, o: true }) }
    for (let i = 1; i <= last.getDate(); i++) all.push({ d: new Date(yr, ((m % 12) + 12) % 12, i), o: false })
    while (all.length % 7 !== 0) { const d = new Date(all[all.length - 1].d); d.setDate(d.getDate() + 1); all.push({ d, o: true }) }
    const nw = all.length / 7
    const dayHeaders: string[] = []
    for (let i = 0; i < 7; i++) dayHeaders.push(DNAMES_ALL[(startOfWeek + i) % 7].slice(0, 2))

    return (
      <div className="month-outer">
        <div style={{ padding: '0 0 4px', fontSize: 12, color: 'var(--color-text-tertiary)', flexShrink: 0 }}>{monthName}</div>
        <div className="mgrid-hdr">
          {dayHeaders.map(d => <div key={d} className="mhdr">{d}</div>)}
        </div>
        <div className="mweeks">
          {Array.from({ length: nw }, (_, w) => {
            const wc = all.slice(w * 7, w * 7 + 7)
            const fr = wc.find(c => !c.o) ?? wc[0]
            fr.d.setHours(0, 0, 0, 0)
            return (
              <div key={w} className="mweek" onClick={() => goToWeekOf(dsOf(fr.d))}>
                {wc.map(({ d, o }, ci) => {
                  d.setHours(0, 0, 0, 0)
                  const ds = dsOf(d)
                  const isT = d.getTime() === today.getTime()
                  const dt = tasks.filter(t => t.date === ds)
                  return (
                    <div key={ci} className={`mcell${o ? ' other' : ''}`}>
                      <div className={`mnum${isT ? ' tod' : ''} ${!o ? 'cur' : ''}`}>{d.getDate()}</div>
                      {dt.slice(0, 2).map(t => <div key={t.id} className={`mevent${t.done ? ' done' : ''}`} style={tagCalStyle(t.tagIds, tags, projects, colors)}>{t.title}</div>)}
                      {dt.length > 2 && <div className="mmore">+{dt.length - 2}</div>}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const shift = (dir: number) => {
    if (calView === 'week') setWeekOffset(w => w + dir)
    else setMonthOffset(m => m + dir)
  }

  return (
    <div className="view">
      <div className="ubar">
        <div className="ubar-left">
          {calView === 'week' && (
            <button className="ibtn-sm" onClick={() => setCalView('month')} style={{ fontSize: 18 }}>↙</button>
          )}
          <span className="ubar-title">{calView === 'week' ? 'Week' : 'Month'}</span>
        </div>
        <div className="ubar-right">
          <button className="ibtn-sm" onClick={() => shift(-1)} style={{ fontSize: 16 }}>‹</button>
          <button className="ibtn-sm" onClick={() => shift(1)} style={{ fontSize: 16 }}>›</button>
          <button className="proj-pill-btn" onClick={onOpenProjects}><span style={{ fontSize: 11 }}>◆</span>Projects</button>
          <button className="ibtn" onClick={onOpenSettings} style={{ fontSize: 16 }}>⚙</button>
        </div>
      </div>
      <div
        className="cal-swipe"
        ref={swipeRef}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {calView === 'week' ? renderWeek() : renderMonth()}
      </div>
    </div>
  )
}
