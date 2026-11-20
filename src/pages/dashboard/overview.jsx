import { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  Download,
  LayoutGrid,
  MousePointerClick,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react"
import { api } from "@/api/client"
import { formatCompactKes, formatMoney, statusColor } from "@/lib/loan-helpers"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { PageHeader } from "@/components/layout/page-header"

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const WIDGET_STORAGE_KEY = "sako_dashboard_widgets"

const WIDGETS = [
  { id: "kpis", title: "Performance KPIs", description: "Members, savings, loans, and repayments at a glance.", tag: "Summary" },
  { id: "portfolio", title: "Portfolio overview", description: "Cash in vs cash out across the last 30 days.", tag: "Finance" },
  { id: "activity", title: "Loan activity", description: "Which weekdays see the most loan activity.", tag: "Operations" },
  { id: "members", title: "Member mix", description: "Active, new, and suspended members.", tag: "Audience" },
  { id: "loans", title: "Recent loans", description: "Latest applications with status and outstanding balances.", tag: "Operations" },
  { id: "collection", title: "Collection rate", description: "Closed loans versus the full loan book.", tag: "Strategy" },
  { id: "assistant", title: "Quick actions", description: "Jump into the most common SACCO workflows.", tag: "Assistant" },
  { id: "calendar", title: "Installment calendar", description: "Live due dates from loan schedules this month.", tag: "Operations" },
]

function loadWidgets() {
  try {
    const raw = localStorage.getItem(WIDGET_STORAGE_KEY)
    if (!raw) return Object.fromEntries(WIDGETS.map((w) => [w.id, true]))
    return { ...Object.fromEntries(WIDGETS.map((w) => [w.id, true])), ...JSON.parse(raw) }
  } catch {
    return Object.fromEntries(WIDGETS.map((w) => [w.id, true]))
  }
}

function daysAgo(days) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d
}

function parseDate(value) {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

function inRange(date, start, end) {
  return date && date >= start && date < end
}

function percentChange(current, previous) {
  if (!previous) return 0
  return ((current - previous) / previous) * 100
}

function formatDelta(value) {
  const n = Number(value || 0)
  const sign = n > 0 ? "+" : ""
  return `${sign}${n.toFixed(1)}%`
}

function chartTooltipStyle() {
  return {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 14,
    boxShadow: "var(--clay-shadow-sm)",
    color: "var(--popover-foreground)",
  }
}

function KpiCard({ title, value, hint, delta, icon: Icon }) {
  const up = delta >= 0
  return (
    <Card className="gap-3 py-5">
      <CardHeader className="flex flex-row items-start justify-between gap-3 pb-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/8 text-primary">
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-[1.65rem] font-bold tracking-tight">{value}</div>
        <div className="mt-2 flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              up ? "kpi-delta-up" : "kpi-delta-down"
            }`}
          >
            {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {formatDelta(delta)}
          </span>
          <span className="text-xs text-muted-foreground">{hint}</span>
        </div>
      </CardContent>
    </Card>
  )
}

function MonthCalendar({ year, month, today, events }) {
  const first = new Date(year, month - 1, 1)
  const startPad = first.getDay()
  const daysInMonth = new Date(year, month, 0).getDate()
  const byDate = {}
  events.forEach((ev) => {
    const key = String(ev.date)
    byDate[key] = (byDate[key] || 0) + 1
  })
  const cells = [
    ...Array.from({ length: startPad }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  return (
    <div>
      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
        {WEEKDAYS.map((d) => <div key={d}>{d.slice(0, 2)}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (!day) return <div key={`p-${i}`} />
          const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
          const count = byDate[iso] || 0
          const isToday = today === iso
          return (
            <div
              key={iso}
              title={count ? `${count} installment(s) due` : undefined}
              className={`flex aspect-square flex-col items-center justify-center rounded-lg text-xs ${
                isToday ? "bg-primary text-primary-foreground" : count ? "bg-primary/10 text-primary" : "text-muted-foreground"
              }`}
            >
              {day}
              {count > 0 && !isToday && <span className="h-1 w-1 rounded-full bg-primary" />}
            </div>
          )
        })}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {events.length} installment{events.length === 1 ? "" : "s"} due this month from the loan schedule.
      </p>
    </div>
  )
}

function CollectionGauge({ rate }) {
  const pct = Math.max(0, Math.min(100, rate))
  const r = 68
  const c = 2 * Math.PI * r
  const half = c / 2
  const offset = half - (pct / 100) * half

  return (
    <div className="relative mx-auto w-full max-w-[240px]">
      <svg viewBox="0 0 180 110" className="w-full">
        <path
          d="M22 100 A 68 68 0 0 1 158 100"
          fill="none"
          stroke="color-mix(in oklch, var(--muted-foreground) 16%, transparent)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M22 100 A 68 68 0 0 1 158 100"
          fill="none"
          stroke="url(#gauge)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${half} ${c}`}
          strokeDashoffset={offset}
        />
        <defs>
          <linearGradient id="gauge" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--chart-2)" />
            <stop offset="100%" stopColor="var(--primary)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-x-0 top-[42%] text-center">
        <div className="text-3xl font-bold tracking-tight">{Math.round(pct)}%</div>
        <div className="text-xs text-muted-foreground">collection rate</div>
      </div>
    </div>
  )
}

export default function Overview() {
  const navigate = useNavigate()
  const [widgetOpen, setWidgetOpen] = useState(false)
  const [enabled, setEnabled] = useState(loadWidgets)
  const [days, setDays] = useState(30)
  const todayDate = new Date()
  const calMonth = todayDate.getMonth() + 1
  const calYear = todayDate.getFullYear()

  const summaryQuery = useQuery({
    queryKey: ["reports", "summary"],
    queryFn: () => api.get("/reports/summary"),
    refetchInterval: 60_000,
  })
  const incomeQuery = useQuery({
    queryKey: ["reports", "income", days],
    queryFn: () => {
      const end = new Date()
      const start = daysAgo(days)
      const qs = new URLSearchParams({
        start: start.toISOString().slice(0, 10),
        end: end.toISOString().slice(0, 10),
      })
      return api.get(`/reports/income?${qs.toString()}`)
    },
    refetchInterval: 60_000,
  })
  const cashflowQuery = useQuery({
    queryKey: ["reports", "cashflow", days],
    queryFn: () => api.get(`/reports/cashflow?days=${days}`),
    refetchInterval: 60_000,
  })
  const calendarQuery = useQuery({
    queryKey: ["reports", "calendar", calYear, calMonth],
    queryFn: () => api.get(`/reports/calendar?year=${calYear}&month=${calMonth}`),
    refetchInterval: 60_000,
  })
  const membersQuery = useQuery({
    queryKey: ["members"],
    queryFn: () => api.get("/members?limit=200"),
  })
  const loansQuery = useQuery({
    queryKey: ["loans", "overview"],
    queryFn: () => api.get("/loans?limit=200"),
  })

  const summary = summaryQuery.data
  const income = incomeQuery.data
  const members = membersQuery.data || []
  const loans = loansQuery.data || []

  const rangeLabel = `${daysAgo(days).toLocaleDateString("en-KE", {
    month: "short",
    day: "numeric",
  })} – ${new Date().toLocaleDateString("en-KE", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`

  const stats = useMemo(() => {
    const now = new Date()
    const last30Start = daysAgo(30)
    const prev30Start = daysAgo(60)
    const last30Members = members.filter((m) =>
      inRange(parseDate(m.date_joined), last30Start, now)
    ).length
    const prev30Members = members.filter((m) =>
      inRange(parseDate(m.date_joined), prev30Start, last30Start)
    ).length

    const last30Loans = loans.filter((l) =>
      inRange(parseDate(l.created_at || l.application_date || l.disbursement_date), last30Start, now)
    )
    const prev30Loans = loans.filter((l) =>
      inRange(parseDate(l.created_at || l.application_date || l.disbursement_date), prev30Start, last30Start)
    )

    const cashflow = cashflowQuery.data || []
    const midpoint = Math.floor(cashflow.length / 2)
    const recentIn = cashflow.slice(midpoint).reduce((s, d) => s + Number(d.inflow || 0), 0)
    const olderIn = cashflow.slice(0, midpoint).reduce((s, d) => s + Number(d.inflow || 0), 0)
    const recentOut = cashflow.slice(midpoint).reduce((s, d) => s + Number(d.outflow || 0), 0)
    const olderOut = cashflow.slice(0, midpoint).reduce((s, d) => s + Number(d.outflow || 0), 0)

    const active = members.filter((m) => m.status === "active").length
    const suspended = members.filter((m) => m.status === "suspended").length
    const closedLoans = loans.filter((l) => l.status === "closed").length
    const collectionRate = loans.length ? (closedLoans / loans.length) * 100 : 0

    const byDay = WEEKDAYS.map((day) => ({ day, count: 0 }))
    loans.forEach((loan) => {
      const date = parseDate(loan.created_at || loan.application_date || loan.disbursement_date)
      if (!date) return
      byDay[date.getDay()].count += 1
    })

    const chart = (cashflowQuery.data || []).map((d) => ({
      date: String(d.date || "").slice(5),
      inflow: Number(d.inflow || 0),
      outflow: Number(d.outflow || 0),
      net: Number(d.inflow || 0) - Number(d.outflow || 0),
    }))

    return {
      last30Members,
      membersDelta: percentChange(last30Members, prev30Members),
      last30Loans: last30Loans.length,
      loansDelta: percentChange(last30Loans.length, prev30Loans.length),
      inflowDelta: percentChange(recentIn, olderIn),
      outflowDelta: percentChange(recentOut, olderOut),
      active,
      suspended,
      newMembers: last30Members,
      collectionRate,
      byDay,
      chart,
      recentLoans: [...loans]
        .sort((a, b) => {
          const da = parseDate(a.created_at || a.application_date) || 0
          const db = parseDate(b.created_at || b.application_date) || 0
          return db - da
        })
        .slice(0, 6),
    }
  }, [members, loans, cashflowQuery.data])

  function toggleWidget(id) {
    setEnabled((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      localStorage.setItem(WIDGET_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  function exportSnapshot() {
    const rows = [
      ["Metric", "Value"],
      ["Members", summary?.total_members ?? members.length],
      ["Total savings", summary?.total_savings ?? ""],
      ["Active loans", summary?.active_loans ?? ""],
      ["Portfolio outstanding", summary?.portfolio_outstanding ?? ""],
      ["Interest earned", income?.interest_earned ?? ""],
      ["Repayments received", income?.repayments_received ?? ""],
    ]
    const csv = rows.map((r) => r.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "sako-dashboard-snapshot.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  const peakDay = stats.byDay.reduce((best, d) => (d.count > best.count ? d : best), stats.byDay[0])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="A live view of members, savings, loans, and cash movement."
        actions={
          <>
            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              {rangeLabel}
              <select
                className="rounded-full bg-muted px-2 py-0.5 text-xs outline-none"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
              >
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
            </div>
            <Button variant="outline" onClick={() => setWidgetOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add widget
            </Button>
            <Button variant="outline" onClick={exportSnapshot} className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </>
        }
      />

      {enabled.kpis !== false && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Members"
            value={summaryQuery.isLoading ? "…" : summary?.total_members ?? members.length}
            hint="vs prior 30 days"
            delta={stats.membersDelta}
            icon={Users}
          />
          <KpiCard
            title="Total savings"
            value={
              summaryQuery.isLoading ? "…" : formatCompactKes(summary?.total_savings ?? 0)
            }
            hint="deposits on book"
            delta={stats.inflowDelta}
            icon={Wallet}
          />
          <KpiCard
            title="Active loans"
            value={summaryQuery.isLoading ? "…" : summary?.active_loans ?? 0}
            hint="currently outstanding"
            delta={stats.loansDelta}
            icon={TrendingUp}
          />
          <KpiCard
            title="Repayments"
            value={
              incomeQuery.isLoading
                ? "…"
                : formatCompactKes(income?.repayments_received ?? 0)
            }
            hint="collected to date"
            delta={stats.outflowDelta * -1}
            icon={MousePointerClick}
          />
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        {enabled.portfolio !== false && (
          <Card className="min-h-[360px]">
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div>
                <CardTitle>Portfolio cash flow</CardTitle>
                <CardDescription>Inflow versus outflow over the last 30 days.</CardDescription>
              </div>
              <div>
                <div className="text-2xl font-bold tracking-tight">
                  {formatCompactKes(summary?.portfolio_outstanding ?? 0)}
                </div>
                <p className="text-xs text-muted-foreground">outstanding book</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                {stats.chart.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.chart}>
                      <defs>
                        <linearGradient id="inflowFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                      <XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={22} className="text-xs" />
                      <YAxis tickLine={false} axisLine={false} width={48} className="text-xs" />
                      <Tooltip
                        contentStyle={chartTooltipStyle()}
                        formatter={(v, name) => [`KES ${formatMoney(v)}`, name]}
                      />
                      <Area
                        type="monotone"
                        dataKey="inflow"
                        stroke="var(--primary)"
                        fill="url(#inflowFill)"
                        strokeWidth={2.4}
                      />
                      <Area
                        type="monotone"
                        dataKey="outflow"
                        stroke="var(--chart-5)"
                        fill="transparent"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    Cash flow will appear once deposits and repayments start coming in.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {enabled.activity !== false && (
          <Card>
            <CardHeader>
              <CardTitle>Most active days</CardTitle>
              <CardDescription>
                Peak day: <span className="font-medium text-foreground">{peakDay?.day}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.byDay}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
                    <Tooltip contentStyle={chartTooltipStyle()} />
                    <Bar dataKey="count" radius={[8, 8, 4, 4]} fill="var(--primary)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {enabled.members !== false && (
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: "Active members", value: stats.active, color: "bg-blue-500", hint: "In good standing" },
            { label: "New this month", value: stats.newMembers, color: "bg-emerald-500", hint: "Joined in 30 days" },
            { label: "Suspended", value: stats.suspended, color: "bg-orange-500", hint: "Need follow-up" },
          ].map((item) => (
            <Card key={item.label} className="overflow-hidden py-4">
              <CardContent className="flex items-center gap-4">
                <span className={`h-12 w-1.5 rounded-full ${item.color}`} />
                <div>
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="text-2xl font-bold tracking-tight">{item.value}</p>
                  <p className="text-xs text-muted-foreground">{item.hint}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        {enabled.loans !== false && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent loans</CardTitle>
                <CardDescription>Latest applications across the book.</CardDescription>
              </div>
              <Link to="/dashboard/loans" className="text-sm font-medium text-primary hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent className="px-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-y border-border text-left text-[11px] tracking-wider text-muted-foreground uppercase">
                      <th className="px-6 py-3 font-semibold">Loan</th>
                      <th className="px-3 py-3 font-semibold">Member</th>
                      <th className="px-3 py-3 text-right font-semibold">Principal</th>
                      <th className="px-3 py-3 text-right font-semibold">Outstanding</th>
                      <th className="px-6 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loansQuery.isLoading && (
                      <tr>
                        <td colSpan={5} className="px-6 py-10 text-center text-muted-foreground">
                          Loading loans…
                        </td>
                      </tr>
                    )}
                    {!loansQuery.isLoading && stats.recentLoans.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-10 text-center text-muted-foreground">
                          No loans yet. Create the first from the Loans page.
                        </td>
                      </tr>
                    )}
                    {stats.recentLoans.map((loan) => (
                      <tr key={loan.id} className="border-b border-border/70 last:border-0">
                        <td className="px-6 py-3.5 font-mono text-xs">{loan.loan_number}</td>
                        <td className="px-3 py-3.5 font-medium">
                          {loan.member_name || loan.member?.full_name || "—"}
                        </td>
                        <td className="px-3 py-3.5 text-right">
                          {formatCompactKes(loan.principal)}
                        </td>
                        <td className="px-3 py-3.5 text-right text-primary">
                          {formatCompactKes(loan.outstanding_balance ?? loan.outstanding ?? 0)}
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize ${statusColor(
                              loan.status
                            )}`}
                          >
                            {loan.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4">
          {enabled.collection !== false && (
            <Card>
              <CardHeader>
                <CardTitle>Repeat collection rate</CardTitle>
                <CardDescription>
                  Closed loans as a share of the full book.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CollectionGauge rate={stats.collectionRate} />
                <p className="mt-2 text-center text-xs text-muted-foreground">
                  {Math.round(stats.collectionRate)}% of loans have been fully repaid.
                </p>
              </CardContent>
            </Card>
          )}

          {enabled.calendar !== false && (
            <Card>
              <CardHeader>
                <CardTitle>This month</CardTitle>
                <CardDescription>
                  {todayDate.toLocaleDateString("en-KE", { month: "long", year: "numeric" })} · live schedule dues
                </CardDescription>
              </CardHeader>
              <CardContent>
                <MonthCalendar
                  year={calYear}
                  month={calMonth}
                  today={calendarQuery.data?.today}
                  events={calendarQuery.data?.events || []}
                />
              </CardContent>
            </Card>
          )}

          {enabled.assistant !== false && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Quick actions
                </CardTitle>
                <CardDescription>Jump into the work that keeps the SACCO moving.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                {[
                  { label: "Register a member", to: "/dashboard/members" },
                  { label: "Record a savings deposit", to: "/dashboard/savings" },
                  { label: "Create or disburse a loan", to: "/dashboard/loans" },
                  { label: "Review reports", to: "/dashboard/reports" },
                ].map((action) => (
                  <button
                    key={action.to}
                    type="button"
                    onClick={() => navigate(action.to)}
                    className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted"
                  >
                    {action.label}
                    <Plus className="h-4 w-4 text-muted-foreground" />
                  </button>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Dialog open={widgetOpen} onOpenChange={setWidgetOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Add widget</DialogTitle>
            <DialogDescription>
              Choose which dashboard sections stay on this screen.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {WIDGETS.map((widget) => (
              <div
                key={widget.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/8 text-primary">
                    <LayoutGrid className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{widget.title}</p>
                    <p className="text-xs text-muted-foreground">{widget.description}</p>
                    <p className="mt-1 text-[11px] font-medium text-primary">{widget.tag}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={enabled[widget.id] !== false ? "outline" : "default"}
                  onClick={() => toggleWidget(widget.id)}
                >
                  {enabled[widget.id] !== false ? "Hide" : "Select"}
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
