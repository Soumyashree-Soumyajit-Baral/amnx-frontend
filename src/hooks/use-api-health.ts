import { useQuery } from '@tanstack/react-query'
import { api, ApiError } from '@/lib/api'

type Readiness = { status: 'ok' | 'degraded'; checks: { database: 'up' | 'down' } }

export type ApiHealth = 'online' | 'degraded' | 'offline' | 'checking'

/** Polls the backend readiness endpoint every 30 seconds. */
export function useApiHealth() {
  const query = useQuery({
    queryKey: ['health', 'ready'],
    queryFn: () => api.get<Readiness>('/health/ready'),
    refetchInterval: 30_000,
    retry: false,
  })

  let status: ApiHealth = 'checking'
  if (query.isSuccess) status = query.data.status === 'ok' ? 'online' : 'degraded'
  else if (query.isError) {
    // The backend answers 503 when it is up but the database is down.
    status = query.error instanceof ApiError && query.error.status === 503 ? 'degraded' : 'offline'
  }

  return { status, refetch: query.refetch, isFetching: query.isFetching }
}
