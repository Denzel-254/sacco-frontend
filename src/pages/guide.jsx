import { Link } from "react-router-dom"
import { SiteHeader } from "@/components/layout/site-header"

const sections = [
  {
    id: "start",
    title: "1. Sign in",
    body: [
      "Open Sign in and use the staff email and password created by your administrator. Click the eye icon to show or hide the password.",
      "There is no public signup. New staff are added from Settings after you are logged in as admin.",
    ],
  },
  {
    id: "members",
    title: "2. Members",
    body: [
      "Go to Members → New member. The system assigns a number like MBR000012 (no hyphen). That number is the Paybill account.",
      "Open a profile to see savings, shares, loans, and recent transactions.",
      "Suspend blocks new loans, disbursements, deposits, and withdrawals. Reactivate restores them. Repayments and incoming Paybill can still post while suspended.",
    ],
  },
  {
    id: "savings",
    title: "3. Savings",
    body: [
      "Use Savings to record a deposit or withdrawal. Choose cash, M-PESA, bank, or cheque. Bank here means “we received this via the bank,” not an automatic bank API.",
      "Withdrawals fail if the balance is too low. The row is locked so two tellers cannot overdraw at once.",
    ],
  },
  {
    id: "loans",
    title: "4. Loans",
    body: [
      "Create a loan for an active member (principal, rate, term, purpose). Status starts as pending.",
      "Approve, then disburse. Disbursement builds the schedule, credits savings with principal, and can add a processing fee to the outstanding balance.",
      "From the loan page, record a repayment. Money is applied oldest installment first. Extra can credit savings and close the loan.",
    ],
  },
  {
    id: "fees",
    title: "5. Fees",
    body: [
      "Open Fees once so default rules seed: membership (joining), processing (% of principal), penalty (% of overdue installment).",
      "Membership posts when you create a member. Processing posts on disbursement. Penalty posts once per overdue installment when Collections scans.",
      "Toggle a fee off to stop new charges. Monthly fee type exists but is not charged automatically yet.",
    ],
  },
  {
    id: "collections",
    title: "6. Collections",
    body: [
      "Collections lists overdue, due in 7 days, and defaulters. Opening the page scans past-due installments.",
      "Scan overdue marks installments, applies the penalty once, and auto-defaults a loan after 3 overdue installments.",
      "Add a follow-up note, send SMS (needs Africa’s Talking keys), or mark defaulted by hand.",
    ],
  },
  {
    id: "mpesa",
    title: "7. M-PESA Paybill",
    body: [
      "Tell the member: M-PESA → Lipa na M-PESA → Pay Bill → your business number → Account = MBR000012 → amount → PIN.",
      "A successful Paybill credits that member’s savings. It does not automatically reduce a loan. If it was meant for a loan, record a repayment on the loan page.",
      "STK Push: on the M-PESA page enter the phone (2547…) and the same member number. The member enters PIN. The deposit posts after Safaricom calls your callback URL.",
      "The M-PESA table shows member number and name, not an internal id.",
    ],
  },
  {
    id: "payments",
    title: "8. Payments and reports",
    body: [
      "Payments is the full ledger. Filter by type (deposits, fees, repayments) and method (cash, M-PESA, bank, cheque).",
      "Reports → income statement is live from the database and can be printed.",
    ],
  },
  {
    id: "ops",
    title: "9. Daily rhythm",
    body: [
      "Morning: check Dashboard KPIs and Collections overdue.",
      "During the day: members, savings, repayments.",
      "If Paybill is live: confirm new rows on M-PESA / Payments after a member pays.",
      "Month end: print the income statement from Reports.",
    ],
  },
]

export default function Guide() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 pt-28 pb-20">
        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">Documentation</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">How to use SakoBora</h1>
        <p className="mt-4 text-muted-foreground">
          This is the staff playbook for the MVP: what each screen does, how members pay, and what not to expect yet.
        </p>
        <div className="mt-6 flex gap-3 text-sm">
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            Home
          </Link>
        </div>

        <div className="mt-14 space-y-12">
          {sections.map((section) => (
            <section key={section.id} id={section.id}>
              <h2 className="text-xl font-semibold">{section.title}</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
                {section.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  )
}
