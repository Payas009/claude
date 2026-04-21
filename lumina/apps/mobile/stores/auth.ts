import { create } from 'zustand'
import * as SecureStore from 'expo-secure-store'

interface AuthState {
  userId: string | null
  isAuthenticated: boolean
  isLoading: boolean
  setAuth: (userId: string) => void
  clearAuth: () => void
  checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  userId: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (userId) => set({ userId, isAuthenticated: true, isLoading: false }),

  clearAuth: () => {
    SecureStore.deleteItemAsync('access_token').catch(() => {})
    set({ userId: null, isAuthenticated: false, isLoading: false })
  },

  checkAuth: async () => {
    const token = await SecureStore.getItemAsync('access_token')
    if (token) {
      // Decode userId from JWT (without verification — server validates on each request)
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        set({ userId: payload.sub, isAuthenticated: true, isLoading: false })
      } catch {
        set({ userId: null, isAuthenticated: false, isLoading: false })
      }
    } else {
      set({ userId: null, isAuthenticated: false, isLoading: false })
    }
  },
}))
