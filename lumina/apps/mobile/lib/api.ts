import * as SecureStore from 'expo-secure-store'
import type { FeedResponse, FeedCard, FeedFeedbackRequest, Category } from '@lumina/types'

// Expo replaces EXPO_PUBLIC_* at bundle time
declare const __EXPO_PUBLIC_API_URL__: string | undefined
const BASE_URL = (typeof __EXPO_PUBLIC_API_URL__ !== 'undefined' ? __EXPO_PUBLIC_API_URL__ : undefined) ?? 'http://localhost:3000'

class ApiClient {
  private async getToken(): Promise<string | null> {
    return SecureStore.getItemAsync('access_token')
  }

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const token = await this.getToken()
    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options?.headers,
      },
    })

    if (res.status === 401) {
      await SecureStore.deleteItemAsync('access_token')
      throw new Error('UNAUTHORIZED')
    }

    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: { message: 'Unknown error' } }))
      throw new Error(error?.error?.message ?? `HTTP ${res.status}`)
    }

    if (res.status === 204) return undefined as T
    return res.json()
  }

  // Auth
  async register(email: string, displayName?: string) {
    const result = await this.request<{ accessToken: string; refreshToken: string; userId: string }>(
      '/auth/register',
      { method: 'POST', body: JSON.stringify({ email, displayName }) }
    )
    await SecureStore.setItemAsync('access_token', result.accessToken)
    return result
  }

  async login(email: string) {
    const result = await this.request<{ accessToken: string; refreshToken: string; userId: string }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ email }) }
    )
    await SecureStore.setItemAsync('access_token', result.accessToken)
    return result
  }

  async logout() {
    await this.request('/auth/session', { method: 'DELETE' })
    await SecureStore.deleteItemAsync('access_token')
  }

  // Feed
  async getFeed(category?: string): Promise<FeedResponse> {
    const query = category ? `?category=${category}` : ''
    return this.request(`/feed${query}`)
  }

  async getDailyBrief(): Promise<{ data: FeedCard | null }> {
    return this.request('/feed/daily-brief')
  }

  async sendFeedback(payload: FeedFeedbackRequest): Promise<void> {
    return this.request('/feed/feedback', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  }

  // Content
  async getContent(id: string) {
    return this.request(`/content/${id}`)
  }

  async getRelated(id: string) {
    return this.request<{ data: FeedCard[] }>(`/content/${id}/related`)
  }

  // Saves
  async save(contentId: string): Promise<void> {
    return this.request('/saves', { method: 'POST', body: JSON.stringify({ contentId }) })
  }

  async unsave(contentId: string): Promise<void> {
    return this.request(`/saves/${contentId}`, { method: 'DELETE' })
  }

  async logShare(contentId: string, platform: string): Promise<void> {
    return this.request('/shares', { method: 'POST', body: JSON.stringify({ contentId, platform }) })
  }

  // Categories
  async getCategories(): Promise<{ data: Category[] }> {
    return this.request('/categories')
  }

  // User
  async getMe() {
    return this.request('/user/me')
  }

  async getLibrary(cursor?: string) {
    const query = cursor ? `?cursor=${cursor}` : ''
    return this.request(`/user/me/library${query}`)
  }

  // Onboarding
  async setInterests(categorySlugs: string[]): Promise<void> {
    return this.request('/onboarding/interests', {
      method: 'POST',
      body: JSON.stringify({ categorySlugs }),
    })
  }
}

export const api = new ApiClient()
