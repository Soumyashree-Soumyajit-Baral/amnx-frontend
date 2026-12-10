import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation } from 'wouter'
import { api, ApiError } from './api'
import { ME_QUERY_KEY } from './query-client'

export type User = {
  userId: string
  tenantId: string
  email: string
  fullName: string
  isSuperAdmin: boolean
  /** True after an admin creates the account or resets its password. */
  mustChangePassword: boolean
}

/** The signed-in user, or null when signed out. undefined while loading. */
export function useCurrentUser() {
  return useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: async () => {
      try {
        return (await api.get<{ user: User }>('/api/v1/auth/me')).user
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    },
    staleTime: 5 * 60_000,
    retry: false,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      api.post<{ user: User }>('/api/v1/auth/login', credentials),
    onSuccess: ({ user }) => queryClient.setQueryData(ME_QUERY_KEY, user),
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  const [, navigate] = useLocation()
  return useMutation({
    mutationFn: () => api.post<void>('/api/v1/auth/logout'),
    onSettled: () => {
      // Drop every cached record so the next user can't see them.
      queryClient.clear()
      queryClient.setQueryData(ME_QUERY_KEY, null)
      // Called from inside the /app router; "~/" makes the path absolute.
      navigate('~/login')
    },
  })
}

export function useChangePassword() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: { currentPassword: string; newPassword: string }) =>
      api.post<{ user: User }>('/api/v1/auth/change-password', body),
    onSuccess: ({ user }) => queryClient.setQueryData(ME_QUERY_KEY, user),
  })
}
