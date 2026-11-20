import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { api } from "@/api/client"
import { formatMoney } from "@/lib/loan-helpers"
import { Input } from "@/components/ui/input"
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
import { PageHeader } from "@/components/layout/page-header"

const TYPES = [
  { value: "all", label: "All types" },
  { value: "savings_deposit", label: "Deposits" },
  { value: "savings_withdrawal", label: "Withdrawals" },
  { value: "loan_disbursement", label: "Disbursements" },
  { value: "loan_repayment", label: "Repayments" },
  { value: "fee_payment", label: "Fees" },
  { value: "penalty_payment", label: "Penalties" },
]

const METHODS = [
  { value: "all", label: "All methods" },
  { value: "cash", label: "Cash" },
  { value: "mpesa", label: "M-PESA" },
  { value: "bank", label: "Bank" },
  { value: "cheque", label: "Cheque" },
]

export default function PaymentsPage() {
  const [typeFilter, setTypeFilter] = useState("all")
  const [methodFilter, setMethodFilter] = useState("all")
  const [search, setSearch] = useState("")

  const txQuery = useQuery({
    queryKey: ["transactions", typeFilter, methodFilter],
    queryFn: () => {
      const qs = new URLSearchParams({ limit: "400" })
      if (typeFilter !== "all") qs.set("type_filter", typeFilter)
      if (methodFilter !== "all") qs.set("method_filter", methodFilter)
      return api.get(`/transactions?${qs.toString()}`)
    },
  })

  const rows = (txQuery.data || []).filter((t) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      (t.reference || "").toLowerCase().includes(q) ||
      (t.member_name || "").toLowerCase().includes(q) ||
      (t.member_number || "").toLowerCase().includes(q) ||
      (t.mpesa_receipt || "").toLowerCase().includes(q)
    )
  })

  const inflowTypes = new Set(["savings_deposit", "loan_repayment", "fee_payment", "penalty_payment"])
  const totalIn = rows.filter((t) => inflowTypes.has(t.transaction_type)).reduce((s, t) => s + Number(t.amount), 0)
  const totalOut = rows.filter((t) => !inflowTypes.has(t.transaction_type)).reduce((s, t) => s + Number(t.amount), 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Every cash, M-PESA, bank, and cheque movement on the ledger."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="py-4">
          <CardContent>
            <p className="text-xs text-muted-foreground">Movements shown</p>
            <p className="text-xl font-semibold">{rows.length}</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent>
            <p className="text-xs text-muted-foreground">Inflows</p>
            <p className="text-xl font-semibold text-success">KES {formatMoney(totalIn)}</p>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent>
            <p className="text-xs text-muted-foreground">Outflows</p>
            <p className="text-xl font-semibold">KES {formatMoney(totalOut)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 lg:flex-row">
          <Input placeholder="Search reference, member, receipt…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="lg:w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              {TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={methodFilter} onValueChange={setMethodFilter}>
            <SelectTrigger className="lg:w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              {METHODS.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Method</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {txQuery.isLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">Loading ledger…</TableCell>
                </TableRow>
              )}
              {!txQuery.isLoading && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No payments in this filter.</TableCell>
                </TableRow>
              )}
              {rows.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="text-sm text-muted-foreground">{new Date(t.occurred_at).toLocaleString("en-KE")}</TableCell>
                  <TableCell>
                    <p className="font-mono text-xs">{t.reference}</p>
                    {t.mpesa_receipt && <p className="text-[11px] text-muted-foreground">{t.mpesa_receipt}</p>}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{t.member_name}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">{t.member_number}</p>
                  </TableCell>
                  <TableCell className="capitalize">{String(t.transaction_type).replaceAll("_", " ")}</TableCell>
                  <TableCell className="capitalize">{t.payment_method}</TableCell>
                  <TableCell className="text-right font-medium">KES {formatMoney(t.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
