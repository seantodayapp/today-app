import type { Task, Note, Notebook, Tag, ProjectTag, Project } from '@today-app/core'
import { dsOf, addDays } from './helpers'

const _today = new Date()
_today.setHours(0, 0, 0, 0)
export const today = _today
export const todayDs = dsOf(_today)
const nowMs = Date.now()

export const INITIAL_NOTEBOOKS: Notebook[] = [
  { name: 'Work', color: '#378ADD', deletable: true },
  { name: 'Personal', color: '#1D9E75', deletable: true },
  { name: 'Ideas', color: '#EF9F27', deletable: true },
]

export const INITIAL_TAGS: Tag[] = [
  { id: 1, name: 'design', colorIndex: 0 },
  { id: 2, name: 'work', colorIndex: 1 },
  { id: 3, name: 'dev', colorIndex: 2 },
  { id: 4, name: 'planning', colorIndex: 3 },
  { id: 5, name: 'reading', colorIndex: 2 },
  { id: 6, name: 'health', colorIndex: 5 },
  { id: 7, name: 'writing', colorIndex: 6 },
  { id: 8, name: 'strategy', colorIndex: 4 },
  { id: 9, name: 'idea', colorIndex: -1 },
]

export const INITIAL_PROJ_TAGS: ProjectTag[] = [
  { id: 1001, name: 'Website Redesign', projectId: 'p1' },
  { id: 1002, name: 'Q3 Planning', projectId: 'p2' },
  { id: 1003, name: 'Product Launch', projectId: 'p3' },
]

export const INITIAL_PROJECTS: Project[] = [
  { id: 'p1', name: 'Website Redesign', color: '#2563EB', tagId: 1001, customOrder: null },
  { id: 'p2', name: 'Q3 Planning', color: '#059669', tagId: 1002, customOrder: null },
  { id: 'p3', name: 'Product Launch', color: '#DC2626', tagId: 1003, customOrder: null },
]

export const INITIAL_TASKS: Task[] = [
  { id: 1, title: 'Morning standup', done: true, tagIds: [2, 1002], date: todayDs, time: '09:00', linkedNoteIds: [], editedAt: nowMs - 86400000 },
  { id: 2, title: 'Review design mockups', done: false, tagIds: [1, 1001], date: todayDs, time: '10:30', linkedNoteIds: [2], editedAt: nowMs - 3600000 },
  { id: 3, title: 'Lunch with Sarah', done: false, tagIds: [9], date: todayDs, time: '12:30', linkedNoteIds: [], editedAt: nowMs - 7200000 },
  { id: 4, title: 'Write sprint retro', done: false, tagIds: [4, 1002], date: todayDs, time: '14:00', linkedNoteIds: [1], editedAt: nowMs - 1800000 },
  { id: 5, title: 'Gym – upper body', done: true, tagIds: [6], date: todayDs, time: '18:00', linkedNoteIds: [], editedAt: nowMs - 172800000 },
  { id: 6, title: 'Call with product team', done: false, tagIds: [2, 1003], date: addDays(todayDs, 1), time: '09:30', linkedNoteIds: [], editedAt: nowMs - 900000 },
  { id: 7, title: 'API spec review', done: false, tagIds: [3, 1001], date: addDays(todayDs, 1), time: '14:00', linkedNoteIds: [3], editedAt: nowMs - 5400000 },
  { id: 8, title: 'Sprint planning', done: true, tagIds: [4, 1002], date: addDays(todayDs, 2), time: '10:00', linkedNoteIds: [], editedAt: nowMs - 259200000 },
  { id: 9, title: 'Update dependencies', done: false, tagIds: [3, 1001], date: addDays(todayDs, 2), time: '16:00', linkedNoteIds: [], editedAt: nowMs - 3600000 },
  { id: 10, title: 'Design system review', done: false, tagIds: [1, 4, 1001], date: addDays(todayDs, 3), time: '11:00', linkedNoteIds: [2], editedAt: nowMs - 7200000 },
  { id: 11, title: 'Deploy v2.1', done: false, tagIds: [3, 1001], date: addDays(todayDs, 4), time: '15:00', linkedNoteIds: [], editedAt: nowMs - 10800000 },
  { id: 12, title: 'Weekly review', done: false, tagIds: [4, 8, 1002], date: addDays(todayDs, 5), time: '10:00', linkedNoteIds: [1], editedAt: nowMs - 14400000 },
  { id: 13, title: 'Family brunch', done: false, tagIds: [9], date: addDays(todayDs, 6), time: '11:00', linkedNoteIds: [], editedAt: nowMs - 18000000 },
  { id: 14, title: 'Launch page copy', done: false, tagIds: [7, 1003], date: addDays(todayDs, 1), time: '11:00', linkedNoteIds: [], editedAt: nowMs - 21600000 },
  { id: 15, title: 'Press kit prep', done: false, tagIds: [1003], date: addDays(todayDs, 3), time: '13:00', linkedNoteIds: [], editedAt: nowMs - 25200000 },
  { id: 16, title: 'Overdue: competitor research', done: false, tagIds: [1001], date: addDays(todayDs, -3), time: '10:00', linkedNoteIds: [], editedAt: nowMs - 345600000 },
  { id: 17, title: 'Overdue: update roadmap', done: false, tagIds: [1002], date: addDays(todayDs, -2), time: '09:00', linkedNoteIds: [], editedAt: nowMs - 432000000 },
]

export const INITIAL_NOTES: Note[] = [
  { id: 1, notebookName: 'Work', title: 'Q3 product roadmap', body: 'Key themes: growth loops, developer retention, and expanding the tooling ecosystem.', tagIds: [4, 8, 1002], linkedTaskIds: [], pinned: true, createdAt: nowMs - 864000000, editedAt: nowMs - 3600000 },
  { id: 2, notebookName: 'Work', title: 'Design system tokens', body: 'Spacing scale: 4, 8, 12, 16, 24, 32.', tagIds: [1, 1001], linkedTaskIds: [], pinned: false, createdAt: nowMs - 720000000, editedAt: nowMs - 7200000 },
  { id: 3, notebookName: 'Work', title: 'API integration notes', body: 'Rate limits at 100 req/min. Auth via OAuth2.', tagIds: [3, 1001], linkedTaskIds: [], pinned: false, createdAt: nowMs - 600000000, editedAt: nowMs - 10800000 },
  { id: 4, notebookName: 'Work', title: 'Standup template', body: 'Yesterday / Today / Blockers.', tagIds: [4], linkedTaskIds: [], pinned: false, createdAt: nowMs - 500000000, editedAt: nowMs - 14400000 },
  { id: 5, notebookName: 'Personal', title: 'Book recommendations', body: 'Thinking Fast and Slow. Range. The Creative Act.', tagIds: [5], linkedTaskIds: [], pinned: true, createdAt: nowMs - 400000000, editedAt: nowMs - 18000000 },
  { id: 6, notebookName: 'Personal', title: 'Weekend reading list', body: 'Stratechery on bundling.', tagIds: [5], linkedTaskIds: [], pinned: false, createdAt: nowMs - 300000000, editedAt: nowMs - 21600000 },
  { id: 7, notebookName: 'Personal', title: 'Morning routine', body: '6:30 wake. Coffee. 20min walk.', tagIds: [6], linkedTaskIds: [], pinned: false, createdAt: nowMs - 200000000, editedAt: nowMs - 25200000 },
  { id: 8, notebookName: 'Ideas', title: 'App idea: focus tracker', body: 'Pomodoro + journaling hybrid.', tagIds: [4, 3, 1001], linkedTaskIds: [], pinned: false, createdAt: nowMs - 100000000, editedAt: nowMs - 28800000 },
  { id: 9, notebookName: 'Ideas', title: 'Newsletter concept', body: 'Weekly curation of underrated essays.', tagIds: [7, 1003], linkedTaskIds: [], pinned: false, createdAt: nowMs - 50000000, editedAt: nowMs - 32400000 },
  { id: 10, notebookName: '', title: 'Random thought', body: 'Something interesting I noticed today.', tagIds: [7, 9], linkedTaskIds: [], pinned: false, createdAt: nowMs - 30000000, editedAt: nowMs - 36000000 },
  { id: 11, notebookName: '', title: 'Grocery list', body: 'Milk, eggs, bread, coffee.', tagIds: [9], linkedTaskIds: [], pinned: false, createdAt: nowMs - 10000000, editedAt: nowMs - 39600000 },
]
