export function formatINR(amount: number | string | undefined | null) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateStr: string | undefined | null) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getStatusBadgeClass(status: string) {
  switch (status) {
    case 'CONFIRMED':
    case 'PAID':
    case 'VERIFIED':
    case 'PUBLISHED':
    case 'APPROVED':
    case 'COMPLETED':
    case 'SETTLED':
      return 'bg-teal-50 text-teal-700 border-teal-200';
    case 'PENDING':
    case 'PENDING_APPROVAL':
    case 'PENDING_VERIFICATION':
    case 'PARTIALLY_CONFIRMED':
    case 'PARTIALLY_PAID':
    case 'REQUESTED':
    case 'IN_PROGRESS':
      return 'bg-gold-50 text-gold-600 border-gold-200';
    case 'CANCELLED':
    case 'REJECTED':
    case 'FAILED':
    case 'SUSPENDED':
    case 'ARCHIVED':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}
