import { create } from 'zustand'
import type { FeedFeedbackEvent } from '@lumina/types'

interface FeedbackBuffer {
  events: FeedFeedbackEvent[]
  sessionId: string
  flush: () => FeedFeedbackEvent[]
  push: (event: FeedFeedbackEvent) => void
}

export const useFeedbackBuffer = create<FeedbackBuffer>((set, get) => ({
  events: [],
  sessionId: Math.random().toString(36).slice(2),

  push: (event) => set((s) => ({ events: [...s.events, event] })),

  flush: () => {
    const events = get().events
    set({ events: [] })
    return events
  },
}))
