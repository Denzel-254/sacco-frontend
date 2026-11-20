import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Smartphone, Send, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import { api } from "@/api/client"
import { formatMoney } from "@/lib/loan-helpers"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"

export default function MpesaPage() {
  const queryClient = useQueryClient()
  const [stkForm, setStkForm] = useState({
    phone: "",
    amount: "",
    account_reference: "",
    description: "SACCO repayment",
  })

  const transactionsQuery = useQuery({
    queryKey: ["mpesa-transactions"],
    queryFn: () => api.get("/lipa/transactions?limit=100"),
  })

  const stkMutation = useMutation({
    mutationFn: (payload) => api.post("/lipa/stkpush", payload),
    onSuccess: (data) => {
      toast.success("STK push sent — ask the member to enter their PIN")
      queryClient.invalidateQueries({ queryKey: ["mpesa-transactions"] })
      setStkForm({ phone: "", amount: "", account_reference: "", description: "SACCO repayment" })
    },
    onError: (err) =>
      toast.error(
        err.message || "STK push failed. Check backend credentials and Daraja sandbox."
      ),
  })

  function handleSubmit(e) {
    e.preventDefault()
    stkMutation.mutate({
      phone: stkForm.phone.replace(/\D/g, ""),
      amount: Math.round(Number(stkForm.amount)),
      account_reference: stkForm.account_reference,
      description: stkForm.description,
    })
  }

  const txns = transactionsQuery.data || []

  return (
    <div className="space-y-6">
      <PageHeader
        title="M-PESA"
        description="Trigger STK Push requests and monitor C2B payments reconciled to members."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5 text-primary" />
              Send STK Push
            </CardTitle>
            <CardDescription>
              Prompts the member's phone to enter their M-PESA PIN.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="m-phone">Phone (E.164)</Label>
                <Input
                  id="m-phone"
                  placeholder="254708374149"
                  value={stkForm.phone}
                  onChange={(e) => setStkForm({ ...stkForm, phone: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="m-amount">Amount (KES, whole number)</Label>
                <Input
                  id="m-amount"
                  type="number"
                  min="1"
                  step="1"
                  value={stkForm.amount}
                  onChange={(e) => setStkForm({ ...stkForm, amount: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="m-ref">Account reference</Label>
                <Input
                  id="m-ref"
                  placeholder="MBR000001"
                  value={stkForm.account_reference}
                  onChange={(e) =>
                    setStkForm({ ...stkForm, account_reference: e.target.value })
                  }
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full gap-2"
                disabled={stkMutation.isPending}
              >
                <Smartphone className="h-4 w-4" />
                {stkMutation.isPending ? "Sending…" : "Send STK Push"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How it works</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              <strong className="text-foreground">Paybill:</strong> member opens M-PESA →
              Lipa na M-PESA → Paybill, enters your business number, then account{" "}
              <span className="font-mono text-foreground">MBR000001</span> (no hyphen), then
              amount and PIN. Money is posted to their savings automatically.
            </p>
            <p>
              <strong className="text-foreground">STK Push:</strong> staff sends a prompt from
              this page using the same member number. After PIN, the deposit is recorded.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>M-PESA transactions</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["mpesa-transactions"] })
            }
            className="gap-2"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Receipt</TableHead>
                <TableHead>Member</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactionsQuery.isLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Loading…
                  </TableCell>
                </TableRow>
              )}
              {!transactionsQuery.isLoading && txns.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No M-PESA transactions yet. Test the C2B callback or send an STK push.
                  </TableCell>
                </TableRow>
              )}
              {txns.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-mono text-xs">{t.reference}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {t.mpesa_receipt || "—"}
                  </TableCell>
                  <TableCell>
                    <p className="font-mono text-xs">{t.member_number || `Member #${t.member_id}`}</p>
                    {t.member_name && (
                      <p className="text-[11px] text-muted-foreground">{t.member_name}</p>
                    )}
                  </TableCell>
                  <TableCell className="text-right">KES {formatMoney(t.amount)}</TableCell>
                  <TableCell>
                    <Badge variant={t.status === "completed" ? "default" : "secondary"}>
                      {t.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(t.occurred_at).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
