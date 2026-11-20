import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Bell, LogOut, Menu, Search, User as UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuth } from "@/hooks/use-auth"

const SEARCH_PAGES = [
  { label: "Dashboard", to: "/dashboard", hint: "Overview & widgets" },
  { label: "Members", to: "/dashboard/members", hint: "Register and search members" },
  { label: "Savings", to: "/dashboard/savings", hint: "Deposits and withdrawals" },
  { label: "Loans", to: "/dashboard/loans", hint: "Applications and disbursement" },
  { label: "Repayments", to: "/dashboard/repayments", hint: "Outstanding balances" },
  { label: "Collections", to: "/dashboard/collections", hint: "Overdue, defaulters, SMS" },
  { label: "Payments", to: "/dashboard/payments", hint: "All ledger movements" },
  { label: "M-PESA", to: "/dashboard/mpesa", hint: "STK push and receipts" },
  { label: "Fees", to: "/dashboard/fees", hint: "Membership, processing, penalties" },
  { label: "Reports", to: "/dashboard/reports", hint: "Income and cash flow" },
  { label: "Settings", to: "/dashboard/settings", hint: "Users and account" },
]

export function AppTopbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const [searchOpen, setSearchOpen] = useState(false)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return SEARCH_PAGES
    return SEARCH_PAGES.filter(
      (page) =>
        page.label.toLowerCase().includes(q) || page.hint.toLowerCase().includes(q)
    )
  }, [query])

  function handleLogout() {
    logout()
    navigate("/login")
  }

  const initials = user?.full_name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "?"

  return (
    <header className="z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="md:hidden"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
            placeholder="Search pages, members, loans…"
            className="h-10 bg-card pl-9"
            onKeyDown={(e) => {
              if (e.key === "Enter" && matches[0]) {
                navigate(matches[0].to)
                setQuery("")
                setSearchOpen(false)
              }
            }}
          />
          {searchOpen && (
            <div className="absolute top-[calc(100%+8px)] left-0 z-40 w-full overflow-hidden rounded-xl border border-border bg-popover py-1 shadow-[var(--clay-shadow)]">
              {matches.length === 0 ? (
                <p className="px-3 py-2 text-sm text-muted-foreground">No matching pages.</p>
              ) : (
                matches.map((page) => (
                  <button
                    key={page.to}
                    type="button"
                    className="flex w-full flex-col px-3 py-2 text-left hover:bg-muted"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      navigate(page.to)
                      setQuery("")
                      setSearchOpen(false)
                    }}
                  >
                    <span className="text-sm font-medium">{page.label}</span>
                    <span className="text-xs text-muted-foreground">{page.hint}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <div className="hidden text-right leading-tight md:block">
          <p className="text-xs font-medium text-foreground">
            {now.toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {now.toLocaleDateString("en-KE", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Notifications">
              <Bell className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="px-2 py-6 text-center text-sm text-muted-foreground">
              You are all caught up.
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2 rounded-xl px-1.5 sm:px-2">
              <Avatar className="pointer-events-none h-9 w-9 ring-2 ring-primary/10">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <span className="hidden max-w-[10rem] truncate text-sm lg:inline">
                {user?.full_name}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>{user?.full_name}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {user?.email}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/dashboard/settings")}>
              <UserIcon className="mr-2 h-4 w-4" />
              Account settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
