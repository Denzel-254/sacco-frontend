import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

const LAYOUTS = [
  {
    id: "members",
    label: "Members",
    title: "A living register",
    copy: "Onboard members, keep IDs unique, and see savings and loan exposure on every profile.",
  },
  {
    id: "loans",
    label: "Loans",
    title: "From application to close",
    copy: "Approve, disburse, and collect against a generated schedule — every shilling stays on the ledger.",
  },
  {
    id: "savings",
    label: "Savings",
    title: "Deposits that cannot overdraw",
    copy: "Share and deposit accounts update in real time, with row-level locks on every withdrawal.",
  },
  {
    id: "reports",
    label: "Reports",
    title: "Printable books",
    copy: "Income statements and cash flow pull straight from transactions, ready to print for the AGM.",
  },
]

const MODULES = {
  members: ["roof", "body", "door", "garden"],
  loans: ["roof", "body", "chimney", "steps"],
  savings: ["roof", "vault", "door", "garden"],
  reports: ["roof", "body", "window", "flag"],
}

function House({ layout }) {
  const on = new Set(MODULES[layout] || MODULES.members)
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]">
      <div className="absolute inset-[12%] rounded-[2rem] bg-gradient-to-br from-sky-100 to-blue-50 dark:from-blue-950/40 dark:to-slate-900" />
      {on.has("garden") && (
        <div className="absolute right-[14%] bottom-[16%] h-10 w-24 rounded-full bg-emerald-400/80 blur-[1px] transition-all duration-500" />
      )}
      {on.has("steps") && (
        <div className="absolute bottom-[18%] left-1/2 h-8 w-16 -translate-x-1/2 rounded-sm bg-slate-300 transition-all duration-500 dark:bg-slate-600" />
      )}
      {on.has("body") && (
        <div className="absolute bottom-[22%] left-1/2 h-[38%] w-[46%] -translate-x-1/2 rounded-md bg-white shadow-xl transition-all duration-500 dark:bg-slate-800" />
      )}
      {on.has("vault") && (
        <div className="absolute bottom-[22%] left-1/2 h-[38%] w-[46%] -translate-x-1/2 rounded-md bg-slate-800 shadow-xl transition-all duration-500" />
      )}
      {on.has("roof") && (
        <div
          className="absolute top-[18%] left-1/2 h-[28%] w-[58%] -translate-x-1/2 bg-primary transition-all duration-500"
          style={{ clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)" }}
        />
      )}
      {on.has("chimney") && (
        <div className="absolute top-[20%] right-[28%] h-16 w-6 rounded-sm bg-orange-500 transition-all duration-500" />
      )}
      {on.has("door") && (
        <div className="absolute bottom-[24%] left-1/2 h-16 w-10 -translate-x-1/2 rounded-t-md bg-primary/80 transition-all duration-500" />
      )}
      {on.has("window") && (
        <div className="absolute top-[48%] left-[40%] h-10 w-10 rounded-md border-4 border-white bg-sky-200 transition-all duration-500" />
      )}
      {on.has("flag") && (
        <div className="absolute top-[12%] right-[22%] h-20 w-1 bg-slate-700">
          <div className="absolute top-0 left-1 h-6 w-10 bg-emerald-500" />
        </div>
      )}
    </div>
  )
}

export function Hero59() {
  const [layout, setLayout] = useState("members")
  const active = LAYOUTS.find((item) => item.id === layout) || LAYOUTS[0]

  return (
    <section className="relative overflow-hidden pt-24 pb-16 lg:pt-28 lg:pb-24">
      <div className="container mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-4 py-1.5 text-sm text-muted-foreground backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            SakoBora · Built for Kenyan SACCOs
          </div>
          <h1 className="max-w-xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Assemble the SACCO you actually run.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">{active.copy}</p>

          <div className="mt-8 flex flex-wrap gap-2">
            {LAYOUTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLayout(item.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  layout === item.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="mt-5 text-sm font-medium text-foreground">{active.title}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/signup">
              <Button size="lg" className="gap-2">
                Get started free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline">Sign in to dashboard</Button>
            </Link>
          </div>
        </div>

        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-[var(--clay-shadow)]">
          <p className="mb-2 text-center text-xs tracking-[0.2em] text-muted-foreground uppercase">
            Layout · {active.label}
          </p>
          <House layout={layout} />
        </div>
      </div>
    </section>
  )
}

export default Hero59
