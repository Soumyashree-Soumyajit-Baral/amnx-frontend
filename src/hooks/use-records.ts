import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

export type RecordValue = string | number | boolean | null
export type RecordData = Record<string, RecordValue>

export type ModuleRecord = {
  recordId: string
  module: string
  docNumber: string
  title: string
  status: string
  data: RecordData
  createdBy: string | null
  createdAt: string
  updatedBy: string | null
  updatedAt: string
  rowVersion: number
}

export type RecordEvent = {
  eventId: number
  action: 'CREATED' | 'UPDATED' | 'STATUS_CHANGED'
  fromStatus: string | null
  toStatus: string | null
  userId: string | null
  occurredAt: string
}

export type RecordPage = { items: ModuleRecord[]; total: number; page: number; pageSize: number }

export type Summary = {
  modules: Record<string, { total: number; byStatus: Record<string, number> }>
  kpis: {
    openDemands: number
    aogDemands: number
    posAwaitingReceipt: number
    repairsAtMro: number
    overdueLoans: number
    overdueCoreReturns: number
  }
}

const base = (module: string) => `/api/v1/records/${module}`

export function useRecordList(
  module: string,
  params: { search: string; status: string; page: number; pageSize?: number },
) {
  const query = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize ?? 25),
  })
  if (params.search) query.set('search', params.search)
  if (params.status) query.set('status', params.status)
  return useQuery({
    queryKey: ['records', module, 'list', params],
    queryFn: () => api.get<RecordPage>(`${base(module)}?${query}`),
    placeholderData: keepPreviousData,
  })
}

export function useRecord(module: string, recordId: string) {
  return useQuery({
    queryKey: ['records', module, 'detail', recordId],
    queryFn: () =>
      api.get<{ record: ModuleRecord; events: RecordEvent[] }>(`${base(module)}/${recordId}`),
  })
}

export function useSummary() {
  return useQuery({
    queryKey: ['records', 'summary'],
    queryFn: () => api.get<Summary>('/api/v1/records/summary'),
  })
}

function useInvalidate(module: string) {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['records', module] }),
      queryClient.invalidateQueries({ queryKey: ['records', 'summary'] }),
    ])
}

export function useCreateRecord(module: string) {
  const invalidate = useInvalidate(module)
  return useMutation({
    mutationFn: (data: RecordData) => api.post<{ record: ModuleRecord }>(base(module), { data }),
    onSuccess: invalidate,
  })
}

export function useUpdateRecord(module: string, recordId: string) {
  const invalidate = useInvalidate(module)
  return useMutation({
    mutationFn: (changes: { data?: RecordData; status?: string; rowVersion: number }) =>
      api.patch<{ record: ModuleRecord }>(`${base(module)}/${recordId}`, changes),
    onSuccess: invalidate,
  })
}
