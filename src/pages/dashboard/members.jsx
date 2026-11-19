import { useState } from "react"
import { Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus, Search } from "lucide-react"
import { toast } from "sonner"
import { api } from "@/api/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

function statusVariant(status) {
  if (status === "active") return "default"
  if (status === "suspended") return "destructive"
  return "secondary"
}

export default function MembersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState("")
  const [openCreate, setOpenCreate] = useState(false)
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    national_id: "",
    notes: "",
  })

  const membersQuery = useQuery({
    queryKey: ["members"],
    queryFn: () => api.get("/members?limit=200"),
  })

  const createMutation = useMutation({
    mutationFn: (payload) => api.post("/members", payload),
    onSuccess: (created) => {
      toast.success(`Member ${created.member_number} created`)
      queryClient.invalidateQueries({ queryKey: ["members"] })
      setOpenCreate(false)
      setForm({ full_name: "", phone: "", email: "", national_id: "", notes: "" })
    },
    onError: (err) => {
      toast.error(err.message || "Could not create member")
    },
  })

  function handleSubmit(e) {
    e.preventDefault()
    const payload = {
      full_name: form.full_name,
      phone: form.phone,
      ...(form.email && { email: form.email }),
      ...(form.national_id && { national_id: form.national_id }),
      ...(form.notes && { notes: form.notes }),
    }
    createMutation.mutate(payload)
  }

  const filtered = (membersQuery.data || []).filter((m) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      m.full_name.toLowerCase().includes(q) ||
      m.member_number.toLowerCase().includes(q) ||
      m.phone.includes(q)
    )
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Members</h1>
          <p className="text-sm text-muted-foreground">
            {membersQuery.isLoading
              ? "Loading…"
              : `${membersQuery.data?.length ?? 0} registered`}
          </p>
        </div>

        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogTrigger asChild={false}>
            <Button onClick={() => setOpenCreate(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              New member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add a new member</DialogTitle>
              <DialogDescription>
                A unique member number will be assigned automatically.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="m-name">Full name</Label>
                <Input
                  id="m-name"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  required
                  minLength={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="m-phone">Phone</Label>
                <Input
                  id="m-phone"
                  placeholder="+254700000000"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                  minLength={10}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="m-email">Email (optional)</Label>
                <Input
                  id="m-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="m-nid">National ID (optional)</Label>
                <Input
                  id="m-nid"
                  value={form.national_id}
                  onChange={(e) => setForm({ ...form, national_id: e.target.value })}
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpenCreate(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creating…" : "Create member"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, member number, or phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-sm"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member #</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {membersQuery.isLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Loading members…
                  </TableCell>
                </TableRow>
              )}
              {!membersQuery.isLoading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    {search ? "No members match your search." : "No members yet. Add the first one."}
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-mono text-xs">{m.member_number}</TableCell>
                  <TableCell className="font-medium">{m.full_name}</TableCell>
                  <TableCell>{m.phone}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(m.status)}>{m.status}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(m.date_joined).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link to={`/dashboard/members/${m.id}`}>
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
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
