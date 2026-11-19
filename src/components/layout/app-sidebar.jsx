import { NavLink } from "react-router-dom"
import {
  LayoutDashboard,
  Users,
  Wallet,
  TrendingUp,
  Receipt,
  Smartphone,
  BarChart3,
  Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/members", label: "Members", icon: Users },
  { to: "/dashboard/savings", label: "Savings", icon: Wallet },
  { to: "/dashboard/loans", label: "Loans", icon: TrendingUp },
  { to: "/dashboard/repayments", label: "Repayments", icon: Receipt },
  { to: "/dashboard/mpesa", label: "M-PESA", icon: Smartphone },
  { to: "/dashboard/reports", label: "Reports", icon: BarChart3 },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
]

export function AppSidebar() {
  return (
    <aside className="hidden md:flex md:w-64 md:flex-col border-r bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground font-bold">
          S
        </div>
        <span className="text-xl font-semibold tracking-tight">Sako</span>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t p-3 text-xs text-sidebar-foreground/50">
        v0.1.0 · MVP
      </div>
    </aside>
  )
}
