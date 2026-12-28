import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Info,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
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
  useDeleteUser,
  useUpdateUser,
  useUsers,
  type ManagedUser,
  type PasswordEmailed,
} from '@/hooks/use-users'
import { ApiError } from '@/lib/api'
import { useCurrentUser } from '@/lib/auth'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

type DialogState =
  | { kind: 'create' }
  | { kind: 'edit'; user: ManagedUser }
  | { kind: 'confirm-active'; user: ManagedUser }
  | { kind: 'confirm-delete'; user: ManagedUser }
  | null

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError ? error.message : fallback

/** Confirms the new account without showing the password, which only the user gets by email. */
function notifyCreated({ user, email }: PasswordEmailed) {
  if (email.sent) {
    toast.success('User created', { description: `Sign-in details emailed to ${user.email}` })
    return
  }
  // Stays until dismissed: without the email the user cannot sign in.
  toast.warning('User created, but the email was not sent', {
    description: `${email.reason} To try again, delete ${user.fullName} and add them again.`,
    duration: Infinity,
    closeButton: true,
  })
}

const isExpired = (user: ManagedUser) =>
  user.tempPasswordExpiresAt !== null && new Date(user.tempPasswordExpiresAt) <= new Date()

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
              Create and delete accounts, and control access.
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
                        <p className="text-muted-foreground truncate text-xs">
                          {user.email}
                          {user.mobile && ` · ${user.mobile}`}
                        </p>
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
                      {user.isActive &&
                        user.mustChangePassword &&
                        (isExpired(user) ? (
                          <p className="text-destructive text-xs">Temporary password expired</p>
                        ) : (
                          <p className="text-xs text-amber-700">Must set password</p>
                        ))}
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
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onSelect={() => setDialog({ kind: 'confirm-active', user })}
                              variant={user.isActive ? 'destructive' : 'default'}
                            >
                              {user.isActive ? <UserX /> : <UserCheck />}
                              {user.isActive ? 'Deactivate' : 'Reactivate'}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => setDialog({ kind: 'confirm-delete', user })}
                              variant="destructive"
                            >
                              <Trash2 /> Delete user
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
        />
      )}
      {dialog?.kind === 'confirm-active' && <ActiveDialog user={dialog.user} onClose={close} />}
      {dialog?.kind === 'confirm-delete' && <DeleteDialog user={dialog.user} onClose={close} />}
    </div>
  )
}

/* ------------------------------ Create / edit ------------------------------ */

/** Same rule as amnx-backend: 7 to 15 digits, with an optional + and separators. */
const isMobile = (v: string) =>
  v.length <= 30 && /^\+?[\d\s().-]+$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g, ''))

const userSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(120),
  email: z.string().trim().max(254),
  // Optional when editing: accounts created before this field have no number.
  mobile: z
    .string()
    .trim()
    .refine((v) => v === '' || isMobile(v), 'Enter a valid mobile number'),
  isSuperAdmin: z.boolean(),
})
type UserValues = z.infer<typeof userSchema>

function UserFormDialog({
  user,
  isMe,
  onClose,
}: {
  user?: ManagedUser
  isMe: boolean
  onClose: () => void
}) {
  const create = useCreateUser()
  const update = useUpdateUser()
  const saving = create.isPending || update.isPending
  const schema = user
    ? userSchema
    : userSchema.extend({
        email: z.email('Enter a valid email address').max(254),
        mobile: z
          .string()
          .trim()
          .min(1, 'Mobile number is required')
          .refine((v) => v === '' || isMobile(v), 'Enter a valid mobile number'),
      })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      email: user?.email ?? '',
      mobile: user?.mobile ?? '',
      isSuperAdmin: user?.isSuperAdmin ?? false,
    },
  })

  const onSubmit = handleSubmit((values) => {
    if (user) {
      update.mutate(
        {
          userId: user.userId,
          fullName: values.fullName,
          mobile: values.mobile || null,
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
      create.mutate(values, {
        onSuccess: (result) => {
          notifyCreated(result)
          onClose()
        },
        onError: (e) => toast.error(errorMessage(e, 'Could not create user')),
      })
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
                : 'Enter their details. We email them everything they need to sign in.'}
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
            <div className="space-y-1.5">
              <Label htmlFor="user-mobile">Mobile number</Label>
              <Input
                id="user-mobile"
                type="tel"
                autoComplete="off"
                placeholder="+91 98765 43210"
                aria-invalid={errors.mobile ? true : undefined}
                {...register('mobile')}
              />
              {errors.mobile && <p className="text-destructive text-xs">{errors.mobile.message}</p>}
            </div>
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
            {!user && (
              <div className="flex gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                <p>
                  <strong className="font-semibold">
                    The password is generated automatically.
                  </strong>{' '}
                  It is temporary and valid for 72 hours. We email it to the user with a link to set
                  their own password, which they must do before using AMNX.
                </p>
              </div>
            )}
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

function DeleteDialog({ user, onClose }: { user: ManagedUser; onClose: () => void }) {
  const remove = useDeleteUser()
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Permanently delete {user.fullName}?</DialogTitle>
          <DialogDescription>
            This removes the account for {user.email} and cannot be undone. Records they worked on
            are kept, but will no longer show who made those changes.
            {user.isActive && ' To only block access, use Deactivate instead.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() =>
              remove.mutate(user.userId, {
                onSuccess: () => {
                  toast.success('User deleted')
                  onClose()
                },
                onError: (e) => toast.error(errorMessage(e, 'Could not delete user')),
              })
            }
          >
            {remove.isPending && <Loader2 className="animate-spin" />}
            Delete user
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
