import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

export type Inquiry = {
  inquiryId: string
  name: string
  company: string
  email: string
  phone: string | null
  topic: 'DEMO' | 'SALES' | 'SUPPORT' | 'OTHER'
  message: string
  status: 'NEW' | 'REVIEWED'
  reviewedBy: string | null
  createdAt: string
}

const KEY = ['admin', 'inquiries'] as const

export function useInquiries(status: '' | Inquiry['status']) {
  return useQuery({
    queryKey: [...KEY, status],
    queryFn: () =>
      api.get<{ inquiries: Inquiry[] }>(
        `/api/v1/admin/inquiries${status ? `?status=${status}` : ''}`,
      ),
  })
}

export function useSetInquiryStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ inquiryId, status }: { inquiryId: string; status: Inquiry['status'] }) =>
      api.patch<{ inquiry: Inquiry }>(`/api/v1/admin/inquiries/${inquiryId}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}
