import { useQuery } from "@tanstack/react-query"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts"
import { api } from "@/api/client"
import { formatMoney } from "@/lib/loan-helpers"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function ReportsPage() {
  const summaryQuery = useQuery({
    queryKey: ["reports", "summary"],
    queryFn: () => api.get("/reports/summary"),
  })
  const incomeQuery = useQuery({
    queryKey: ["reports", "income"],
    queryFn: () => api.get("/reports/income"),
  })
  const cashflowQuery = useQuery({
    queryKey: ["reports", "cashflow"],
    queryFn: () => api.get("/reports/cashflow?days=30"),
  })

  const summary = summaryQuery.data
  const income = incomeQuery.data
  const cashflow = (cashflowQuery.data || []).map((d) => ({
    date: d.date.slice(5), // MM-DD
    inflow: Number(d.inflow),
    outflow: Number(d.outflow),
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Reports</h1>
        <p className="text-sm text-muted-foreground">
          Health snapshot, income, and 30-day cash flow.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active members</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.total_members ?? "—"}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total savings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              KES {summary ? formatMoney(summary.total_savings) : "—"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active loans</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.active_loans ?? "—"}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Portfolio outstanding</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              KES {summary ? formatMoney(summary.portfolio_outstanding) : "—"}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cash flow (last 30 days)</CardTitle>
          <CardDescription>Daily inflow vs outflow</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            {cashflow.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashflow}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" className="text-xs" minTickGap={24} />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 14,
                      boxShadow: "var(--clay-shadow-sm)",
                      color: "var(--popover-foreground)",
                    }}
                    formatter={(v) => `KES ${formatMoney(v)}`}
                  />
                  <Bar dataKey="inflow" fill="var(--primary)" radius={[6, 6, 2, 2]} />
                  <Bar
                    dataKey="outflow"
                    fill="var(--destructive)"
                    radius={[6, 6, 2, 2]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No cash flow data for this period.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Income statement</CardTitle>
          <CardDescription>All-time totals</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Interest earned on loans</span>
            <span className="font-semibold">
              KES {income ? formatMoney(income.interest_earned) : "—"}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Deposits received</span>
            <span className="font-semibold">
              KES {income ? formatMoney(income.deposits_received) : "—"}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Repayments received</span>
            <span className="font-semibold">
              KES {income ? formatMoney(income.repayments_received) : "—"}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
