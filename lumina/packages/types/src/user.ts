export interface User {
  id: string
  email: string | null
  displayName: string | null
  avatarUrl: string | null
  createdAt: string
  streakCount: number
  streakLastDate: string | null
  onboardingComplete: boolean
}

export interface UserInterest {
  categoryId: number
  declared: boolean
  affinityScore: number
}

export interface UserStats {
  streakCount: number
  streakLastDate: string | null
  totalSaves: number
  totalInsightsViewed: number
  topCategories: Array<{ categorySlug: string; label: string; count: number }>
}
