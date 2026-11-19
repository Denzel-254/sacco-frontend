import { useState } from "react"
import { Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus, CheckCircle, XCircle, Send, Filter } from "lucide-react"
import { toast } from "sonner"
import { api } from "@/api/client"
import { formatMoney, statusColor } from "@/lib/loan-helpers"
import { todayLocalISO } from "@/lib/dates"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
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

const STATUS_FILTERS = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Active", value: "active" },
  { label: "Closed", value: "closed" },
  { label: "Rejected", value: "rejected" },
]

export default function LoansPage() {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState("all")
  const [openCreate, setOpenCreate] = useState(false)
  const [form, setForm] = useState({
    member_id: "",
    principal: "",
    interest_rate: "12",
    term_months: "12",
  })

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
      setOpenCreate(false)
      setForm({ member_id: "", principal: "", interest_rate: "12", term_months: "12" })
    },
    onError: (err) => toast.error(err.message || "Could not create loan"),
  })

  const actionMutation = useMutation({
    mutationFn: ({ id, action, body }) =>
      api.post(`/loans/${id}/${action}`, body ?? {}),
    onSuccess: (loan, vars) => {
      toast.success(`Loan ${loan.loan_number} ${vars.action}ed`)
      queryClient.invalidateQueries({ queryKey: ["loans"] })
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
    })
  }

  const loans = loansQuery.data || []

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Loans</h1>
          <p className="text-sm text-muted-foreground">
            {loansQuery.isLoading ? "Loading…" : `${loans.length} loans`}
          </p>
        </div>
        <Button onClick={() => setOpenCreate(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New loan
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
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
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan #</TableHead>
                <TableHead>Member</TableHead>
                <TableHead className="text-right">Principal</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loansQuery.isLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Loading loans…
                  </TableCell>
                </TableRow>
              )}
              {!loansQuery.isLoading && loans.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No loans match this filter.
                  </TableCell>
                </TableRow>
              )}
              {loans.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell className="font-mono text-xs">{loan.loan_number}</TableCell>
                  <TableCell>
                    <Link
                      to={`/dashboard/members/${loan.member_id}`}
                      className="hover:underline"
                    >
                      Member #{loan.member_id}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    KES {formatMoney(loan.principal)}
                  </TableCell>
                  <TableCell className="text-right">
                    KES {formatMoney(loan.outstanding_balance)}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${statusColor(loan.status)}`}
                    >
                      {loan.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {loan.status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              actionMutation.mutate({ id: loan.id, action: "approve" })
                            }
                            className="gap-1 h-7 px-2"
                          >
                            <CheckCircle className="h-3.5 w-3.5 text-success" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              actionMutation.mutate({ id: loan.id, action: "reject" })
                            }
                            className="gap-1 h-7 px-2"
                          >
                            <XCircle className="h-3.5 w-3.5 text-destructive" />
                            Reject
                          </Button>
                        </>
                      )}
                      {loan.status === "approved" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            actionMutation.mutate({
                              id: loan.id,
                              action: "disburse",
                              body: { disbursement_date: todayLocalISO() },
                            })
                          }
                          className="gap-1 h-7 px-2"
                        >
                          <Send className="h-3.5 w-3.5 text-primary" />
                          Disburse
                        </Button>
                      )}
                      <Link to={`/dashboard/loans/${loan.id}`}>
                        <Button size="sm" variant="ghost" className="h-7 px-2">
                          View
                        </Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create loan dialog */}
      <Dialog open={openCreate} onOpenChange={setOpenCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create loan</DialogTitle>
            <DialogDescription>
              The amortization schedule is generated automatically on disbursement.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Member</Label>
              <Select
                value={form.member_id}
                onValueChange={(v) => setForm({ ...form, member_id: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a member" />
                </SelectTrigger>
                <SelectContent>
                  {(membersQuery.data || []).map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.member_number} — {m.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="l-rate">Interest rate (% per year)</Label>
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
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenCreate(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Creating…" : "Create loan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
