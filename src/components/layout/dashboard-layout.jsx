import { useEffect, useState } from "react"
import { Outlet } from "react-router-dom"
import { AppSidebar } from "./app-sidebar"
import { AppTopbar } from "./app-topbar"

const COLLAPSE_KEY = "sako_sidebar_collapsed"

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === "1"
    } catch {
      return false
    }
  })

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0")
  }, [collapsed])

  return (
    <div className="h-svh overflow-hidden bg-background">
      <AppSidebar
        open={mobileOpen}
        collapsed={collapsed}
        onClose={() => setMobileOpen(false)}
        onToggleCollapse={() => setCollapsed((v) => !v)}
      />
      <div
        className={`flex h-svh flex-col transition-[padding] duration-300 ease-out ${
          collapsed ? "md:pl-[4.75rem]" : "md:pl-64"
        }`}
      >
        <AppTopbar
          onMenuClick={() => setMobileOpen(true)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((v) => !v)}
        />
        <main className="clay-canvas min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7">
          <div className="mx-auto w-full max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
