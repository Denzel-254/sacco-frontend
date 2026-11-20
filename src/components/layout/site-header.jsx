import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"

export function SiteHeader({ dark }) {
  return (
    <header
      className={
        dark
          ? "absolute top-0 z-50 w-full border-b border-white/10 bg-[#071428]/70 backdrop-blur-xl"
          : "fixed top-0 z-50 w-full border-b border-border/50 bg-background/85 backdrop-blur-xl"
      }
    >
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className={`flex items-center gap-2.5 ${dark ? "text-white" : ""}`}>
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold ${
              dark ? "bg-white text-[#071428]" : "bg-primary text-primary-foreground"
            }`}
          >
            S
          </div>
          <span className="text-lg font-semibold tracking-tight sm:text-xl">SakoBora</span>
        </Link>

        <nav
          className={`hidden items-center gap-8 text-sm md:flex ${
            dark ? "text-white/70" : "text-muted-foreground"
          }`}
        >
          <a href="/#features" className={dark ? "hover:text-white" : "hover:text-foreground"}>
            Features
          </a>
          <a href="/#process" className={dark ? "hover:text-white" : "hover:text-foreground"}>
            How it works
          </a>
          <Link to="/guide" className={dark ? "hover:text-white" : "hover:text-foreground"}>
            Guide
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant={dark ? "ghost" : "ghost"} size="sm" className={dark ? "text-white hover:bg-white/10 hover:text-white" : ""}>
            <Link to="/login">Sign in</Link>
          </Button>
          <Button asChild size="sm" className={dark ? "bg-white text-[#071428] hover:bg-white/90" : ""}>
            <Link to="/login">Open dashboard</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
