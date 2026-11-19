import { Outlet } from "react-router-dom"
import { AppSidebar } from "./app-sidebar"
import { AppTopbar } from "./app-topbar"

export function DashboardLayout() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="flex flex-1 flex-col">
        <AppTopbar />
        <main className="flex-1 p-6 bg-muted/20">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
