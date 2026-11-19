import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus, Minus, Wallet } from "lucide-react"
import { toast } from "sonner"
import { api } from "@/api/client"
import { formatMoney } from "@/lib/loan-helpers"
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

function useSavingsForMembers(members) {
  return useQuery({
    queryKey: ["savings-balances", members?.map((m) => m.id).join(",")],
    enabled: Boolean(members && members.length),
    queryFn: async () => {
      // Fetch each member's deposits balance in parallel
      const results = await Promise.all(
        members.map(async (m) => {
          try {
            const acct = await api.get(`/savings/${m.id}/deposits`)
            return { member_id: m.id, balance: acct.balance, exists: true }
          } catch {
            return { member_id: m.id, balance: "0.00", exists: false }
          }
        })
      )
      return Object.fromEntries(results.map((r) => [r.member_id, r]))
    },
  })
}

export default function SavingsPage() {
  const queryClient = useQueryClient()
  const [openDialog, setOpenDialog] = useState(null) // { type: "deposit"|"withdraw", member }
  const [amount, setAmount] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("cash")

  const membersQuery = useQuery({
    queryKey: ["members"],
    queryFn: () => api.get("/members?limit=500"),
  })

  const balancesQuery = useSavingsForMembers(membersQuery.data)

  const transactionMutation = useMutation({
    mutationFn: ({ type, member_id, amount, payment_method }) =>
      api.post(`/savings/${type}`, { member_id, amount, payment_method }),
    onSuccess: (txn, vars) => {
      toast.success(
        `${vars.type === "deposit" ? "Deposited" : "Withdrew"} KES ${formatMoney(vars.amount)}`
      )
      queryClient.invalidateQueries({ queryKey: ["savings-balances"] })
      queryClient.invalidateQueries({ queryKey: ["transactions"] })
      setOpenDialog(null)
      setAmount("")
    },
    onError: (err) => toast.error(err.message || "Transaction failed"),
  })

  function handleSubmit(e) {
    e.preventDefault()
    if (!openDialog || !amount) return
    transactionMutation.mutate({
      type: openDialog.type,
      member_id: openDialog.member.id,
      amount,
      payment_method: paymentMethod,
    })
  }

  const members = membersQuery.data || []
  const balances = balancesQuery.data || {}

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Savings</h1>
        <p className="text-sm text-muted-foreground">
          Record deposits and withdrawals. Balances update instantly.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Member savings
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member #</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="text-right">Deposits balance</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {membersQuery.isLoading && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    Loading members…
                  </TableCell>
                </TableRow>
              )}
              {!membersQuery.isLoading && members.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    Add members first to record savings.
                  </TableCell>
                </TableRow>
              )}
              {members.map((m) => {
                const bal = balances[m.id]
                return (
                  <TableRow key={m.id}>
                    <TableCell className="font-mono text-xs">{m.member_number}</TableCell>
                    <TableCell className="font-medium">{m.full_name}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {bal ? `KES ${formatMoney(bal.balance)}` : "—"}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setOpenDialog({ type: "deposit", member: m })}
                        className="gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Deposit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setOpenDialog({ type: "withdraw", member: m })}
                        className="gap-1"
                      >
                        <Minus className="h-3.5 w-3.5" />
                        Withdraw
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={Boolean(openDialog)} onOpenChange={(o) => !o && setOpenDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {openDialog?.type === "deposit" ? "Record deposit" : "Record withdrawal"}
            </DialogTitle>
            <DialogDescription>
              {openDialog?.member?.full_name} · {openDialog?.member?.member_number}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="s-amount">Amount (KES)</Label>
              <Input
                id="s-amount"
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label>Payment method</Label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="cash">Cash</option>
                <option value="mpesa">M-PESA</option>
                <option value="bank">Bank</option>
                <option value="cheque">Cheque</option>
              </select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenDialog(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={transactionMutation.isPending}>
                {transactionMutation.isPending ? "Processing…" : "Confirm"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
