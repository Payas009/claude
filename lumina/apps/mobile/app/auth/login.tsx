import React, { useState } from 'react'
import { StyleSheet, View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, spacing, typography, radius } from '@lumina/ui'
import { api } from '../../lib/api'
import { useAuthStore } from '../../stores/auth'

export default function LoginScreen() {
  const insets = useSafeAreaInsets()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isRegister, setIsRegister] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    if (!email.trim()) return
    setIsLoading(true)
    setError(null)
    try {
      const result = isRegister
        ? await api.register(email.trim())
        : await api.login(email.trim())
      setAuth(result.userId)
      router.replace('/tabs/')
    } catch (e: any) {
      setError(e.message ?? 'Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { paddingBottom: insets.bottom + spacing.xl }]}
    >
      <View style={styles.content}>
        <Text style={styles.logo}>lumina</Text>
        <Text style={styles.tagline}>Feel smarter every time you open it.</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={colors.textMuted}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <Pressable
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Loading...' : isRegister ? 'Create account' : 'Sign in'}
            </Text>
          </Pressable>

          <Pressable onPress={() => setIsRegister(!isRegister)} style={styles.switchButton}>
            <Text style={styles.switchText}>
              {isRegister ? 'Already have an account? Sign in' : 'New here? Create account'}
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgBase },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.screen },
  logo: { ...typography.headlineXl, color: colors.accentPrimary, textAlign: 'center', marginBottom: spacing.sm },
  tagline: { ...typography.bodyLg, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.section },
  form: { gap: spacing.md },
  label: { ...typography.label },
  input: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1, borderColor: colors.borderSubtle,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    ...typography.bodyLg, color: colors.textPrimary,
  },
  error: { ...typography.bodyMd, color: colors.error },
  button: {
    backgroundColor: colors.accentPrimary,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { ...typography.bodyLg, fontWeight: '600', color: '#fff' },
  switchButton: { alignItems: 'center', paddingVertical: spacing.sm },
  switchText: { ...typography.bodyMd, color: colors.accentPrimary },
})
