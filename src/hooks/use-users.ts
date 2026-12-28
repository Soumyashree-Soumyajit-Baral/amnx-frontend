import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

export type ManagedUser = {
  userId: string
  email: string
  fullName: string
  /** Null on accounts created before mobile numbers were collected. */
  mobile: string | null
  isSuperAdmin: boolean
  isActive: boolean
  mustChangePassword: boolean
  tempPasswordExpiresAt: string | null
  lastLoginAt: string | null
  createdAt: string
  updatedAt: string
}

/** `reason` explains why the email did not go out. */
export type EmailResult = { sent: true } | { sent: false; reason: string }
/** The password itself is only ever in the user's email, never in a response. */
export type PasswordEmailed = { user: ManagedUser; email: EmailResult }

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
    mutationFn: (body: {
      email: string
      fullName: string
      mobile: string
      isSuperAdmin: boolean
    }) => api.post<PasswordEmailed>('/api/v1/users', body),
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
      mobile?: string | null
      isActive?: boolean
      isSuperAdmin?: boolean
    }) => api.patch<{ user: ManagedUser }>(`/api/v1/users/${userId}`, changes),
    onSuccess: invalidate,
  })
}

export function useDeleteUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({
    mutationFn: (userId: string) => api.delete<null>(`/api/v1/users/${userId}`),
    onSuccess: invalidate,
  })
}
