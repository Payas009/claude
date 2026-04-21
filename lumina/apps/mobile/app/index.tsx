import { Redirect } from 'expo-router'
import { useEffect } from 'react'
import { useAuthStore } from '../stores/auth'

export default function Index() {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore()

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  if (isLoading) return null

  return <Redirect href={isAuthenticated ? '/tabs/' : '/auth/login'} />
}
