import { Link } from "react-router-dom"
import { ShieldCheck, Wallet, Landmark } from "lucide-react"

const points = [
  { icon: Wallet, text: "Savings and loans on one ledger" },
  { icon: Landmark, text: "Paybill deposits reconciled automatically" },
  { icon: ShieldCheck, text: "Every movement is audited" },
]

export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-[#071428] lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.35),transparent_55%)]" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />
        <Link to="/" className="relative z-10 flex items-center gap-3 text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-bold text-[#071428]">
            S
          </span>
          <span className="text-lg font-semibold tracking-tight">SakoBora</span>
        </Link>
        <div className="relative z-10 max-w-md space-y-8 text-white">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-sky-300 uppercase">SACCO operations</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight">
              Run members, savings, and loans with a clear book of record.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              Staff sign in here. Members pay through M-PESA Paybill using their member number.
            </p>
          </div>
          <ul className="space-y-3">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-white/85">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative z-10 text-xs text-white/50">© {new Date().getFullYear()} SakoBora</p>
      </aside>

      <main className="flex flex-col bg-background">
        <div className="flex items-center justify-between px-6 py-5 lg:hidden">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
              S
            </span>
            SakoBora
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="w-full max-w-[420px]">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer}
          </div>
        </div>
      </main>
    </div>
  )
}
