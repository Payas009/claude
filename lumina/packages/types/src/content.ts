export type CardType =
  | 'insight'
  | 'explainer'
  | 'myth_fact'
  | 'context'
  | 'perspective'
  | 'daily_brief'

export type TrustLabel = 'fact' | 'analysis' | 'perspective' | 'debate' | 'uncertain'

export type PublishState = 'draft' | 'review' | 'published' | 'archived'

export type ContentSourceType = 'academic' | 'journalism' | 'official' | 'aggregator' | 'community'

export interface ContentSource {
  name: string
  url: string | null
  type: ContentSourceType
  qualityScore: number // 1-5
}

export interface CardLayer {
  layer: 1 | 2 | 3 | 4 | 5
  type: 'hook' | 'answer' | 'breakdown' | 'deepdive' | 'related'
  content: LayerContent
}

export interface LayerHook {
  type: 'hook'
  headline: string
  subheadline?: string
}

export interface LayerAnswer {
  type: 'answer'
  text: string
  keyPhrase: string
}

export interface LayerBreakdown {
  type: 'breakdown'
  slides: Array<{
    title: string
    body: string
    icon?: string
  }>
}

export interface LayerDeepDive {
  type: 'deepdive'
  sections: Array<{
    heading: string
    body: string
    aiMode?: 'teacher' | 'analyst' | 'skeptic' | 'historian' | 'psychologist' | 'strategist'
  }>
}

export interface LayerRelated {
  type: 'related'
  relatedIds: string[]
}

export type LayerContent = LayerHook | LayerAnswer | LayerBreakdown | LayerDeepDive | LayerRelated

export interface VisualConfig {
  gradientStart: string
  gradientEnd: string
  gradientAngle: number
  iconName: string
}

export interface FeedCard {
  id: string
  cardType: CardType
  categorySlug: string
  categoryLabel: string
  title: string
  summary: string
  keyPhrase: string
  layers: CardLayer[]
  trustLabel: TrustLabel
  trustScore: number
  visualConfig: VisualConfig
  sources: ContentSource[]
  isSaved: boolean
  publishedAt: string
  impressionToken: string
}

export interface Category {
  id: number
  slug: string
  label: string
  iconName: string
  colorHex: string
  isPrimary: boolean
}

export interface DeepDive {
  contentId: string
  title: string
  sections: Array<{
    heading: string
    body: string
  }>
  sources: ContentSource[]
  trustLabel: TrustLabel
  relatedIds: string[]
}
