import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'

interface AppState {
  tasks: any[]
  notes: any[]
  projects: any[]
  tags: any[]
}

const AppContext = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [tasks] = useState<any[]>([])
  const [notes] = useState<any[]>([])
  const [projects] = useState<any[]>([])
  const [tags] = useState<any[]>([])

  return (
    <AppContext.Provider value={{ tasks, notes, projects, tags }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppState {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
