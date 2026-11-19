import { Link } from "react-router-dom"
import { ArrowRight, ShieldCheck, Smartphone, TrendingUp, Users, Wallet, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SiteHeader } from "@/components/layout/site-header"
import GradientWaves from "@/components/GradientWaves"

const features = [
  {
    icon: Users,
    title: "Member Management",
    description: "Onboard members with unique IDs, track their full history, and manage status transitions.",
  },
  {
    icon: Wallet,
    title: "Savings Ledger",
    description: "Real-time deposit and withdrawal tracking with row-level locking to prevent overdrafts.",
  },
  {
    icon: TrendingUp,
    title: "Loan Lifecycle",
    description: "From application to amortization schedule to disbursement — every loan state is tracked.",
  },
  {
    icon: Zap,
    title: "Repayments & Schedules",
    description: "Automatic oldest-first allocation, partial payments, overpayments, and early payoff.",
  },
  {
    icon: Smartphone,
    title: "M-PESA Integration",
    description: "Accept Paybill payments via C2B and trigger STK Push requests, all reconciled to the ledger.",
  },
  {
    icon: ShieldCheck,
    title: "Bank-grade Security",
    description: "JWT auth, audit log on every transaction, row-level locks, and idempotency on every money movement.",
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-24">
        <div className="absolute inset-0 -z-10 opacity-40 dark:opacity-60">
          <GradientWaves
            horizonColor="#1d4ed8"
            waveColor="#3b82f6"
            amplitude={0.6}
            height={0.5}
          />
        </div>
        <div className="container mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-4 py-1.5 text-sm text-muted-foreground backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
              Built for Kenyan SACCOs
            </div>
            <h1 className="text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl">
              Modern banking for your{" "}
              <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
                SACCO
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
              Manage members, savings, loans, and repayments in one place — with M-PESA
              reconciliation and a full audit trail on every shilling.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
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
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t bg-muted/30 py-24">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything your SACCO needs
            </h2>
            <p className="mt-4 text-muted-foreground">
              A single platform for the operations you run every day — built to scale from 50 members to 50,000.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <Card key={title} className="border-border/60 transition-all hover:border-primary/40 hover:shadow-lg">
                <CardHeader>
                  <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg">{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section id="security" className="border-t py-16">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="grid gap-8 sm:grid-cols-3">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">100%</div>
              <div className="mt-1 text-sm text-muted-foreground">Audit trail coverage</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-success">Real-time</div>
              <div className="mt-1 text-sm text-muted-foreground">M-PESA reconciliation</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">Zero</div>
              <div className="mt-1 text-sm text-muted-foreground">Overdraft incidents (enforced at DB level)</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="border-t bg-primary/5 py-24">
        <div className="container mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to modernize your SACCO?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Set up your account in minutes. No credit card required.
          </p>
          <Link to="/signup">
            <Button size="lg" className="mt-8 gap-2">
              Get started <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="container mx-auto max-w-6xl px-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Sako. Built for SACCOs, by people who understand SACCOs.
        </div>
      </footer>
    </div>
  )
}
