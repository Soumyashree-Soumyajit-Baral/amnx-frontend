import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

export type ManagedUser = {
  userId: string
  email: string
  fullName: string
  isSuperAdmin: boolean
  isActive: boolean
  mustChangePassword: boolean
  lastLoginAt: string | null
  createdAt: string
  updatedAt: string
}

type WithPassword = { user: ManagedUser; temporaryPassword: string }

const KEY = ['admin', 'users'] as const

export function useUsers(search: string) {
  const query = search ? `?search=${encodeURIComponent(search)}` : ''
  return useQuery({
    queryKey: [...KEY, search],
    queryFn: () => api.get<{ users: ManagedUser[] }>(`/api/v1/users${query}`),
  })
}

function useInvalidateUsers() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: KEY })
}

export function useCreateUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({
    mutationFn: (body: { email: string; fullName: string; isSuperAdmin: boolean }) =>
      api.post<WithPassword>('/api/v1/users', body),
    onSuccess: invalidate,
  })
}

export function useUpdateUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({
    mutationFn: ({
      userId,
      ...changes
    }: {
      userId: string
      fullName?: string
      isActive?: boolean
      isSuperAdmin?: boolean
    }) => api.patch<{ user: ManagedUser }>(`/api/v1/users/${userId}`, changes),
    onSuccess: invalidate,
  })
}

export function useResetPassword() {
  const invalidate = useInvalidateUsers()
  return useMutation({
    mutationFn: (userId: string) =>
      api.post<WithPassword>(`/api/v1/users/${userId}/reset-password`),
    onSuccess: invalidate,
  })
}
