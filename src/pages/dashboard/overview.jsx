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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${toneClass}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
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
        <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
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
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• Add a member from the Members page.</p>
          <p>• Record a savings deposit for them.</p>
          <p>• Create a loan, then approve and disburse it.</p>
          <p>• Log repayments as they come in.</p>
        </CardContent>
      </Card>
    </div>
  )
}
