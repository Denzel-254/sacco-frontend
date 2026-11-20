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
  X,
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

export function AppSidebar({ open = false, onClose = () => {} }) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[17.5rem] max-w-[86vw] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-2xl transition-transform duration-300 ease-out md:static md:z-auto md:w-64 md:translate-x-0 md:shadow-none",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="clay-tile flex h-10 w-10 shrink-0 items-center justify-center bg-sidebar-primary text-base font-bold text-sidebar-primary-foreground">
            S
          </div>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-lg font-semibold tracking-tight">
              SakoBora
            </span>
            <span className="block text-[10px] font-medium tracking-[0.18em] text-sidebar-foreground/50 uppercase">
              SACCO Suite
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-lg)] text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="clay-scroll flex-1 space-y-1.5 overflow-y-auto p-3">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-[var(--radius-lg)] px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-[var(--clay-btn-shadow)]"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground hover:shadow-[var(--clay-shadow-sm)]"
                )
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="shrink-0 border-t border-sidebar-border px-5 py-4 text-xs text-sidebar-foreground/50">
          v0.1.0 · MVP
        </div>
      </aside>
    </>
  )
}
