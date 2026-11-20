import { useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Clock3,
  Headphones,
  Landmark,
  Play,
  Plus,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"

const IMG = {
  hero: "/landing/hero.jpg",
  collageMain: "/landing/pay.jpg",
  collageTop: "/landing/save.jpg",
  collageMid: "https://images.unsplash.com/photo-1556741533-411cf82e4e2d?auto=format&fit=crop&w=700&q=80",
  collageWide: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80",
  quote: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80",
  faq: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
  news1: "https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=800&q=80",
  news2: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
  news3: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
  desk: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=80",
  teller: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
  credit: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80",
  chair: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80",
  admin: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=600&q=80",
}

const services = [
  { icon: Users, title: "Members", copy: "Register, suspend, and keep a living profile with savings and loans." },
  { icon: Wallet, title: "Savings", copy: "Deposits and withdrawals on a locked ledger — no overdrafts." },
  { icon: TrendingUp, title: "Loans", copy: "Apply, approve, disburse, and collect against a real schedule." },
  { icon: Landmark, title: "Books", copy: "Fees, payments, and a printable income statement for the AGM." },
]

const steps = [
  { n: "01", title: "Onboard", copy: "Create the member. SakoBora issues MBR000012 — the Paybill account." },
  { n: "02", title: "Save", copy: "Take cash at the desk or let M-PESA credit savings automatically." },
  { n: "03", title: "Lend", copy: "Approve and disburse. Processing fees attach to the outstanding." },
  { n: "04", title: "Collect", copy: "Repay, scan overdue, SMS, and print the books." },
]

const faqs = [
  {
    q: "Who can sign in to SakoBora?",
    a: "Staff and administrators only. There is no public member app. Members transact at the office or via Paybill.",
  },
  {
    q: "How do members pay with M-PESA?",
    a: "Lipa na M-PESA → Pay Bill → your business number → account = member number (MBR then six digits, no hyphen) → amount → PIN. Money lands in savings.",
  },
  {
    q: "Does Paybill pay a loan automatically?",
    a: "No. Paybill credits savings. If the money was for a loan, staff records a repayment on the loan page.",
  },
  {
    q: "Can we suspend a member?",
    a: "Yes. Suspended members cannot get new loans, disbursements, deposits, or withdrawals. Incoming Paybill and loan repayments can still post.",
  },
]

const insights = [
  { img: IMG.news1, tag: "Paybill", title: "How members should type their account number", href: "/guide#mpesa" },
  { img: IMG.news2, tag: "Loans", title: "From application to closed schedule", href: "/guide#loans" },
  { img: IMG.news3, tag: "Books", title: "Printing the income statement for the board", href: "/guide#payments" },
]

function LandingHeader() {
  return (
    <div className="absolute top-0 z-50 w-full">
      <div className="hidden border-b border-white/10 bg-[#071428]/80 text-[11px] text-white/70 backdrop-blur-md sm:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-2">
          <p>SakoBora · SACCO operations software</p>
          <p className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-3 w-3" /> Mon – Fri · 08:00 – 17:00
            </span>
            <Link to="/guide" className="hover:text-white">
              User guide
            </Link>
          </p>
        </div>
      </div>
      <header className="border-b border-white/10 bg-white/95 text-slate-900 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#071428] text-sm font-bold text-white">
              S
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Sako<span className="text-teal-600">Bora</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#home" className="hover:text-slate-900">Home</a>
            <a href="#about" className="hover:text-slate-900">About</a>
            <a href="#services" className="hover:text-slate-900">Services</a>
            <a href="#process" className="hover:text-slate-900">Process</a>
            <a href="#team" className="hover:text-slate-900">Team</a>
            <Link to="/guide" className="hover:text-slate-900">Guide</Link>
            <a href="#faq" className="hover:text-slate-900">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild size="sm" className="rounded-full bg-[#071428] px-4 text-white hover:bg-[#0c1f3d]">
              <Link to="/login">Open dashboard</Link>
            </Button>
          </div>
        </div>
      </header>
    </div>
  )
}

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(0)
  const [email, setEmail] = useState("")

  function onNewsletter(e) {
    e.preventDefault()
    toast.message("Email alerts are not connected yet. Use the user guide for now.")
    setEmail("")
  }

  return (
    <div id="home" className="min-h-screen bg-white text-slate-900">
      <LandingHeader />

      <section className="relative min-h-[88vh] overflow-hidden pt-[6.5rem]">
        <img src={IMG.hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071428]/80 via-[#071428]/55 to-[#071428]/25" />
        <div className="relative mx-auto flex min-h-[calc(88vh-6.5rem)] max-w-6xl flex-col justify-center px-6 pb-24 pt-10">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium tracking-wide text-teal-200 uppercase">
            Smart ledgers · Stronger SACCOs
          </p>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-6xl sm:leading-[1.08]">
            Running Members
            <br />
            Forward, <span className="text-teal-300">Together</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
            One book for members, savings, loans, Paybill, fees, and collections — so your teller
            and your treasurer are looking at the same numbers.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="rounded-full bg-teal-400 px-6 text-slate-900 hover:bg-teal-300">
              <Link to="/login">
                Open dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white">
              <Link to="/guide">
                <Play className="h-4 w-4 fill-current" /> Read the guide
              </Link>
            </Button>
          </div>
          <div className="mt-10 flex items-center gap-3 text-sm text-white/80">
            <div className="flex -space-x-2">
              {[IMG.teller, IMG.credit, IMG.chair, IMG.admin].map((src) => (
                <img key={src} src={`${src}&w=80`} alt="" className="h-9 w-9 rounded-full border-2 border-[#071428] object-cover" />
              ))}
            </div>
            Built for Kenyan SACCO desks — staff sign in, members pay by Paybill.
          </div>
        </div>
      </section>

      <section id="about" className="py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-teal-600 uppercase">About us</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Reliable SACCO solutions for a connected community
            </h2>
            <p className="mt-4 text-slate-600">
              SakoBora is the operations layer your society already runs on paper — members,
              savings, loans, and M-PESA — with an audit trail on every shilling.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                { icon: Headphones, t: "Desk-ready screens", d: "Every page maps to a teller or credit-officer job." },
                { icon: ShieldCheck, t: "Locked savings", d: "Withdrawals cannot overdraw. Concurrent posts are serialised." },
                { icon: Smartphone, t: "Paybill in", d: "Account = member number. Deposits hit the ledger automatically." },
              ].map(({ icon: Icon, t, d }) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold">{t}</p>
                    <p className="text-sm text-slate-600">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link to="/guide" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:underline">
              Learn more about us <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative mx-auto h-[460px] w-full max-w-lg">
            <img src={IMG.collageMain} alt="Member paying at the desk" className="absolute top-8 left-0 h-72 w-56 rounded-3xl object-cover shadow-xl" />
            <img src={IMG.collageTop} alt="Savings" className="absolute top-0 right-4 h-40 w-44 rounded-3xl object-cover shadow-lg" />
            <img src={IMG.collageMid} alt="Mobile money" className="absolute top-44 right-0 h-36 w-40 rounded-3xl object-cover shadow-lg" />
            <img src={IMG.collageWide} alt="Books and reports" className="absolute bottom-0 left-10 h-36 w-72 rounded-3xl object-cover shadow-lg" />
            <div className="absolute right-6 bottom-28 rounded-2xl bg-[#071428] px-5 py-4 text-white shadow-2xl">
              <p className="text-3xl font-bold text-teal-300">100%</p>
              <p className="text-xs text-white/70">Audit trail coverage</p>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="bg-slate-50 py-24">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-teal-600 uppercase">Our services</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            End-to-end SACCO services tailored to you
          </h2>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {services.map(({ icon: Icon, title, copy }) => (
              <div key={title} className="rounded-3xl bg-white p-8 text-left shadow-sm ring-1 ring-slate-100">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{copy}</p>
              </div>
            ))}
          </div>
          <Link to="/guide" className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">
            View all in the guide <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="bg-[#071428] py-20 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">We deliver more than just a spreadsheet</h2>
            <p className="mt-4 text-white/70">
              Concurrent-safe savings, oldest-first loan allocation, Paybill reconciliation, and a
              printable income statement — the work you already do, with fewer surprises.
            </p>
            <ul className="mt-8 space-y-3 text-sm">
              {["Row-level locks on withdrawals", "On-time schedules and overdue scans", "M-PESA C2B and STK on the same ledger", "Staff-only access with an audit log"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-teal-300" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              ["1 ledger", "Cash, bank, cheque, M-PESA"],
              ["4 money types", "Posted with a method you choose"],
              ["3 fee rules", "Joining, processing, penalty"],
              ["Live books", "Print from Reports when you need them"],
            ].map(([n, l]) => (
              <div key={n} className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
                <p className="text-2xl font-bold text-teal-300">{n}</p>
                <p className="mt-2 text-sm text-white/65">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.22em] text-teal-600 uppercase">Our modules</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight">Operations that move the society ahead</h2>
            </div>
            <Link to="/guide" className="hidden text-sm font-semibold text-teal-700 sm:inline">View all modules</Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [IMG.desk, "Member desk"],
              [IMG.collageMain, "Paybill & till"],
              [IMG.collageTop, "Savings book"],
              [IMG.news3, "Credit committee"],
            ].map(([src, label]) => (
              <figure key={label} className="group relative overflow-hidden rounded-3xl">
                <img src={src} alt={label} className="h-56 w-full object-cover transition duration-500 group-hover:scale-105" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-sm font-semibold text-white">
                  {label}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="process" className="border-y border-slate-100 bg-slate-50 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-center text-xs font-semibold tracking-[0.22em] text-teal-600 uppercase">Our work process</p>
          <h2 className="mt-3 text-center text-3xl font-bold tracking-tight">How we deliver excellence</h2>
          <div className="relative mt-14 grid gap-10 md:grid-cols-4">
            <div className="pointer-events-none absolute top-8 right-[12%] left-[12%] hidden h-0.5 bg-teal-200 md:block" />
            {steps.map((step) => (
              <div key={step.n} className="relative text-center">
                <div className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-500 text-lg font-bold text-white shadow-lg shadow-teal-500/30">
                  {step.n}
                </div>
                <h3 className="mt-6 font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{step.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] bg-[#071428] lg:grid-cols-2">
          <img src={IMG.quote} alt="" className="h-72 w-full object-cover lg:h-full" />
          <div className="p-10 text-white lg:p-14">
            <p className="text-xs font-semibold tracking-[0.22em] text-teal-300 uppercase">What desks need</p>
            <h2 className="mt-3 text-3xl font-bold">A book the board can sit with</h2>
            <p className="mt-5 text-lg leading-relaxed text-white/75">
              “The point of SakoBora is not another dashboard. It is that the teller, the credit
              officer, and the treasurer stop reconciling three different notebooks.”
            </p>
            <p className="mt-8 text-sm font-semibold">Your SACCO team</p>
            <p className="text-xs text-white/55">Operations · Credit · Treasury</p>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 text-center sm:grid-cols-4">
          {[
            ["Ledger", "Single source of truth"],
            ["Paybill", "C2B + STK"],
            ["Schedules", "Oldest-first allocation"],
            ["Audit", "Every transaction"],
          ].map(([n, l]) => (
            <div key={n}>
              <p className="text-3xl font-bold text-[#071428]">{n}</p>
              <p className="mt-1 text-sm text-slate-600">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="team" className="py-24">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-teal-600 uppercase">Our team</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">The desks behind your success</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            SakoBora is staffed by your people. These are the roles the screens were designed for.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [IMG.teller, "Teller", "Savings & Paybill"],
              [IMG.credit, "Credit officer", "Loans & collections"],
              [IMG.chair, "Chair / secretary", "Members & reports"],
              [IMG.admin, "Administrator", "Users, fees, settings"],
            ].map(([src, name, role]) => (
              <figure key={name} className="overflow-hidden rounded-3xl bg-slate-50">
                <img src={src} alt="" className="h-56 w-full object-cover object-top" />
                <figcaption className="p-4 text-left">
                  <p className="font-semibold">{name}</p>
                  <p className="text-sm text-slate-600">{role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="bg-slate-50 py-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-teal-600 uppercase">FAQ</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">Frequently asked questions</h2>
            <div className="mt-8 overflow-hidden rounded-3xl">
              <img src={IMG.faq} alt="" className="h-56 w-full object-cover" />
              <div className="bg-[#071428] p-6 text-white">
                <p className="font-semibold">Need a walkthrough?</p>
                <p className="mt-1 text-sm text-white/70">The user guide covers every screen in the MVP.</p>
                <Link to="/guide" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-300">
                  Open the guide <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
          <div className="divide-y divide-slate-200 rounded-3xl bg-white">
            {faqs.map((item, i) => (
              <button
                key={item.q}
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                className="flex w-full flex-col px-6 py-5 text-left"
              >
                <span className="flex items-center justify-between gap-4 font-semibold">
                  {item.q}
                  <Plus className={`h-4 w-4 shrink-0 text-teal-600 transition ${openFaq === i ? "rotate-45" : ""}`} />
                </span>
                {openFaq === i && <span className="mt-3 text-sm leading-relaxed text-slate-600">{item.a}</span>}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.22em] text-teal-600 uppercase">From the guide</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight">Latest operating insights</h2>
            </div>
            <Link to="/guide" className="hidden text-sm font-semibold text-teal-700 sm:inline">View all pages</Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {insights.map((card) => (
              <Link key={card.title} to={card.href} className="group overflow-hidden rounded-3xl bg-slate-50">
                <img src={card.img} alt="" className="h-44 w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="p-5">
                  <p className="text-xs font-semibold tracking-wide text-teal-700 uppercase">{card.tag}</p>
                  <p className="mt-2 font-semibold group-hover:text-teal-800">{card.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t bg-teal-50 py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 px-6 lg:flex-row">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-500 text-white">
              <BookOpen className="h-7 w-7" />
            </span>
            <div>
              <h2 className="text-2xl font-bold">Stay current with the playbook</h2>
              <p className="text-sm text-slate-600">The guide is the source of truth until email alerts are live.</p>
            </div>
          </div>
          <form onSubmit={onNewsletter} className="flex w-full max-w-md gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your work email"
              className="h-11 flex-1 rounded-full border border-slate-200 bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
            <Button type="submit" className="rounded-full bg-[#071428] px-5 text-white hover:bg-[#0c1f3d]">
              Submit
            </Button>
          </form>
        </div>
      </section>

      <footer className="bg-[#071428] py-14 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-lg font-semibold">
              Sako<span className="text-teal-300">Bora</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/65">
              Delivering member, savings, loan, and Paybill operations on one ledger.
            </p>
          </div>
          <div className="text-sm">
            <p className="font-semibold">Quick links</p>
            <div className="mt-3 flex flex-col gap-2 text-white/65">
              <a href="#about">About</a>
              <a href="#services">Services</a>
              <Link to="/guide">Guide</Link>
              <Link to="/login">Sign in</Link>
            </div>
          </div>
          <div className="text-sm">
            <p className="font-semibold">Our services</p>
            <div className="mt-3 flex flex-col gap-2 text-white/65">
              <span>Members & savings</span>
              <span>Loans & collections</span>
              <span>M-PESA Paybill</span>
              <span>Reports & fees</span>
            </div>
          </div>
          <div className="text-sm">
            <p className="font-semibold">Contact</p>
            <p className="mt-3 text-white/65">Staff access is provisioned by your SACCO administrator. Members pay via Paybill using their member number.</p>
          </div>
        </div>
        <p className="mx-auto mt-12 max-w-6xl border-t border-white/10 px-6 pt-6 text-xs text-white/45">
          © {new Date().getFullYear()} SakoBora. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
