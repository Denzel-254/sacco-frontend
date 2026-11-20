import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { api } from "@/api/client"
import { formatMoney } from "@/lib/loan-helpers"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/layout/page-header"

export default function FeesPage() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: "",
    fee_type: "processing",
    fixed_amount: "",
    percentage: "",
  })

  const feesQuery = useQuery({
    queryKey: ["fees"],
    queryFn: () => api.get("/fees"),
  })

  const createMutation = useMutation({
    mutationFn: (payload) => api.post("/fees", payload),
    onSuccess: () => {
      toast.success("Fee saved")
      queryClient.invalidateQueries({ queryKey: ["fees"] })
      setOpen(false)
    },
    onError: (err) => toast.error(err.message || "Could not save fee"),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }) => api.patch(`/fees/${id}`, { is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["fees"] }),
    onError: (err) => toast.error(err.message),
  })

  function handleSubmit(e) {
    e.preventDefault()
    createMutation.mutate({
      name: form.name,
      fee_type: form.fee_type,
      fixed_amount: form.fixed_amount ? form.fixed_amount : null,
      percentage: form.percentage ? form.percentage : null,
      is_active: true,
    })
  }

  const fees = feesQuery.data || []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fees & penalties"
        description="Membership, loan processing, and late-payment rules charged onto the ledger."
        actions={<Button onClick={() => setOpen(true)}>New fee</Button>}
      />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Fixed (KES)</TableHead>
                <TableHead className="text-right">%</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {feesQuery.isLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">Loading fee rules…</TableCell>
                </TableRow>
              )}
              {fees.map((fee) => (
                <TableRow key={fee.id}>
                  <TableCell className="font-medium">{fee.name}</TableCell>
                  <TableCell className="capitalize">{fee.fee_type}</TableCell>
                  <TableCell className="text-right">{fee.fixed_amount ? formatMoney(fee.fixed_amount) : "—"}</TableCell>
                  <TableCell className="text-right">{fee.percentage ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={fee.is_active ? "default" : "secondary"}>{fee.is_active ? "active" : "off"}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleMutation.mutate({ id: fee.id, is_active: !fee.is_active })}
                    >
                      {fee.is_active ? "Disable" : "Enable"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        Membership fees post when a member is registered. Processing fees post on disbursement.
        Penalty fees post when collections scan finds overdue installments.
      </p>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New fee rule</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.fee_type} onValueChange={(v) => setForm({ ...form, fee_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="membership">Membership</SelectItem>
                  <SelectItem value="processing">Loan processing</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="penalty">Penalty</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Fixed amount</Label>
                <Input type="number" step="0.01" value={form.fixed_amount} onChange={(e) => setForm({ ...form, fixed_amount: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Percentage</Label>
                <Input type="number" step="0.01" value={form.percentage} onChange={(e) => setForm({ ...form, percentage: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending}>Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
