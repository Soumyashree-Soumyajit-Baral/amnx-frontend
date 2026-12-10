import { useState } from 'react'
import { Building2, Check, Inbox, Mail, Phone, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { NativeSelect } from '@/components/form-controls'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useInquiries, useSetInquiryStatus, type Inquiry } from '@/hooks/use-inquiries'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

const topicLabels: Record<Inquiry['topic'], string> = {
  DEMO: 'Demo request',
  SALES: 'Sales & pricing',
  SUPPORT: 'Support',
  OTHER: 'Other',
}

export function InquiriesPage() {
  const [status, setStatus] = useState<'' | Inquiry['status']>('NEW')
  const { data, isPending, isError, error } = useInquiries(status)
  const setInquiryStatus = useSetInquiryStatus()

  const toggle = (inquiry: Inquiry) => {
    const next = inquiry.status === 'NEW' ? 'REVIEWED' : 'NEW'
    setInquiryStatus.mutate(
      { inquiryId: inquiry.inquiryId, status: next },
      {
        onSuccess: () =>
          toast.success(next === 'REVIEWED' ? 'Marked as reviewed' : 'Marked as new'),
        onError: () => toast.error('Could not update the inquiry'),
      },
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="bg-background grid size-10 place-items-center rounded-lg border">
            <Inbox className="size-5" />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Inquiries</h2>
            <p className="text-muted-foreground text-sm">Messages from the website contact form.</p>
          </div>
        </div>
        <NativeSelect
          value={status}
          onChange={(e) => setStatus(e.target.value as '' | Inquiry['status'])}
          className="w-auto min-w-36"
          aria-label="Filter inquiries"
        >
          <option value="NEW">New</option>
          <option value="REVIEWED">Reviewed</option>
          <option value="">All</option>
        </NativeSelect>
      </div>

      {isPending && <Skeleton className="h-40 w-full" />}
      {isError && (
        <p className="text-destructive text-sm">Could not load inquiries: {error.message}</p>
      )}
      {data?.inquiries.length === 0 && (
        <Card>
          <CardContent className="text-muted-foreground py-14 text-center text-sm">
            {status === 'NEW' ? 'No new inquiries. You are all caught up.' : 'No inquiries yet.'}
          </CardContent>
        </Card>
      )}

      <ul className="space-y-3">
        {data?.inquiries.map((inquiry) => (
          <li key={inquiry.inquiryId}>
            <Card className={cn(inquiry.status === 'REVIEWED' && 'opacity-70')}>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      {inquiry.name}
                      <span className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-xs font-normal">
                        {topicLabels[inquiry.topic]}
                      </span>
                      {inquiry.status === 'NEW' && (
                        <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs font-normal text-sky-800">
                          New
                        </span>
                      )}
                    </p>
                    <div className="text-muted-foreground mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      <span className="flex items-center gap-1.5">
                        <Building2 className="size-3.5" />
                        {inquiry.company}
                      </span>
                      <a
                        href={`mailto:${inquiry.email}`}
                        className="hover:text-foreground flex items-center gap-1.5 hover:underline"
                      >
                        <Mail className="size-3.5" />
                        {inquiry.email}
                      </a>
                      {inquiry.phone && (
                        <a
                          href={`tel:${inquiry.phone}`}
                          className="hover:text-foreground flex items-center gap-1.5 hover:underline"
                        >
                          <Phone className="size-3.5" />
                          {inquiry.phone}
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-muted-foreground text-xs">
                      {formatDateTime(inquiry.createdAt)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggle(inquiry)}
                      disabled={setInquiryStatus.isPending}
                    >
                      {inquiry.status === 'NEW' ? <Check /> : <RotateCcw />}
                      {inquiry.status === 'NEW' ? 'Mark reviewed' : 'Mark new'}
                    </Button>
                  </div>
                </div>
                <p className="text-sm whitespace-pre-wrap">{inquiry.message}</p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
