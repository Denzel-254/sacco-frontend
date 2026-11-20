import { NavLink } from "react-router-dom"
import {
  LayoutDashboard,
  Users,
  Wallet,
  TrendingUp,
  Receipt,
  Smartphone,
  BarChart3,
  Landmark,
  BadgePercent,
  PhoneCall,
  Settings,
  HelpCircle,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navSections = [
  {
    label: "Overview",
    items: [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true }],
  },
  {
    label: "Operations",
    items: [
      { to: "/dashboard/members", label: "Members", icon: Users },
      { to: "/dashboard/savings", label: "Savings", icon: Wallet },
      { to: "/dashboard/loans", label: "Loans", icon: TrendingUp },
      { to: "/dashboard/repayments", label: "Repayments", icon: Receipt },
      { to: "/dashboard/collections", label: "Collections", icon: PhoneCall },
    ],
  },
  {
    label: "Finance",
    items: [
      { to: "/dashboard/payments", label: "Payments", icon: Landmark },
      { to: "/dashboard/mpesa", label: "M-PESA", icon: Smartphone },
      { to: "/dashboard/fees", label: "Fees", icon: BadgePercent },
      { to: "/dashboard/reports", label: "Reports", icon: BarChart3 },
    ],
  },
  {
    label: "System",
    items: [{ to: "/dashboard/settings", label: "Settings", icon: Settings }],
  },
]

export function AppSidebar({
  open = false,
  collapsed = false,
  onClose = () => {},
  onToggleCollapse = () => {},
}) {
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
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width,transform] duration-300 ease-out",
          collapsed ? "md:w-[4.75rem]" : "md:w-64",
          "w-[17.5rem] max-w-[86vw] md:max-w-none md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className={cn("flex h-16 shrink-0 items-center gap-3", collapsed ? "px-3" : "px-5")}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-[var(--clay-btn-shadow)]">
            S
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold tracking-tight">
                SakoBora
              </span>
              <span className="block text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                SACCO Suite
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="ml-auto flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground md:flex"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <nav className="clay-scroll flex-1 space-y-5 overflow-y-auto px-3 py-2">
          {navSections.map((section) => (
            <div key={section.label}>
              {!collapsed && (
                <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground/80 uppercase">
                  {section.label}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    title={collapsed ? label : undefined}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center rounded-xl py-2 text-sm font-medium transition-colors",
                        collapsed ? "justify-center px-0" : "gap-3 px-3",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-sidebar-foreground/70 hover:bg-muted hover:text-sidebar-foreground"
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={cn(
                            "h-[18px] w-[18px] shrink-0",
                            isActive ? "text-primary" : "text-muted-foreground"
                          )}
                        />
                        {!collapsed && label}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className={cn("space-y-3 pb-4", collapsed ? "p-2" : "p-3")}>
          <NavLink
            to="/guide"
            title={collapsed ? "Help & support" : undefined}
            onClick={onClose}
            className={cn(
              "flex items-center rounded-xl py-2 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-muted hover:text-sidebar-foreground",
              collapsed ? "justify-center px-0" : "gap-3 px-3"
            )}
          >
            <HelpCircle className="h-[18px] w-[18px] text-muted-foreground" />
            {!collapsed && "Help & support"}
          </NavLink>
          {!collapsed && (
            <div className="rounded-2xl bg-gradient-to-br from-primary to-blue-700 p-4 text-primary-foreground shadow-[var(--clay-btn-shadow)]">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                <Sparkles className="h-4 w-4" />
              </div>
              <p className="text-sm font-semibold">SakoBora insights</p>
              <p className="mt-1 text-xs text-white/80">
                Track members, savings, and loan health in one place.
              </p>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
