import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Check,
  Copy,
  KeyRound,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { Checkbox } from '@/components/form-controls'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  useCreateUser,
  useResetPassword,
  useUpdateUser,
  useUsers,
  type ManagedUser,
} from '@/hooks/use-users'
import { ApiError } from '@/lib/api'
import { useCurrentUser } from '@/lib/auth'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

type DialogState =
  | { kind: 'create' }
  | { kind: 'edit'; user: ManagedUser }
  | { kind: 'confirm-reset'; user: ManagedUser }
  | { kind: 'confirm-active'; user: ManagedUser }
  | { kind: 'password'; user: ManagedUser; password: string; reason: 'created' | 'reset' }
  | null

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError ? error.message : fallback

function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return debounced
}

export function UsersPage() {
  const { data: me } = useCurrentUser()
  const [searchText, setSearchText] = useState('')
  const search = useDebounced(searchText.trim(), 300)
  const { data, isPending, isError, error } = useUsers(search)
  const [dialog, setDialog] = useState<DialogState>(null)
  const close = () => setDialog(null)

  const users = data?.users ?? []
  const activeCount = users.filter((u) => u.isActive).length

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="bg-background grid size-10 place-items-center rounded-lg border">
            <Users className="size-5" />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Users</h2>
            <p className="text-muted-foreground text-sm">
              Create accounts, reset passwords and control access.
            </p>
          </div>
        </div>
        <Button onClick={() => setDialog({ kind: 'create' })}>
          <Plus />
          Add user
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          type="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search by name or email…"
          className="pl-9"
          aria-label="Search users"
        />
      </div>

      <Card className="gap-0 overflow-hidden py-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Last sign-in</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending &&
              Array.from({ length: 3 }, (_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ))}
            {isError && (
              <TableRow>
                <TableCell colSpan={5} className="text-destructive py-10 text-center">
                  Could not load users: {error.message}
                </TableCell>
              </TableRow>
            )}
            {data && users.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-muted-foreground py-12 text-center">
                  No users match “{search}”.
                </TableCell>
              </TableRow>
            )}
            {users.map((user) => {
              const isMe = user.userId === me?.userId
              return (
                <TableRow key={user.userId} className={cn(!user.isActive && 'opacity-60')}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="bg-muted grid size-8 shrink-0 place-items-center rounded-full text-xs font-medium">
                        {user.fullName
                          .split(/\s+/)
                          .map((p) => p[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 truncate font-medium">
                          {user.fullName}
                          {isMe && (
                            <span className="text-muted-foreground text-xs font-normal">(you)</span>
                          )}
                        </p>
                        <p className="text-muted-foreground truncate text-xs">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.isSuperAdmin ? (
                      <span className="inline-flex items-center gap-1 text-sm text-emerald-700">
                        <ShieldCheck className="size-4" /> Superadmin
                      </span>
                    ) : (
                      <span className="text-sm">User</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5">
                      <span
                        className={cn(
                          'inline-flex rounded-md border px-2 py-0.5 text-xs font-medium',
                          user.isActive
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {user.isActive ? 'Active' : 'Deactivated'}
                      </span>
                      {user.isActive && user.mustChangePassword && (
                        <p className="text-xs text-amber-700">Must set password</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground hidden text-xs md:table-cell">
                    {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'Never'}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Actions for ${user.fullName}`}
                        >
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => setDialog({ kind: 'edit', user })}>
                          <Pencil /> Edit
                        </DropdownMenuItem>
                        {!isMe && (
                          <>
                            <DropdownMenuItem
                              onSelect={() => setDialog({ kind: 'confirm-reset', user })}
                              disabled={!user.isActive}
                            >
                              <KeyRound /> Reset password
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onSelect={() => setDialog({ kind: 'confirm-active', user })}
                              variant={user.isActive ? 'destructive' : 'default'}
                            >
                              {user.isActive ? <UserX /> : <UserCheck />}
                              {user.isActive ? 'Deactivate' : 'Reactivate'}
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>

      {data && (
        <p className="text-muted-foreground text-sm">
          {users.length} user{users.length === 1 ? '' : 's'} · {activeCount} active
        </p>
      )}

      {(dialog?.kind === 'create' || dialog?.kind === 'edit') && (
        <UserFormDialog
          user={dialog.kind === 'edit' ? dialog.user : undefined}
          isMe={dialog.kind === 'edit' && dialog.user.userId === me?.userId}
          onClose={close}
          onCreated={(user, password) =>
            setDialog({ kind: 'password', user, password, reason: 'created' })
          }
        />
      )}
      {dialog?.kind === 'confirm-reset' && (
        <ResetDialog
          user={dialog.user}
          onClose={close}
          onReset={(password) =>
            setDialog({ kind: 'password', user: dialog.user, password, reason: 'reset' })
          }
        />
      )}
      {dialog?.kind === 'confirm-active' && <ActiveDialog user={dialog.user} onClose={close} />}
      {dialog?.kind === 'password' && (
        <PasswordDialog
          user={dialog.user}
          password={dialog.password}
          reason={dialog.reason}
          onClose={close}
        />
      )}
    </div>
  )
}

/* ------------------------------ Create / edit ------------------------------ */

const userSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(120),
  email: z.string().trim().max(254),
  isSuperAdmin: z.boolean(),
})
type UserValues = z.infer<typeof userSchema>

function UserFormDialog({
  user,
  isMe,
  onClose,
  onCreated,
}: {
  user?: ManagedUser
  isMe: boolean
  onClose: () => void
  onCreated: (user: ManagedUser, password: string) => void
}) {
  const create = useCreateUser()
  const update = useUpdateUser()
  const saving = create.isPending || update.isPending
  const schema = user
    ? userSchema
    : userSchema.extend({ email: z.email('Enter a valid email address').max(254) })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      email: user?.email ?? '',
      isSuperAdmin: user?.isSuperAdmin ?? false,
    },
  })

  const onSubmit = handleSubmit((values) => {
    if (user) {
      update.mutate(
        {
          userId: user.userId,
          fullName: values.fullName,
          ...(isMe ? {} : { isSuperAdmin: values.isSuperAdmin }),
        },
        {
          onSuccess: () => {
            toast.success('User updated')
            onClose()
          },
          onError: (e) => toast.error(errorMessage(e, 'Could not update user')),
        },
      )
    } else {
      create.mutate(
        { email: values.email, fullName: values.fullName, isSuperAdmin: values.isSuperAdmin },
        {
          onSuccess: (result) => onCreated(result.user, result.temporaryPassword),
          onError: (e) => toast.error(errorMessage(e, 'Could not create user')),
        },
      )
    }
  })

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle>{user ? 'Edit user' : 'Add user'}</DialogTitle>
            <DialogDescription>
              {user
                ? user.email
                : 'They get a temporary password and choose their own at first sign-in.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="user-fullName">Full name</Label>
              <Input
                id="user-fullName"
                autoFocus
                aria-invalid={errors.fullName ? true : undefined}
                {...register('fullName')}
              />
              {errors.fullName && (
                <p className="text-destructive text-xs">{errors.fullName.message}</p>
              )}
            </div>
            {!user && (
              <div className="space-y-1.5">
                <Label htmlFor="user-email">Email</Label>
                <Input
                  id="user-email"
                  type="email"
                  autoComplete="off"
                  aria-invalid={errors.email ? true : undefined}
                  {...register('email')}
                />
                {errors.email && <p className="text-destructive text-xs">{errors.email.message}</p>}
              </div>
            )}
            <div className="flex items-start gap-2.5">
              <Checkbox
                id="user-isSuperAdmin"
                className="mt-0.5"
                disabled={isMe}
                {...register('isSuperAdmin')}
              />
              <div className="space-y-0.5">
                <Label htmlFor="user-isSuperAdmin" className="font-normal">
                  Superadmin
                </Label>
                <p className="text-muted-foreground text-xs">
                  {isMe
                    ? 'You cannot remove your own superadmin access.'
                    : 'Can manage users and see every module.'}
                </p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              {user ? 'Save' : 'Create user'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* ------------------------------ Confirmations ------------------------------ */

function ResetDialog({
  user,
  onClose,
  onReset,
}: {
  user: ManagedUser
  onClose: () => void
  onReset: (password: string) => void
}) {
  const reset = useResetPassword()
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reset password for {user.fullName}?</DialogTitle>
          <DialogDescription>
            They are signed out everywhere and must sign in with a new temporary password, then
            choose their own.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={reset.isPending}
            onClick={() =>
              reset.mutate(user.userId, {
                onSuccess: (result) => onReset(result.temporaryPassword),
                onError: (e) => toast.error(errorMessage(e, 'Could not reset password')),
              })
            }
          >
            {reset.isPending && <Loader2 className="animate-spin" />}
            Reset password
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ActiveDialog({ user, onClose }: { user: ManagedUser; onClose: () => void }) {
  const update = useUpdateUser()
  const deactivating = user.isActive
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {deactivating ? 'Deactivate' : 'Reactivate'} {user.fullName}?
          </DialogTitle>
          <DialogDescription>
            {deactivating
              ? 'They lose access immediately, including any open sessions. Their records and history are kept.'
              : 'They can sign in again with their existing password.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={deactivating ? 'destructive' : 'default'}
            disabled={update.isPending}
            onClick={() =>
              update.mutate(
                { userId: user.userId, isActive: !deactivating },
                {
                  onSuccess: () => {
                    toast.success(deactivating ? 'User deactivated' : 'User reactivated')
                    onClose()
                  },
                  onError: (e) => toast.error(errorMessage(e, 'Could not update user')),
                },
              )
            }
          >
            {update.isPending && <Loader2 className="animate-spin" />}
            {deactivating ? 'Deactivate' : 'Reactivate'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* --------------------------- One-time password --------------------------- */

function PasswordDialog({
  user,
  password,
  reason,
  onClose,
}: {
  user: ManagedUser
  password: string
  reason: 'created' | 'reset'
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
    } catch {
      toast.error('Could not copy. Select the password and copy it manually.')
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{reason === 'created' ? 'User created' : 'Password reset'}</DialogTitle>
          <DialogDescription>
            Give {user.fullName} this temporary password. It is shown only once; they will choose
            their own when they sign in.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <dl className="bg-muted/50 space-y-2 rounded-lg border p-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="truncate font-medium">{user.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Temporary password</dt>
              <dd className="font-mono font-medium select-all" data-testid="temporary-password">
                {password}
              </dd>
            </div>
          </dl>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={copy}>
            {copied ? <Check /> : <Copy />}
            {copied ? 'Copied' : 'Copy password'}
          </Button>
          <Button onClick={onClose}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
