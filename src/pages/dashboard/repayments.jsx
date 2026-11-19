import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { Receipt } from "lucide-react"
import { api } from "@/api/client"
import { formatMoney } from "@/lib/loan-helpers"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export default function RepaymentsPage() {
  const repaymentsQuery = useQuery({
    queryKey: ["repayments"],
    queryFn: () => api.get("/loans?limit=500"),
  })

  // The API doesn't expose a global transaction list yet; for MVP we surface
  // loan-level outstanding balances and link to per-loan detail. Later we'll
  // add /transactions?type=loan_repayment for a flat ledger.
  const loans = repaymentsQuery.data || []
  const activeLoans = loans.filter((l) => l.status === "active" || l.status === "closed")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Repayments</h1>
        <p className="text-sm text-muted-foreground">
          Track loan repayments — record new payments from the loan detail page.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" />
            Loans with repayment history
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan #</TableHead>
                <TableHead>Member</TableHead>
                <TableHead className="text-right">Total repayable</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {repaymentsQuery.isLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Loading…
                  </TableCell>
                </TableRow>
              )}
              {!repaymentsQuery.isLoading && activeLoans.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No loans with repayments yet. Disburse a loan to start.
                  </TableCell>
                </TableRow>
              )}
              {activeLoans.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell className="font-mono text-xs">{loan.loan_number}</TableCell>
                  <TableCell>
                    <Link
                      to={`/dashboard/members/${loan.member_id}`}
                      className="hover:underline"
                    >
                      Member #{loan.member_id}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right">
                    KES {formatMoney(loan.total_repayable)}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    KES {formatMoney(loan.outstanding_balance)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={loan.status === "closed" ? "default" : "secondary"}>
                      {loan.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link to={`/dashboard/loans/${loan.id}`}>
                      <span className="text-sm text-primary hover:underline">
                        Record payment →
                      </span>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
