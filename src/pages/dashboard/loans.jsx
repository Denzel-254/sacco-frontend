import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus, CheckCircle, XCircle, Send, Search } from "lucide-react"
import { toast } from "sonner"
import { api } from "@/api/client"
import { formatMoney, statusColor } from "@/lib/loan-helpers"
import { todayLocalISO } from "@/lib/dates"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { PageHeader } from "@/components/layout/page-header"

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Active", value: "active" },
  { label: "Closed", value: "closed" },
  { label: "Rejected", value: "rejected" },
  { label: "Defaulted", value: "defaulted" },
]

const PURPOSES = [
  "School fees",
  "Business",
  "Emergency",
  "Agriculture",
  "Medical",
  "Development",
  "Other",
]

const emptyForm = {
  member_id: "",
  principal: "",
  interest_rate: "12",
  term_months: "12",
  purpose: "Business",
  notes: "",
}

export default function LoansPage() {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState("all")
  const [search, setSearch] = useState("")
  const [openCreate, setOpenCreate] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const membersQuery = useQuery({
    queryKey: ["members"],
    queryFn: () => api.get("/members?limit=500"),
  })

  const loansQuery = useQuery({
    queryKey: ["loans", statusFilter],
    queryFn: () => {
      const qs = new URLSearchParams({ limit: "200" })
      if (statusFilter !== "all") qs.set("status_filter", statusFilter)
      return api.get(`/loans?${qs.toString()}`)
    },
  })

  const createMutation = useMutation({
    mutationFn: (payload) => api.post("/loans", payload),
    onSuccess: (loan) => {
      toast.success(`Loan ${loan.loan_number} created`)
      queryClient.invalidateQueries({ queryKey: ["loans"] })
      queryClient.invalidateQueries({ queryKey: ["reports"] })
      setOpenCreate(false)
      setForm(emptyForm)
    },
    onError: (err) => toast.error(err.message || "Could not create loan"),
  })

  const actionMutation = useMutation({
    mutationFn: ({ id, action, body }) =>
      api.post(`/loans/${id}/${action}`, body ?? {}),
    onSuccess: (loan, vars) => {
      toast.success(`Loan ${loan.loan_number} ${vars.action === "disburse" ? "disbursed" : `${vars.action}d`}`)
      queryClient.invalidateQueries({ queryKey: ["loans"] })
      queryClient.invalidateQueries({ queryKey: ["reports"] })
    },
    onError: (err) => toast.error(err.message || "Action failed"),
  })

  function handleSubmit(e) {
    e.preventDefault()
    createMutation.mutate({
      member_id: Number(form.member_id),
      principal: form.principal,
      interest_rate: form.interest_rate,
      term_months: Number(form.term_months),
      purpose: form.purpose || null,
      notes: form.notes || null,
    })
  }

  const loans = loansQuery.data || []
  const filtered = loans.filter((loan) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      loan.loan_number.toLowerCase().includes(q) ||
      (loan.member_name || "").toLowerCase().includes(q) ||
      (loan.member_number || "").toLowerCase().includes(q) ||
      (loan.purpose || "").toLowerCase().includes(q)
    )
  })

  const stats = useMemo(() => {
    const all = loansQuery.data || []
    return {
      pending: all.filter((l) => l.status === "pending").length,
      active: all.filter((l) => l.status === "active").length,
      outstanding: all
        .filter((l) => l.status === "active")
        .reduce((s, l) => s + Number(l.outstanding_balance || 0), 0),
      book: all.reduce((s, l) => s + Number(l.principal || 0), 0),
    }
  }, [loansQuery.data])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loans"
        description={loansQuery.isLoading ? "Loading live portfolio…" : `${loans.length} loans from the ledger.`}
        actions={
          <Button onClick={() => setOpenCreate(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            New loan
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Pending applications", value: stats.pending },
          { label: "Active loans", value: stats.active },
          { label: "Outstanding", value: `KES ${formatMoney(stats.outstanding)}` },
          { label: "Principal on book", value: `KES ${formatMoney(stats.book)}` },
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
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search loan number, member, or purpose…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_FILTERS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead className="text-right">Principal</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead>Rate / term</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loansQuery.isLoading && (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                    Loading loans from the database…
                  </TableCell>
                </TableRow>
              )}
              {!loansQuery.isLoading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                    No loans match this filter.
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell className="font-mono text-xs">{loan.loan_number}</TableCell>
                  <TableCell>
                    <Link to={`/dashboard/members/${loan.member_id}`} className="hover:underline">
                      <span className="font-medium">{loan.member_name || `Member #${loan.member_id}`}</span>
                      {loan.member_number && (
                        <span className="mt-0.5 block font-mono text-[11px] text-muted-foreground">
                          {loan.member_number}
                        </span>
                      )}
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm">{loan.purpose || "—"}</TableCell>
                  <TableCell className="text-right font-medium">
                    KES {formatMoney(loan.principal)}
                  </TableCell>
                  <TableCell className="text-right">
                    KES {formatMoney(loan.outstanding_balance)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {Number(loan.interest_rate)}% · {loan.term_months} mo
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${statusColor(loan.status)}`}>
                      {loan.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap items-center gap-1">
                      {loan.status === "pending" && (
                        <>
                          <Button size="sm" variant="ghost" className="h-7 gap-1 px-2" onClick={() => actionMutation.mutate({ id: loan.id, action: "approve" })}>
                            <CheckCircle className="h-3.5 w-3.5 text-success" />
                            Approve
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 gap-1 px-2" onClick={() => actionMutation.mutate({ id: loan.id, action: "reject" })}>
                            <XCircle className="h-3.5 w-3.5 text-destructive" />
                            Reject
                          </Button>
                        </>
                      )}
                      {loan.status === "approved" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 gap-1 px-2"
                          onClick={() =>
                            actionMutation.mutate({
                              id: loan.id,
                              action: "disburse",
                              body: { disbursement_date: todayLocalISO() },
                            })
                          }
                        >
                          <Send className="h-3.5 w-3.5 text-primary" />
                          Disburse
                        </Button>
                      )}
                      <Link to={`/dashboard/loans/${loan.id}`}>
                        <Button size="sm" variant="ghost" className="h-7 px-2">View</Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={openCreate} onOpenChange={setOpenCreate}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create loan</DialogTitle>
            <DialogDescription>
              Application is stored on the ledger. The amortization schedule is generated on disbursement.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Member</Label>
              <Select value={form.member_id} onValueChange={(v) => setForm({ ...form, member_id: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a member" />
                </SelectTrigger>
                <SelectContent>
                  {(membersQuery.data || []).filter((m) => m.status === "active").map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.member_number} — {m.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="l-principal">Principal (KES)</Label>
                <Input
                  id="l-principal"
                  type="number"
                  step="0.01"
                  min="1"
                  value={form.principal}
                  onChange={(e) => setForm({ ...form, principal: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Purpose</Label>
                <Select value={form.purpose} onValueChange={(v) => setForm({ ...form, purpose: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select purpose" />
                  </SelectTrigger>
                  <SelectContent>
                    {PURPOSES.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="l-rate">Interest rate (% / year)</Label>
                <Input
                  id="l-rate"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={form.interest_rate}
                  onChange={(e) => setForm({ ...form, interest_rate: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="l-term">Term (months)</Label>
                <Input
                  id="l-term"
                  type="number"
                  min="1"
                  max="120"
                  value={form.term_months}
                  onChange={(e) => setForm({ ...form, term_months: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="l-notes">Notes</Label>
              <Input
                id="l-notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Collateral, guarantor, or officer remarks"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpenCreate(false)}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || !form.member_id}>
                {createMutation.isPending ? "Creating…" : "Create loan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
