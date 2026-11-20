import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"
import { api } from "@/api/client"
import { formatMoney, statusColor } from "@/lib/loan-helpers"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

function Row({ label, value }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-border/60 py-3 text-sm last:border-0 sm:grid-cols-3 sm:gap-4">
      <div className="text-muted-foreground">{label}</div>
      <div className="font-medium sm:col-span-2">{value ?? "—"}</div>
    </div>
  )
}

function memberBadge(status) {
  if (status === "active") return "default"
  if (status === "suspended") return "destructive"
  return "secondary"
}

export default function MemberDetail() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const [statusAction, setStatusAction] = useState(null)
  const [reason, setReason] = useState("")

  const profileQuery = useQuery({
    queryKey: ["member-profile", id],
    queryFn: () => api.get(`/members/${id}/profile`),
  })

  const statusMutation = useMutation({
    mutationFn: ({ action, reason }) => api.post(`/members/${id}/${action}`, { reason: reason || null }),
    onSuccess: (member, vars) => {
      toast.success(vars.action === "suspend" ? `${member.full_name} is suspended` : `${member.full_name} is active again`)
      queryClient.invalidateQueries({ queryKey: ["member-profile", id] })
      queryClient.invalidateQueries({ queryKey: ["members"] })
      setStatusAction(null)
      setReason("")
    },
    onError: (err) => toast.error(err.message || "Could not update member status"),
  })

  if (profileQuery.isLoading) {
    return <div className="text-muted-foreground">Loading member from the database…</div>
  }
  if (profileQuery.error) {
    return <div className="text-destructive">Member not found.</div>
  }

  const { member, savings, loans, recent_transactions: txns } = profileQuery.data

  return (
    <div className="space-y-6">
      <Link to="/dashboard/members">
        <Button variant="ghost" size="sm" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to members
        </Button>
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="page-title">{member.full_name}</h1>
            <Badge variant={memberBadge(member.status)}>{member.status}</Badge>
          </div>
          <p className="font-mono text-sm text-muted-foreground">{member.member_number}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {member.status === "suspended" ? (
            <Button variant="outline" onClick={() => { setReason(""); setStatusAction("activate") }}>
              Reactivate
            </Button>
          ) : (
            <Button variant="destructive" onClick={() => { setReason(""); setStatusAction("suspend") }}>
              Suspend
            </Button>
          )}
        <div className="grid grid-cols-3 gap-4 text-right">
          <div>
            <p className="text-xs text-muted-foreground">Savings</p>
            <p className="font-semibold text-success">KES {formatMoney(member.savings_balance)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Shares</p>
            <p className="font-semibold">KES {formatMoney(member.shares_balance)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Loan book</p>
            <p className="font-semibold text-primary">KES {formatMoney(member.outstanding_loans)}</p>
          </div>
        </div>
        </div>
      </div>

      {member.status === "suspended" && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="py-4 text-sm">
            This member is suspended. New loans, disbursements, deposits, and withdrawals are blocked. Loan repayments can still be recorded.
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Identity</CardTitle>
            <CardDescription>Live record from the members table.</CardDescription>
          </CardHeader>
          <CardContent>
            <Row label="Phone" value={member.phone} />
            <Row label="Email" value={member.email} />
            <Row label="National ID" value={member.national_id} />
            <Row label="Joined" value={new Date(member.date_joined).toLocaleDateString("en-KE")} />
            <Row label="Active loans" value={member.active_loans} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Savings accounts</CardTitle>
            <CardDescription>Balances from the savings ledger.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {savings.length === 0 && (
              <p className="text-sm text-muted-foreground">No savings account yet — record a deposit to open one.</p>
            )}
            {savings.map((acct) => (
              <div key={acct.id} className="flex items-center justify-between rounded-xl border border-border px-4 py-3">
                <div>
                  <p className="text-sm font-medium capitalize">{acct.account_type}</p>
                  <p className="text-xs text-muted-foreground">Account #{acct.id}</p>
                </div>
                <p className="text-lg font-semibold">KES {formatMoney(acct.balance)}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {member.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent className="whitespace-pre-wrap text-sm text-muted-foreground">{member.notes}</CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Loans</CardTitle>
            <CardDescription>Every application tied to this member.</CardDescription>
          </div>
          <Link to="/dashboard/loans" className="text-sm font-medium text-primary hover:underline">All loans</Link>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead className="text-right">Principal</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loans.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No loans for this member.</TableCell>
                </TableRow>
              )}
              {loans.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell className="font-mono text-xs">{loan.loan_number}</TableCell>
                  <TableCell>{loan.purpose || "—"}</TableCell>
                  <TableCell className="text-right">KES {formatMoney(loan.principal)}</TableCell>
                  <TableCell className="text-right">KES {formatMoney(loan.outstanding_balance)}</TableCell>
                  <TableCell>
                    <span className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${statusColor(loan.status)}`}>{loan.status}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link to={`/dashboard/loans/${loan.id}`}>
                      <Button size="sm" variant="ghost">Open</Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent transactions</CardTitle>
          <CardDescription>Last movements posted to this member.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Method</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {txns.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">No transactions yet.</TableCell>
                </TableRow>
              )}
              {txns.map((txn) => (
                <TableRow key={txn.id}>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(txn.occurred_at).toLocaleString("en-KE")}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{txn.reference}</TableCell>
                  <TableCell className="capitalize">{String(txn.transaction_type).replaceAll("_", " ")}</TableCell>
                  <TableCell className="capitalize">{txn.payment_method}</TableCell>
                  <TableCell className="text-right font-medium">KES {formatMoney(txn.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={Boolean(statusAction)} onOpenChange={(o) => !o && setStatusAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{statusAction === "suspend" ? "Suspend member" : "Reactivate member"}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              statusMutation.mutate({ action: statusAction, reason })
            }}
          >
            <div className="space-y-2">
              <Label>{statusAction === "suspend" ? "Reason" : "Note"}</Label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={statusAction === "suspend" ? "Policy breach, KYC, arrears…" : "Optional"}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setStatusAction(null)}>Cancel</Button>
              <Button
                type="submit"
                variant={statusAction === "suspend" ? "destructive" : "default"}
                disabled={statusMutation.isPending}
              >
                {statusMutation.isPending ? "Saving…" : statusAction === "suspend" ? "Suspend" : "Reactivate"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
