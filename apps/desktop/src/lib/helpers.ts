import type { CSSProperties } from 'react'
import type { Tag, Project, Notebook, PaletteColor } from '@today-app/core'
import { MONTHS } from './palettes'

export function dsOf(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

export function addDays(ds: string, n: number): string {
  const [y, m, d] = ds.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + n)
  return dsOf(dt)
}

export function parseDs(ds: string): Date {
  const [y, m, d] = ds.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setHours(0, 0, 0, 0)
  return dt
}

export function fmtDate(ds: string): string {
  const [, m, d] = ds.split('-').map(Number)
  return MONTHS[m - 1].slice(0, 3) + ' ' + d
}

export function fmtTs(ts: number): string {
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function getNbColor(notebooks: Notebook[], nb: string): string {
  return nb ? (notebooks.find(n => n.name === nb)?.color ?? '#aaa') : '#ccc'
}

export function nbCardStyle(notebooks: Notebook[], nb: string): CSSProperties {
  if (!nb) return { background: 'var(--color-background-secondary)', borderColor: 'var(--color-border-secondary)' }
  const col = getNbColor(notebooks, nb)
  const r = parseInt(col.slice(1, 3), 16)
  const g = parseInt(col.slice(3, 5), 16)
  const b = parseInt(col.slice(5, 7), 16)
  return { background: `rgba(${r},${g},${b},0.10)`, borderColor: `rgba(${r},${g},${b},0.22)` }
}

export function nbLabelStyle(notebooks: Notebook[], nb: string): CSSProperties {
  return nb ? { color: getNbColor(notebooks, nb) } : { color: 'var(--color-text-tertiary)' }
}

export function tagPillStyle(tag: Tag | undefined, colors: PaletteColor[]): CSSProperties {
  if (!tag) return {}
  if (tag.colorIndex === -1) return { background: 'transparent', border: '1.5px solid var(--color-border-secondary)', color: 'var(--color-text-tertiary)' }
  const c = colors[tag.colorIndex % colors.length]
  return { background: 'transparent', border: `1.5px solid ${c.accent}`, color: c.text }
}

export function tagCalStyle(tagIds: number[], tags: Tag[], projects: Project[], colors: PaletteColor[]): CSSProperties {
  const projTagId = tagIds.find(id => projects.some(p => p.tagId === id))
  if (projTagId != null) {
    const p = projects.find(pr => pr.tagId === projTagId)
    if (p) return { background: `${p.color}22`, color: p.color }
  }
  const firstNonProj = tagIds.find(id => !projects.some(p => p.tagId === id))
  if (firstNonProj != null) {
    const tag = tags.find(t => t.id === firstNonProj)
    if (tag && tag.colorIndex !== -1) {
      const c = colors[tag.colorIndex % colors.length]
      return { background: c.background, color: c.text }
    }
  }
  return { background: 'var(--color-background-secondary)', color: 'var(--color-text-primary)' }
}

export function isProjectTagId(projects: Project[], tid: number): boolean {
  return projects.some(p => p.tagId === tid)
}

export function getProjectByTagId(projects: Project[], tid: number): Project | null {
  return projects.find(p => p.tagId === tid) ?? null
}
