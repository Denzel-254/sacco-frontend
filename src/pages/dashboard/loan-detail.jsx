import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Send, CheckCircle, XCircle, DollarSign } from "lucide-react"
import { toast } from "sonner"
import { api } from "@/api/client"
import { formatMoney, statusColor } from "@/lib/loan-helpers"
import { todayLocalISO } from "@/lib/dates"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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

function Row({ label, value }) {
  return (
    <div className="flex justify-between py-2 text-sm border-b last:border-0">
      <div className="text-muted-foreground">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  )
}

function scheduleStatusClass(status) {
  switch (status) {
    case "paid":
      return "bg-success/15 text-success"
    case "partial":
      return "bg-amber-500/15 text-amber-600 dark:text-amber-400"
    case "overdue":
      return "bg-destructive/15 text-destructive"
    default:
      return "bg-muted text-muted-foreground"
  }
}

export default function LoanDetail() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const [openRepay, setOpenRepay] = useState(false)
  const [repayAmount, setRepayAmount] = useState("")

  const loanQuery = useQuery({
    queryKey: ["loan", id],
    queryFn: () => api.get(`/loans/${id}`),
  })

  const scheduleQuery = useQuery({
    queryKey: ["loan", id, "schedule"],
    queryFn: () => api.get(`/loans/${id}/schedule`),
  })

  const actionMutation = useMutation({
    mutationFn: ({ action, body }) => api.post(`/loans/${id}/${action}`, body ?? {}),
    onSuccess: (_, vars) => {
      toast.success(`Loan ${vars.action}ed`)
      queryClient.invalidateQueries({ queryKey: ["loan", id] })
      queryClient.invalidateQueries({ queryKey: ["loan", id, "schedule"] })
      queryClient.invalidateQueries({ queryKey: ["loans"] })
      setOpenRepay(false)
      setRepayAmount("")
    },
    onError: (err) => toast.error(err.message || "Action failed"),
  })

  if (loanQuery.isLoading) return <div className="text-muted-foreground">Loading…</div>
  if (loanQuery.error) return <div className="text-destructive">Loan not found.</div>

  const loan = loanQuery.data
  const schedule = scheduleQuery.data || []

  return (
    <div className="space-y-6">
      <Link to="/dashboard/loans">
        <Button variant="ghost" size="sm" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to loans
        </Button>
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="page-title font-mono">
              {loan.loan_number}
            </h1>
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${statusColor(loan.status)}`}
            >
              {loan.status}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            <Link to={`/dashboard/members/${loan.member_id}`} className="hover:underline">
              {loan.member_name || "View member"}
              {loan.member_number ? ` · ${loan.member_number}` : ""}
            </Link>
            {loan.purpose ? ` · ${loan.purpose}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {loan.status === "pending" && (
            <>
              <Button
                variant="outline"
                onClick={() => actionMutation.mutate({ action: "reject" })}
                className="gap-2"
              >
                <XCircle className="h-4 w-4" />
                Reject
              </Button>
              <Button
                onClick={() => actionMutation.mutate({ action: "approve" })}
                className="gap-2"
              >
                <CheckCircle className="h-4 w-4" />
                Approve
              </Button>
            </>
          )}
          {loan.status === "approved" && (
            <Button
              onClick={() =>
                actionMutation.mutate({
                  action: "disburse",
                  body: { disbursement_date: todayLocalISO() },
                })
              }
              className="gap-2"
            >
              <Send className="h-4 w-4" />
              Disburse
            </Button>
          )}
          {loan.status === "active" && (
            <Button onClick={() => setOpenRepay(true)} className="gap-2">
              <DollarSign className="h-4 w-4" />
              Record repayment
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Loan terms</CardTitle>
          </CardHeader>
          <CardContent>
            <Row label="Principal" value={`KES ${formatMoney(loan.principal)}`} />
            <Row label="Interest rate" value={`${loan.interest_rate}% p.a.`} />
            <Row label="Term" value={`${loan.term_months} months`} />
            <Row label="Purpose" value={loan.purpose || "—"} />
            <Row label="Total repayable" value={`KES ${formatMoney(loan.total_repayable)}`} />
            {loan.notes ? <Row label="Notes" value={loan.notes} /> : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              KES {formatMoney(loan.outstanding_balance)}
            </div>
            <p className="text-sm text-muted-foreground mt-1">Outstanding balance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <Row
              label="Disbursed"
              value={loan.disbursed_at ? new Date(loan.disbursed_at).toLocaleDateString() : "—"}
            />
            <Row
              label="Maturity"
              value={loan.maturity_date ? new Date(loan.maturity_date).toLocaleDateString() : "—"}
            />
            <Row label="Created" value={new Date(loan.created_at).toLocaleDateString()} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Repayment schedule</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Due date</TableHead>
                <TableHead className="text-right">Amount due</TableHead>
                <TableHead className="text-right">Paid</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schedule.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                    Schedule is generated on disbursement.
                  </TableCell>
                </TableRow>
              )}
              {schedule.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-xs">{s.installment_number}</TableCell>
                  <TableCell>{new Date(s.due_date).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    KES {formatMoney(s.amount_due)}
                  </TableCell>
                  <TableCell className="text-right">
                    KES {formatMoney(s.amount_paid)}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${scheduleStatusClass(s.status)}`}
                    >
                      {s.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={openRepay} onOpenChange={setOpenRepay}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record repayment</DialogTitle>
            <DialogDescription>
              The payment will be applied oldest-first to the schedule.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="r-amount">Amount (KES)</Label>
              <Input
                id="r-amount"
                type="number"
                step="0.01"
                min="0.01"
                value={repayAmount}
                onChange={(e) => setRepayAmount(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenRepay(false)}>
                Cancel
              </Button>
              <Button
                onClick={() =>
                  actionMutation.mutate({
                    action: "repay",
                    body: { amount: repayAmount, payment_method: "cash" },
                  })
                }
                disabled={!repayAmount || actionMutation.isPending}
              >
                {actionMutation.isPending ? "Recording…" : "Record"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
