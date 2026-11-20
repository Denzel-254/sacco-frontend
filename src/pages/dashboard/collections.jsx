import { useState } from "react"
import { Link } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { api } from "@/api/client"
import { formatMoney } from "@/lib/loan-helpers"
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
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { PageHeader } from "@/components/layout/page-header"

const SCOPES = [
  { id: "overdue", label: "Overdue" },
  { id: "due_soon", label: "Due in 7 days" },
  { id: "defaulters", label: "Defaulters" },
  { id: "all", label: "All open dues" },
]

export default function CollectionsPage() {
  const queryClient = useQueryClient()
  const [scope, setScope] = useState("overdue")
  const [noteLoan, setNoteLoan] = useState(null)
  const [note, setNote] = useState({ body: "", next_follow_up: "" })

  const duesQuery = useQuery({
    queryKey: ["collections", scope],
    queryFn: () => api.get(`/collections/dues?scope=${scope}`),
  })

  const scanMutation = useMutation({
    mutationFn: () => api.post("/collections/scan", {}),
    onSuccess: (data) => {
      toast.success(`Marked ${data.marked_overdue} overdue, ${data.penalties_applied} penalties, ${data.loans_defaulted} defaulted`)
      queryClient.invalidateQueries({ queryKey: ["collections"] })
      queryClient.invalidateQueries({ queryKey: ["loans"] })
    },
    onError: (err) => toast.error(err.message),
  })

  const remindMutation = useMutation({
    mutationFn: (payload) => api.post("/collections/remind", payload),
    onSuccess: (data) => toast.success(`SMS queued for ${data.sent} member(s)`),
    onError: (err) => toast.error(err.message),
  })

  const noteMutation = useMutation({
    mutationFn: ({ loanId, body }) => api.post(`/collections/${loanId}/notes`, body),
    onSuccess: () => {
      toast.success("Follow-up saved")
      setNoteLoan(null)
      setNote({ body: "", next_follow_up: "" })
      queryClient.invalidateQueries({ queryKey: ["collections"] })
    },
    onError: (err) => toast.error(err.message),
  })

  const defaultMutation = useMutation({
    mutationFn: (loanId) => api.post(`/collections/${loanId}/default`, {}),
    onSuccess: () => {
      toast.success("Loan marked defaulted")
      queryClient.invalidateQueries({ queryKey: ["collections"] })
    },
    onError: (err) => toast.error(err.message),
  })

  const rows = duesQuery.data || []
  const outstanding = rows.reduce((s, r) => s + Number(r.outstanding || 0), 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Collections"
        description="Overdue installments, defaulters, follow-ups, and SMS reminders."
        actions={
          <>
            <Button variant="outline" onClick={() => scanMutation.mutate()} disabled={scanMutation.isPending}>
              {scanMutation.isPending ? "Scanning…" : "Scan overdue"}
            </Button>
            <Button
              variant="outline"
              onClick={() => remindMutation.mutate({ scope: scope === "due_soon" ? "due_soon" : "overdue", dry_run: false })}
              disabled={remindMutation.isPending}
            >
              Send SMS
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap gap-2">
        {SCOPES.map((s) => (
          <Button key={s.id} size="sm" variant={scope === s.id ? "default" : "outline"} onClick={() => setScope(s.id)}>
            {s.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="py-4">
          <CardContent>
            <p className="text-xs text-muted-foreground">Installments in view</p>
            <p className="text-xl font-semibold">{rows.length}</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent>
            <p className="text-xs text-muted-foreground">Amount outstanding</p>
            <p className="text-xl font-semibold text-destructive">KES {formatMoney(outstanding)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Due</TableHead>
                <TableHead>Loan</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Inst.</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead>Days late</TableHead>
                <TableHead>Follow-up</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {duesQuery.isLoading && (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">Loading dues…</TableCell>
                </TableRow>
              )}
              {!duesQuery.isLoading && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">Nothing in this bucket.</TableCell>
                </TableRow>
              )}
              {rows.map((row) => (
                <TableRow key={`${row.loan_id}-${row.installment_number}`}>
                  <TableCell className="text-sm">{row.due_date}</TableCell>
                  <TableCell>
                    <Link to={`/dashboard/loans/${row.loan_id}`} className="font-mono text-xs hover:underline">
                      {row.loan_number}
                    </Link>
                    <p className="text-[11px] capitalize text-muted-foreground">{row.loan_status}</p>
                  </TableCell>
                  <TableCell>
                    <Link to={`/dashboard/members/${row.member_id}`} className="hover:underline">{row.member_name}</Link>
                    <p className="text-[11px] text-muted-foreground">{row.member_phone}</p>
                  </TableCell>
                  <TableCell>{row.installment_number}</TableCell>
                  <TableCell className="text-right">KES {formatMoney(row.outstanding)}</TableCell>
                  <TableCell>{row.days_overdue || "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.next_follow_up || "—"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setNoteLoan(row)}>Note</Button>
                      {row.loan_status === "active" && (
                        <Button size="sm" variant="ghost" onClick={() => defaultMutation.mutate(row.loan_id)}>Default</Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={Boolean(noteLoan)} onOpenChange={(o) => !o && setNoteLoan(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Collection note · {noteLoan?.loan_number}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              noteMutation.mutate({
                loanId: noteLoan.loan_id,
                body: {
                  body: note.body,
                  next_follow_up: note.next_follow_up || null,
                },
              })
            }}
          >
            <div className="space-y-2">
              <Label>Note</Label>
              <Input value={note.body} onChange={(e) => setNote({ ...note, body: e.target.value })} required placeholder="Called member, promised Friday…" />
            </div>
            <div className="space-y-2">
              <Label>Next follow-up</Label>
              <Input type="date" value={note.next_follow_up} onChange={(e) => setNote({ ...note, next_follow_up: e.target.value })} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setNoteLoan(null)}>Cancel</Button>
              <Button type="submit" disabled={noteMutation.isPending}>Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
