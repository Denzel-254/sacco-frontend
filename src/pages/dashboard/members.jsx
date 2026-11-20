import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus, Search } from "lucide-react"
import { toast } from "sonner"
import { api } from "@/api/client"
import { formatMoney } from "@/lib/loan-helpers"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { PageHeader } from "@/components/layout/page-header"

function statusVariant(status) {
  if (status === "active") return "default"
  if (status === "suspended") return "destructive"
  return "secondary"
}

const emptyForm = {
  full_name: "",
  phone: "",
  email: "",
  national_id: "",
  notes: "",
}

export default function MembersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [openCreate, setOpenCreate] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [statusTarget, setStatusTarget] = useState(null)
  const [reason, setReason] = useState("")

  const membersQuery = useQuery({
    queryKey: ["members"],
    queryFn: () => api.get("/members?limit=500"),
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, action, reason }) => api.post(`/members/${id}/${action}`, { reason: reason || null }),
    onSuccess: (member, vars) => {
      toast.success(vars.action === "suspend" ? `${member.full_name} is suspended` : `${member.full_name} is active again`)
      queryClient.invalidateQueries({ queryKey: ["members"] })
      setStatusTarget(null)
      setReason("")
    },
    onError: (err) => toast.error(err.message || "Could not update member status"),
  })

  const createMutation = useMutation({
    mutationFn: (payload) => api.post("/members", payload),
    onSuccess: (created) => {
      toast.success(`Member ${created.member_number} created`)
      queryClient.invalidateQueries({ queryKey: ["members"] })
      setOpenCreate(false)
      setForm(emptyForm)
    },
    onError: (err) => toast.error(err.message || "Could not create member"),
  })

  function handleSubmit(e) {
    e.preventDefault()
    createMutation.mutate({
      full_name: form.full_name,
      phone: form.phone,
      ...(form.email && { email: form.email }),
      ...(form.national_id && { national_id: form.national_id }),
      ...(form.notes && { notes: form.notes }),
    })
  }

  const members = membersQuery.data || []
  const filtered = members.filter((m) => {
    if (statusFilter !== "all" && m.status !== statusFilter) return false
    if (!search) return true
    const q = search.toLowerCase()
    return (
      m.full_name.toLowerCase().includes(q) ||
      m.member_number.toLowerCase().includes(q) ||
      m.phone.includes(q) ||
      (m.email || "").toLowerCase().includes(q) ||
      (m.national_id || "").includes(q)
    )
  })

  const stats = useMemo(() => ({
    total: members.length,
    active: members.filter((m) => m.status === "active").length,
    suspended: members.filter((m) => m.status === "suspended").length,
    savings: members.reduce((s, m) => s + Number(m.savings_balance || 0), 0),
  }), [members])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Members"
        description={membersQuery.isLoading ? "Loading register…" : `${members.length} members on the live register.`}
        actions={
          <Button onClick={() => setOpenCreate(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            New member
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Registered", value: stats.total },
          { label: "Active", value: stats.active },
          { label: "Suspended", value: stats.suspended },
          { label: "Savings on book", value: `KES ${formatMoney(stats.savings)}` },
        ].map((item) => (
          <Card key={item.label} className="py-4">
            <CardContent>
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="mt-1 text-xl font-semibold tracking-tight">{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center">
          <div className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search name, member number, phone, ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "All" },
              { id: "active", label: "Active" },
              { id: "suspended", label: "Suspended" },
              { id: "inactive", label: "Inactive" },
            ].map((s) => (
              <Button key={s.id} size="sm" variant={statusFilter === s.id ? "default" : "outline"} onClick={() => setStatusFilter(s.id)}>
                {s.label}
              </Button>
            ))}
          </div>
        </div>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Savings</TableHead>
                <TableHead className="text-right">Shares</TableHead>
                <TableHead className="text-right">Active loans</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {membersQuery.isLoading && (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                    Loading members from the database…
                  </TableCell>
                </TableRow>
              )}
              {!membersQuery.isLoading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                    {search ? "No members match your search." : "No members yet. Add the first one."}
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <p className="font-medium">{m.full_name}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">{m.member_number}</p>
                  </TableCell>
                  <TableCell>
                    <p>{m.phone}</p>
                    <p className="text-xs text-muted-foreground">{m.email || m.national_id || "—"}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(m.status)}>{m.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">KES {formatMoney(m.savings_balance)}</TableCell>
                  <TableCell className="text-right">KES {formatMoney(m.shares_balance)}</TableCell>
                  <TableCell className="text-right">{m.active_loans ?? 0}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(m.date_joined).toLocaleDateString("en-KE")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Link to={`/dashboard/members/${m.id}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                      {m.status === "suspended" ? (
                        <Button variant="ghost" size="sm" onClick={() => { setReason(""); setStatusTarget({ member: m, action: "activate" }) }}>
                          Reactivate
                        </Button>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={() => { setReason(""); setStatusTarget({ member: m, action: "suspend" }) }}>
                          Suspend
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={openCreate} onOpenChange={setOpenCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a new member</DialogTitle>
            <DialogDescription>
              A unique member number like MBR000012 is assigned. Members type that as the Paybill account (no hyphen).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="m-name">Full name</Label>
              <Input id="m-name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required minLength={2} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-phone">Phone</Label>
              <Input id="m-phone" placeholder="+254700000000" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required minLength={10} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="m-email">Email</Label>
                <Input id="m-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="m-nid">National ID</Label>
                <Input id="m-nid" value={form.national_id} onChange={(e) => setForm({ ...form, national_id: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="m-notes">Notes</Label>
              <Input id="m-notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Occupation, next of kin, branch…" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpenCreate(false)}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Creating…" : "Create member"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(statusTarget)} onOpenChange={(o) => !o && setStatusTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {statusTarget?.action === "suspend" ? "Suspend member" : "Reactivate member"}
            </DialogTitle>
            <DialogDescription>
              {statusTarget?.member?.full_name} · {statusTarget?.member?.member_number}
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              statusMutation.mutate({
                id: statusTarget.member.id,
                action: statusTarget.action,
                reason,
              })
            }}
          >
            <div className="space-y-2">
              <Label>{statusTarget?.action === "suspend" ? "Reason" : "Note"}</Label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={statusTarget?.action === "suspend" ? "Policy breach, KYC, arrears…" : "Optional"}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setStatusTarget(null)}>Cancel</Button>
              <Button
                type="submit"
                variant={statusTarget?.action === "suspend" ? "destructive" : "default"}
                disabled={statusMutation.isPending}
              >
                {statusMutation.isPending ? "Saving…" : statusTarget?.action === "suspend" ? "Suspend" : "Reactivate"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
