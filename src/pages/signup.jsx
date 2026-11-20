import { Link } from "react-router-dom"
import { ArrowRight, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AuthShell } from "@/components/layout/auth-shell"

export default function Signup() {
  return (
    <AuthShell
      title="Staff access"
      subtitle="SakoBora is not a public signup product. Accounts are created by your SACCO admin."
      footer={
        <p className="mt-8 text-center text-sm text-muted-foreground">
          <Link to="/" className="font-medium text-primary hover:underline">
            Back to home
          </Link>
        </p>
      }
    >
      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-muted/40 p-5 text-sm">
          <div className="mb-2 flex items-center gap-2 font-medium">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Why there is no self-serve signup
          </div>
          <p className="leading-relaxed text-muted-foreground">
            The ledger holds member money. Only an administrator can create staff users
            from Settings after the first owner account is seeded on the server.
          </p>
        </div>
        <Link to="/login" className="block">
          <Button className="w-full gap-2" size="lg">
            Go to sign in <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link to="/guide" className="block text-center text-sm font-medium text-primary hover:underline">
          Read the user guide
        </Link>
      </div>
    </AuthShell>
  )
}
