import { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Printer } from "lucide-react"
import { api } from "@/api/client"
import { formatCompactKes, formatMoney } from "@/lib/loan-helpers"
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
import { PageHeader } from "@/components/layout/page-header"

function periodParams(start, end) {
  const qs = new URLSearchParams()
  if (start) qs.set("start", start)
  if (end) qs.set("end", end)
  const s = qs.toString()
  return s ? `?${s}` : ""
}

export default function ReportsPage() {
  const today = new Date().toISOString().slice(0, 10)
  const defaultStart = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10)
  const [start, setStart] = useState(defaultStart)
  const [end, setEnd] = useState(today)

  const days = Math.max(1, Math.ceil((new Date(end) - new Date(start)) / 86400000) || 30)

  const summaryQuery = useQuery({
    queryKey: ["reports", "summary"],
    queryFn: () => api.get("/reports/summary"),
  })
  const incomeQuery = useQuery({
    queryKey: ["reports", "income", start, end],
    queryFn: () => api.get(`/reports/income${periodParams(start, end)}`),
  })
  const cashflowQuery = useQuery({
    queryKey: ["reports", "cashflow", days],
    queryFn: () => api.get(`/reports/cashflow?days=${days}`),
  })

  const summary = summaryQuery.data
  const income = incomeQuery.data
  const cashflow = (cashflowQuery.data || []).map((d) => ({
    date: String(d.date).slice(5),
    inflow: Number(d.inflow),
    outflow: Number(d.outflow),
  }))

  const statementRows = useMemo(() => ([
    { label: "Interest earned on loans", value: income?.interest_earned, tone: "income" },
    { label: "Deposits received", value: income?.deposits_received, tone: "income" },
    { label: "Repayments received", value: income?.repayments_received, tone: "income" },
    { label: "Fees collected", value: income?.fees_collected, tone: "income" },
    { label: "Withdrawals paid", value: income?.withdrawals_paid, tone: "expense" },
    { label: "Loans disbursed", value: income?.disbursements_paid, tone: "expense" },
  ]), [income])

  function printStatement() {
    window.print()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Live ledger snapshot, cash flow, and a printable income statement."
        actions={
          <div className="flex flex-wrap items-end gap-2 print:hidden">
            <div className="space-y-1">
              <Label className="text-xs">From</Label>
              <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="h-9 w-[10.5rem]" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">To</Label>
              <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="h-9 w-[10.5rem]" />
            </div>
            <Button onClick={printStatement} variant="outline" className="gap-2">
              <Printer className="h-4 w-4" />
              Print statement
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 print:hidden">
        {[
          { label: "Active members", value: summary?.total_members ?? "—" },
          { label: "Total savings", value: summary ? formatCompactKes(summary.total_savings) : "—", tone: "text-success" },
          { label: "Active loans", value: summary?.active_loans ?? "—" },
          { label: "Overdue installments", value: summary?.overdue_installments ?? "—" },
        ].map((kpi) => (
          <Card key={kpi.label} className="py-5">
            <CardHeader className="pb-2">
              <CardDescription>{kpi.label}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold tracking-tight ${kpi.tone || ""}`}>{kpi.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Cash flow</CardTitle>
          <CardDescription>Daily inflow vs outflow for the selected window.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            {cashflow.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashflow}>
                  <defs>
                    <linearGradient id="reportIn" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                  <XAxis dataKey="date" className="text-xs" minTickGap={24} tickLine={false} axisLine={false} />
                  <YAxis className="text-xs" tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 14,
                      color: "var(--popover-foreground)",
                    }}
                    formatter={(v) => `KES ${formatMoney(v)}`}
                  />
                  <Area type="monotone" dataKey="inflow" stroke="var(--primary)" fill="url(#reportIn)" strokeWidth={2.4} />
                  <Area type="monotone" dataKey="outflow" stroke="var(--destructive)" fill="transparent" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No cash movements in this period.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card id="income-statement" className="print-statement">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                {income?.sacco_name || "SakoBora SACCO"}
              </p>
              <CardTitle>Income statement</CardTitle>
              <CardDescription>
                {start} to {end}
                {income?.generated_at ? ` · generated ${new Date(income.generated_at).toLocaleString("en-KE")}` : ""}
              </CardDescription>
            </div>
            <Button onClick={printStatement} className="gap-2 print:hidden">
              <Printer className="h-4 w-4" />
              Print
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {statementRows.map((row) => (
            <div key={row.label} className="flex items-center justify-between border-b border-border/70 py-2 text-sm">
              <span className="text-muted-foreground">{row.label}</span>
              <span className={row.tone === "expense" ? "font-semibold text-destructive" : "font-semibold"}>
                {row.tone === "expense" ? "(" : ""}KES {income ? formatMoney(row.value) : "—"}{row.tone === "expense" ? ")" : ""}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between pt-2 text-base">
            <span className="font-semibold">Net cash movement</span>
            <span className="font-bold">
              KES {income ? formatMoney(income.net_cash_movement) : "—"}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
