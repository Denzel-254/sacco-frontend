import { useQuery } from "@tanstack/react-query"
import { Users, Wallet, TrendingUp, AlertCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { api } from "@/api/client"

function StatCard({ title, value, icon: Icon, hint, tone = "default" }) {
  const toneClass =
    tone === "success"
      ? "bg-success/10 text-success"
      : tone === "destructive"
      ? "bg-destructive/10 text-destructive"
      : "bg-primary/10 text-primary"

  return (
    <Card className="transition-transform duration-200 hover:-translate-y-1">
      <CardHeader className="flex flex-row items-center justify-between gap-3 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`clay-tile flex h-11 w-11 shrink-0 items-center justify-center ${toneClass}`}>
          <Icon className="h-5 w-5" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold tracking-tight">{value}</div>
        {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  )
}

export default function Overview() {
  const membersQuery = useQuery({
    queryKey: ["members", "count"],
    queryFn: () => api.get("/members?limit=1"),
  })

  const loansQuery = useQuery({
    queryKey: ["loans", "count"],
    queryFn: () => api.get("/loans?limit=1"),
  })

  const activeLoansQuery = useQuery({
    queryKey: ["loans", "active"],
    queryFn: () => api.get("/loans?limit=100&status_filter=active"),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Overview</h1>
        <p className="text-sm text-muted-foreground">
          A snapshot of your SACCO's current state.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Members"
          value={membersQuery.isLoading ? "…" : membersQuery.data?.length ?? 0}
          icon={Users}
          hint="Total registered"
        />
        <StatCard
          title="Loans"
          value={loansQuery.isLoading ? "…" : loansQuery.data?.length ?? 0}
          icon={TrendingUp}
          hint="All time"
        />
        <StatCard
          title="Active Loans"
          value={activeLoansQuery.isLoading ? "…" : activeLoansQuery.data?.length ?? 0}
          icon={Wallet}
          tone="success"
          hint="Currently repaying"
        />
        <StatCard
          title="Overdue"
          value="—"
          icon={AlertCircle}
          tone="destructive"
          hint="Coming soon"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Getting started</CardTitle>
          <CardDescription>Where to go from here.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              "Add a member from the Members page.",
              "Record a savings deposit for them.",
              "Create a loan, then approve and disburse it.",
              "Log repayments as they come in.",
            ].map((step, index) => (
              <li
                key={step}
                className="clay-card-soft flex items-start gap-3 px-3.5 py-3 text-sm text-muted-foreground"
              >
                <span className="clay-tile flex size-7 shrink-0 items-center justify-center bg-primary/10 text-xs font-bold text-primary">
                  {index + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
