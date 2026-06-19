import { useEffect, useMemo, useState } from 'react'
import {
  getOwnerPayments,
  type OwnerPaymentListItemDto,
} from '../../api/ownerPaymentsApi'
import type { AppointmentStatus } from '../../api/appointmentsApi'
import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'
import SectionCard from '../../components/common/SectionCard'
import StatusBadge from '../../components/common/StatusBadge'

type PaymentFilter = 'all' | 'pending' | 'paid'

const filters: Array<{ label: string; value: PaymentFilter }> = [
  { label: 'Sva', value: 'all' },
  { label: 'Nije naplaćeno', value: 'pending' },
  { label: 'Naplaćeno', value: 'paid' },
]

function formatCurrency(value: number) {
  return `${value.toLocaleString('bs-BA', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} KM`
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-')

  return year && month && day ? `${day}.${month}.${year}` : value
}

function formatTime(value: string) {
  return value.slice(0, 5)
}

function translateAppointmentStatus(status: AppointmentStatus) {
  const labels: Record<AppointmentStatus, string> = {
    PENDING: 'Na čekanju',
    CONFIRMED: 'Potvrđen',
    COMPLETED: 'Završen',
    CANCELLED: 'Otkazan',
    NO_SHOW: 'Nije se pojavio',
  }

  return labels[status] ?? status
}

function getAppointmentTone(status: AppointmentStatus) {
  if (status === 'CONFIRMED' || status === 'COMPLETED') return 'success'
  if (status === 'PENDING') return 'warning'
  if (status === 'CANCELLED' || status === 'NO_SHOW') return 'danger'
  return 'neutral'
}

function translatePaymentMethod(paymentMethod?: string | null) {
  return paymentMethod ? 'Plaćanje u salonu' : 'Nije dostupno'
}

function normalizePaymentStatus(paymentStatus?: string | null) {
  return paymentStatus?.toUpperCase() ?? 'PENDING'
}

function translatePaymentStatus(paymentStatus?: string | null) {
  const normalizedStatus = normalizePaymentStatus(paymentStatus)

  if (normalizedStatus === 'PAID') return 'Naplaćeno'
  if (normalizedStatus === 'CANCELLED') return 'Otkazano'

  return 'Nije naplaćeno'
}

function getPaymentTone(paymentStatus?: string | null) {
  const normalizedStatus = normalizePaymentStatus(paymentStatus)

  if (normalizedStatus === 'PAID') return 'success'
  if (normalizedStatus === 'CANCELLED') return 'danger'

  return 'warning'
}

function PaymentCard({ payment }: { payment: OwnerPaymentListItemDto }) {
  return (
    <article className="grid min-w-0 gap-4 rounded-2xl border border-amber-200/10 bg-black/25 p-4 transition hover:border-amber-200/25 hover:bg-black/35 xl:grid-cols-[minmax(110px,140px)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,150px)_auto] xl:items-center">
      <div>
        <p className="font-semibold text-amber-100">{formatTime(payment.time)}</p>
        <p className="mt-1 text-xs text-stone-500">{formatDate(payment.date)}</p>
      </div>

      <div className="min-w-0">
        <h3 className="truncate text-lg font-black text-stone-50">
          {payment.serviceName || 'Usluga nije dostupna'}
        </h3>
        <p className="mt-1 text-sm text-stone-400">
          Klijent: {payment.clientName || 'Nije naveden'}
        </p>
      </div>

      <div className="min-w-0 text-sm text-stone-300">
        <p className="truncate">
          Frizer:{' '}
          <span className="font-semibold text-stone-100">
            {payment.employeeName || 'Nije naveden'}
          </span>
        </p>
        <p className="mt-1 text-stone-400">
          {translatePaymentMethod(payment.paymentMethod)}
        </p>
      </div>

      <p className="text-2xl font-black text-amber-100">
        {formatCurrency(payment.amount)}
      </p>

      <div className="flex flex-wrap gap-2 xl:justify-end">
        <StatusBadge
          label={translatePaymentStatus(payment.paymentStatus)}
          tone={getPaymentTone(payment.paymentStatus)}
        />
        <StatusBadge
          label={translateAppointmentStatus(payment.appointmentStatus)}
          tone={getAppointmentTone(payment.appointmentStatus)}
        />
      </div>
    </article>
  )
}

export default function OwnerPaymentsPage() {
  const [payments, setPayments] = useState<OwnerPaymentListItemDto[]>([])
  const [activeFilter, setActiveFilter] = useState<PaymentFilter>('all')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadPayments() {
      setIsLoading(true)
      setError('')

      try {
        const response = await getOwnerPayments()
        if (isMounted) setPayments(response.items)
      } catch (requestError) {
        if (isMounted) {
          setPayments([])
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Plaćanja trenutno nisu dostupna.',
          )
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadPayments()

    return () => {
      isMounted = false
    }
  }, [])

  const filteredPayments = useMemo(() => {
    if (activeFilter === 'paid') {
      return payments.filter(
        (payment) => normalizePaymentStatus(payment.paymentStatus) === 'PAID',
      )
    }

    if (activeFilter === 'pending') {
      return payments.filter(
        (payment) => normalizePaymentStatus(payment.paymentStatus) !== 'PAID',
      )
    }

    return payments
  }, [activeFilter, payments])

  const totalAmount = filteredPayments.reduce(
    (total, payment) => total + payment.amount,
    0,
  )

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Vlasnički prostor"
        title="Plaćanja"
        subtitle="Pregled plaćanja u salonu i statusa naplate za termine."
      />

      <SectionCard>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/70">
              Evidencija plaćanja
            </p>
            <h2 className="mt-3 text-2xl font-black text-stone-50">
              {filteredPayments.length} zapisa · {formatCurrency(totalAmount)}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                className={`min-h-11 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${
                  activeFilter === filter.value
                    ? 'border-amber-200/40 bg-amber-100/10 text-amber-100'
                    : 'border-amber-200/10 bg-black/25 text-stone-300 hover:border-amber-200/25 hover:text-amber-100'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-2xl border border-red-300/20 bg-red-400/10 p-4 text-sm font-semibold text-red-100">
            {error}
          </div>
        )}

        <div className="mt-6 grid gap-4">
          {isLoading ? (
            <p className="rounded-2xl border border-amber-200/10 bg-white/[0.035] p-5 text-sm text-stone-300">
              Učitavanje plaćanja...
            </p>
          ) : filteredPayments.length > 0 ? (
            filteredPayments.map((payment) => (
              <PaymentCard key={payment.appointmentId} payment={payment} />
            ))
          ) : (
            <EmptyState
              title="Nema evidentiranih plaćanja."
              description="Plaćanja će biti prikazana kada postoje termini sa evidentiranim načinom plaćanja."
            />
          )}
        </div>
      </SectionCard>
    </div>
  )
}
