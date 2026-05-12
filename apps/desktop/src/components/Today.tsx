import type { Task, Tag, Project, PaletteColor } from '@today-app/core'
import { tagPillStyle, isProjectTagId, getProjectByTagId } from '../lib/helpers'

interface Props {
  tasks: Task[]
  tags: Tag[]
  projects: Project[]
  colors: PaletteColor[]
  todayDs: string
  todayLabel: string
  onTaskClick: (id: number) => void
  onTaskCheck: (id: number) => void
  onNewTask: () => void
}

function ProjBadge({ project }: { project: Project }) {
  return (
    <span style={{ fontSize: 10, padding: '2px 7px 2px 5px', borderRadius: 4, background: project.color, color: '#fff', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
      <span style={{ fontSize: 7, opacity: 0.85 }}>◆</span>
      {project.name}
    </span>
  )
}

function TaskRow({ task, tags, projects, colors, onTaskClick, onTaskCheck }: {
  task: Task
  tags: Tag[]
  projects: Project[]
  colors: PaletteColor[]
  onTaskClick: (id: number) => void
  onTaskCheck: (id: number) => void
}) {
  const regTagIds = task.tagIds.filter(id => !isProjectTagId(projects, id))
  const projTagIds = task.tagIds.filter(id => isProjectTagId(projects, id))
  return (
    <div className="trow" onClick={() => onTaskClick(task.id)}>
      <div
        className={`chk${task.done ? ' done' : ''}`}
        onClick={e => { e.stopPropagation(); onTaskCheck(task.id) }}
      >
        {task.done ? '✓' : ''}
      </div>
      <span className={`tlabel${task.done ? ' done' : ''}`}>{task.title}</span>
      <div className="tmeta">
        {projTagIds.map(tid => {
          const p = getProjectByTagId(projects, tid)
          return p ? <ProjBadge key={tid} project={p} /> : null
        })}
        {regTagIds.slice(0, 2).map(tid => {
          const tag = tags.find(t => t.id === tid)
          return tag ? (
            <span key={tid} className="ntag" style={{ ...tagPillStyle(tag, colors), padding: '1px 6px', fontSize: 10, fontWeight: 500, whiteSpace: 'nowrap' }}>
              {tag.name}
            </span>
          ) : null
        })}
        {task.time ? <span className="ttime">{task.time}</span> : null}
      </div>
    </div>
  )
}

export default function Today({ tasks, tags, projects, colors, todayDs, todayLabel, onTaskClick, onTaskCheck, onNewTask }: Props) {
  const todayTasks = tasks.filter(t => t.date === todayDs)

  return (
    <div className="view">
      <div className="ubar">
        <div className="ubar-left" style={{ alignItems: 'flex-end' }}>
          <div style={{ paddingLeft: 8 }}>
            <div className="today-big-title">Today</div>
            <div className="today-date-sub">{todayLabel}</div>
          </div>
        </div>
        <div className="ubar-right" style={{ alignSelf: 'flex-start', paddingTop: 4 }}>
          <button className="ibtn" onClick={onNewTask} style={{ fontSize: 22, fontWeight: 300 }}>+</button>
        </div>
      </div>
      <div className="scroll-area">
        {todayTasks.length === 0 ? (
          <div className="day-empty">No tasks today</div>
        ) : (
          todayTasks.map(t => (
            <TaskRow key={t.id} task={t} tags={tags} projects={projects} colors={colors} onTaskClick={onTaskClick} onTaskCheck={onTaskCheck} />
          ))
        )}
      </div>
    </div>
  )
}

export { TaskRow, ProjBadge }
