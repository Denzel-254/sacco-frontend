import { Link } from "react-router-dom"
import { ShieldCheck, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function Signup() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="clay-tile mb-3 flex h-11 w-11 items-center justify-center bg-primary text-base font-bold text-primary-foreground">
            S
          </div>
          <CardTitle className="text-2xl">Account setup</CardTitle>
          <CardDescription>
            SakoBora accounts are provisioned by your SACCO administrator.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border bg-muted/40 p-4 text-sm">
            <div className="mb-2 flex items-center gap-2 font-medium">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Why no public signup?
            </div>
            <p className="text-muted-foreground">
              SACCO operations involve real money and member data. Accounts are created
              by the SACCO owner (admin) or by staff with admin access, not via public forms.
            </p>
          </div>
          <div className="text-sm text-muted-foreground">
            If you're the SACCO owner setting up SakoBora for the first time, your admin account
            has been seeded on the backend. Sign in to continue.
          </div>
          <Link to="/login" className="block">
            <Button className="w-full gap-2" size="lg">
              Go to sign in <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
