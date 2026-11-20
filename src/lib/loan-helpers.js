export function formatMoney(value) {
  const n = Number(value ?? 0)
  return n.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function formatCompactKes(value) {
  const n = Number(value ?? 0)
  const abs = Math.abs(n)
  if (abs >= 1_000_000) {
    return `KES ${(n / 1_000_000).toFixed(1)}M`
  }
  if (abs >= 1_000) {
    return `KES ${(n / 1_000).toFixed(1)}K`
  }
  return `KES ${n.toLocaleString("en-KE", { maximumFractionDigits: 0 })}`
}

export function statusVariant(status) {
  switch (status) {
    case "pending":
      return "secondary"
    case "approved":
      return "default"
    case "active":
      return "default"
    case "closed":
      return "success"
    case "rejected":
    case "defaulted":
      return "destructive"
    default:
      return "secondary"
  }
}

export function statusColor(status) {
  switch (status) {
    case "pending":
      return "bg-amber-500/15 text-amber-600 dark:text-amber-400"
    case "approved":
      return "bg-blue-500/15 text-blue-600 dark:text-blue-400"
    case "active":
      return "bg-blue-500/15 text-blue-600 dark:text-blue-400"
    case "closed":
      return "bg-success/15 text-success"
    case "rejected":
    case "defaulted":
      return "bg-destructive/15 text-destructive"
    default:
      return "bg-muted text-muted-foreground"
  }
}
