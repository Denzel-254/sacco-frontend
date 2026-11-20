import { Link, useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft } from "lucide-react"
import { api } from "@/api/client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

function Row({ label, value }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-border/60 py-3 text-sm last:border-0 sm:grid-cols-3 sm:gap-4">
      <div className="text-muted-foreground">{label}</div>
      <div className="font-medium sm:col-span-2">{value ?? "—"}</div>
    </div>
  )
}

export default function MemberDetail() {
  const { id } = useParams()
  const memberQuery = useQuery({
    queryKey: ["member", id],
    queryFn: () => api.get(`/members/${id}`),
  })

  const savingsQuery = useQuery({
    queryKey: ["member", id, "savings"],
    queryFn: () => api.get(`/savings/${id}/deposits`).catch(() => null),
  })

  if (memberQuery.isLoading) {
    return <div className="text-muted-foreground">Loading…</div>
  }
  if (memberQuery.error) {
    return <div className="text-destructive">Member not found.</div>
  }
  const member = memberQuery.data

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/dashboard/members">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="page-title">{member.full_name}</h1>
          <Badge variant={member.status === "active" ? "default" : "destructive"}>
            {member.status}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground font-mono">
          {member.member_number}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact & Identity</CardTitle>
          </CardHeader>
          <CardContent>
            <Row label="Phone" value={member.phone} />
            <Row label="Email" value={member.email} />
            <Row label="National ID" value={member.national_id} />
            <Row label="Joined" value={new Date(member.date_joined).toLocaleDateString()} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Savings</CardTitle>
          </CardHeader>
          <CardContent>
            {savingsQuery.data ? (
              <>
                <div className="text-3xl font-bold text-success">
                  KES {Number(savingsQuery.data.balance).toLocaleString()}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Deposits account
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                No savings account yet — record a deposit to open one.
              </p>
            )}
            <Separator className="my-4" />
            <p className="text-xs text-muted-foreground">
              Deposits and withdrawals are recorded via the Savings page.
            </p>
          </CardContent>
        </Card>
      </div>

      {member.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground whitespace-pre-wrap">
            {member.notes}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
