import type { NavTab } from '@today-app/core'

interface Props {
  active: NavTab
  onChange: (tab: NavTab) => void
}

export default function BottomNav({ active, onChange }: Props) {
  return (
    <nav className="bnav">
      <button className="ntab" style={{ opacity: active === 'notes' ? 1 : 0.35 }} onClick={() => onChange('notes')}>
        📝
      </button>
      <button className="ntab" style={{ opacity: active === 'today' ? 1 : 0.35 }} onClick={() => onChange('today')}>
        ✓
      </button>
      <button className="ntab" style={{ opacity: active === 'calendar' ? 1 : 0.35 }} onClick={() => onChange('calendar')}>
        📅
      </button>
    </nav>
  )
}
