import type { FeedCard } from './content'

export interface FeedResponse {
  data: FeedCard[]
  meta: {
    cursor: string | null
    hasMore: boolean
  }
}

export interface FeedFeedbackEvent {
  impressionToken: string
  contentId: string
  dwellMs: number
  maxLayer: number
  action: 'save' | 'share' | 'skip' | 'explore' | null
  sessionId: string
  timestamp: number
}

export interface FeedFeedbackRequest {
  events: FeedFeedbackEvent[]
}

export interface AiExplorerRequest {
  contentId: string
  query: string
  mode: 'teacher' | 'analyst' | 'skeptic' | 'historian' | 'psychologist' | 'strategist' | 'debate' | 'coach'
}

export interface OnboardingInterestsRequest {
  categorySlugs: string[]
}
